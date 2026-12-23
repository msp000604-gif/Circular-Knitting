/*
  StitchLab - knittingmachine with Waveshare ST3215 (7.4V model)
  Arduino Uno + MAAS ThinkerShield
  
  -Drive: ST3215 via Waveshare Bus Servo Adapter (A)
     Uno D0 (RX) <-- adapter RX   [adapter-specific labeling]
     Uno D1 (TX) --> adapter TX
     Uno GND      -- adapter GND
     Adapter jumpers both set to A (UART) read manual of waveshare servo for more information.
     External power supply 5V/2.8A (for unloaded tests; carefully assess under load)
  -Color: DSS-M15 180 degrees on D10 (separate suitable power supply, shared GND)
  -Button: D5, HIGH when pressed, external pull-down required

  IMPORTANT:
  - The waveshare servo has previously been configured to 38400 baud using SSCOM via computer with adapter jumpers set on B (UART).
  - The USB Serial Monitor shares D0/D1; binary characters will remain visible.
  - Upload with D0 and D1 disconnected from the Waveshare adapter.
  - After uploading, reconnect D0/D1 WITH ALL POWER SUPPLIES TURNED OFF.
  - NEVER starts automatically: only after pressing D5.
  - Entering r in the Serial Monitor (38400, no line ending) and pressing 3 dseconds on button (D5) resets the progress when the motor is stationary.
  - The pattern can be replaced directly with the StitchLab website code block.
  - In the event of power loss without homing, a mechanical position shift cannot be reliably recovered.
*/

#include <SCServo.h>
#include <Servo.h>
#include <EEPROM.h>
#include <avr/pgmspace.h>
#include <stdint.h>
#include <stdlib.h>

// ===== settings  =====
const byte DRIVE_ID = 1;
const unsigned long DRIVE_BAUD = 38400UL;
const byte BTN_PIN = 5;
const byte COLOR_SERVO_PIN = 10;
const byte STATUS_LED_PIN = LED_BUILTIN;

// Set to a negative value to reverse the rotation direction.
const int DRIVE_SPEED = -1400;
const byte DRIVE_ACC = 20;
const int ENCODER_COUNTS_PER_REV = 4096;
// NEGATIVE motor speed results in negative encoder deltas in this setup.
// These are converted into POSITIVE knitting progress.
const int PROGRESS_DIRECTION = -1;

const byte NEEDLES_PER_REV = 46;
const float SERVO_REVS_PER_MACHINE_REV = 12.745f;
const bool STOP_AFTER_PATTERN = false;  // false: after latets row again row 0
const bool RESET_PROGRESS_ON_BOOT = false;  // reset also available with r

const byte COLOR_1_ANGLE = 185;
const byte COLOR_2_ANGLE = 80;
const unsigned long COLOR_PAUSE_MS = 2000UL;
const unsigned long FEEDBACK_TIMEOUT_MS = 400UL;
const unsigned long FEEDBACK_POLL_MS = 10UL;
const unsigned long SAVE_INTERVAL_MS = 5000UL;
const unsigned long STATUS_INTERVAL_MS = 1000UL;

// ===== PATTERN FROM WEBSITE =====
// For a new pattern, replace ONLY this block from PATTERN_ROWS up to and including };
// Each row contains exactly NEEDLES_PER_REV (=46) characters: '1' or '2'.
const int PATTERN_ROWS = 45;

const char PATTERN[PATTERN_ROWS][NEEDLES_PER_REV + 1] PROGMEM =
{
  "1212212121212121212121212121212121212121212121",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212111111222222122222212221",
  "2222221222222122221111112111111222222122222211",
  "2222221222222122211111121111112112222221222221",
  "2222221222222122111111211111121111222222122221",
  "2222221222222121111122222211111121122222212221",
  "2222221222222111111222222122211111122222212221",
  "2222221222222111112222221222221111112222221221",
  "2222221222222111122222212222221111112222221221",
  "2222221222222111122222212222221111112222221221",
  "2222221222222111122222212222221111112222221221",
  "2222221222222111222222122222212111111222222121",
  "2222221222221111222222122222212211111222222121",
  "2222221111112111222222122222212211111222222121",
  "2222221111112111122222212222221211111222222121",
  "2222211111121111112122222212222211111222222121",
  "2222111111211111121111112112222211111222222121",
  "2222111111211111121111112122222211111222222121",
  "2222122222211111121111112222221211111222222121",
  "2222221222221111112111111222222111111222222121",
  "2222221222221111112111122222212211111222222121",
  "2222221222221111222222122222212211111222222121",
  "2222221222221111222222122222212211111222222121",
  "2222221222221111222222122222212211111222222121",
  "2222221222221111222222122222212211111222222121",
  "2222221222221111222222122222212211111222222121",
  "2222221222221111222222122222212211111222222121",
  "2222221222221111222222122222212211111222222121",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "2222221222222122222212222221222222122222212221",
  "1222222122222212222221222222122222212222221221"
};
// ===== PATTERN FROM WEBSITE UNTIL ABOVE =====
// Checks at compile time whether the number of rows is correct.
typedef char CheckPatternRows[(sizeof(PATTERN) / sizeof(PATTERN[0]) == PATTERN_ROWS) ? 1 : -1];
// ===== end pattern =====

SMS_STS drive;
Servo colorServo;

bool running = false;
bool servoDetected = false;
bool colorIs1 = true;
bool colorChanging = false;
bool fault = false;
unsigned long colorChangeStartedMs = 0;
unsigned long lastGoodEncoderMs = 0;
unsigned long lastPollMs = 0;
unsigned long lastStatusMs = 0;
int lastEncoderPos = 0;
int lastDriveSpeed = 9999;
int32_t totalTicks = 0;

const int BTN_PRESSED_LEVEL = HIGH;
bool btnLastRaw = LOW;
bool btnStable = LOW;
bool buttonArmed = false;
unsigned long btnLastChangeMs = 0;
const unsigned long DEBOUNCE_MS = 40;

// ===== EEPROM with wear leveling =====
// Uses the same new format as the previous StitchLab_ST3215_Uno version;
// will NOT be confused with old Parallax EEPROM records.
struct __attribute__((packed)) Checkpoint {
  uint32_t magic;
  uint32_t sequence;
  int32_t ticks;
  uint8_t color1;
  uint16_t crc;
};

const uint32_t EEPROM_MAGIC = 0x53543332UL; // 'ST32'
uint32_t saveSequence = 0;
int lastSaveSlot = -1;
int32_t lastSavedTicks = 0;
bool lastSavedColor1 = true;
unsigned long lastSaveMs = 0;

uint16_t checkpointCRC(const Checkpoint &p) {
  const uint8_t *b = (const uint8_t *)&p;
  uint16_t crc = 0xFFFF;
  for (size_t i = 0; i < sizeof(Checkpoint) - sizeof(uint16_t); ++i) {
    crc ^= (uint16_t)b[i] << 8;
    for (byte j = 0; j < 8; ++j)
      crc = (crc & 0x8000) ? (uint16_t)((crc << 1) ^ 0x1021) : (uint16_t)(crc << 1);
  }
  return crc;
}

int slotCount() { return EEPROM.length() / sizeof(Checkpoint); }

void loadCheckpoint() {
  bool found = false;
  Checkpoint newest = {};
  int newestSlot = -1;
  for (int slot = 0; slot < slotCount(); ++slot) {
    Checkpoint p;
    EEPROM.get(slot * sizeof(Checkpoint), p);
    if (p.magic != EEPROM_MAGIC || p.color1 > 1 || p.crc != checkpointCRC(p))
      continue;
    if (!found || (int32_t)(p.sequence - newest.sequence) > 0) {
      found = true;
      newest = p;
      newestSlot = slot;
    }
  }
  if (found) {
// Previous firmware stored negative encoder steps when the motor
// rotated in reverse. Convert these to positive progress once.
    totalTicks = newest.ticks;
    if (totalTicks < 0 && totalTicks > -1000000000L) totalTicks = -totalTicks;
    colorIs1 = newest.color1 != 0;
    saveSequence = newest.sequence;
    lastSaveSlot = newestSlot;
  }
  lastSavedTicks = totalTicks;
  lastSavedColor1 = colorIs1;
  lastSaveMs = millis();
}

void saveCheckpoint() {
  if (!servoDetected) return;
  if (lastSaveSlot >= 0 && totalTicks == lastSavedTicks &&
      colorIs1 == lastSavedColor1) {
    lastSaveMs = millis();
    return;
  }
  Checkpoint p = {};
  p.magic = EEPROM_MAGIC;
  p.sequence = ++saveSequence;
  p.ticks = totalTicks;
  p.color1 = colorIs1 ? 1 : 0;
  p.crc = checkpointCRC(p);
  const int slot = (lastSaveSlot + 1) % slotCount();
  EEPROM.put(slot * sizeof(Checkpoint), p);
  lastSaveSlot = slot;
  lastSavedTicks = totalTicks;
  lastSavedColor1 = colorIs1;
  lastSaveMs = millis();
}

void setDriveSpeed(int speed) {
  if (speed == lastDriveSpeed) return;
  drive.WriteSpe(DRIVE_ID, speed, DRIVE_ACC);
  lastDriveSpeed = speed;
}

// Reads the encoder (0..4095) and tracks wrap-around across full revolutions.
// Requires fewer than 2048 ticks of movement between two successful readings.
bool pollEncoder(bool force = false) {
  if (!force && millis() - lastPollMs < FEEDBACK_POLL_MS) return false;
  lastPollMs = millis();
  int pos = drive.ReadPos(DRIVE_ID);
  if (pos < 0 || pos >= ENCODER_COUNTS_PER_REV) return false;
  if (!servoDetected) {
    lastEncoderPos = pos;
    servoDetected = true;
  } else 
    {
     int delta = pos - lastEncoderPos;
     if (delta > ENCODER_COUNTS_PER_REV / 2) delta -= ENCODER_COUNTS_PER_REV;
     if (delta < -ENCODER_COUNTS_PER_REV / 2) delta += ENCODER_COUNTS_PER_REV;
      // The motor physically runs at a NEGATIVE speed, but
      // the stitch/row counter must advance (0, 1, 2, ...).
     int32_t nextTicks = totalTicks + (int32_t)PROGRESS_DIRECTION * delta;
     if (nextTicks < 0) nextTicks = 0;
     totalTicks = nextTicks;
     lastEncoderPos = pos;
    }
  lastGoodEncoderMs = millis();
  return true;
}

uint32_t needlesPassed() 
{
  float count = (float)totalTicks * (float)NEEDLES_PER_REV /
      ((float)ENCODER_COUNTS_PER_REV * SERVO_REVS_PER_MACHINE_REV);
  return (uint32_t)count;
}

void stopMotor() 
{
  drive.WriteSpe(DRIVE_ID, 0, DRIVE_ACC);
  lastDriveSpeed = 0;
  running = false;
  colorChanging = false;
  digitalWrite(STATUS_LED_PIN, LOW);
  if (!fault) pollEncoder(true);
  saveCheckpoint();
}


void startMotor() 
{
  if (fault) return;
  if (!pollEncoder(true)) 
  {
    Serial.println(F("START DENIED: No encoderfeedback"));
    return;
  }

  if (!servoDetected ||
      millis() - lastGoodEncoderMs >= FEEDBACK_TIMEOUT_MS) 
    {
    return;
    }

  running = true;
  colorChanging = false;
  setDriveSpeed(0);
  digitalWrite(STATUS_LED_PIN, HIGH);
}

const unsigned long RESET_HOLD_MS = 3000UL;
unsigned long btnPressedAt = 0;
bool btnResetHandled = false;
bool btnStoppedMotorOnPress = false;

void resetProgressWithButton() {
  if (running) return;


  if (!pollEncoder(true)) {
    Serial.println(F("RESET FAILED: No encoderrespons"));
    return;
  }

  setDriveSpeed(0);
  fault = false;

  totalTicks = 0;
  colorIs1 = true;
  colorChanging = false;
  colorServo.write(COLOR_1_ANGLE);

  lastSavedTicks = -1;
  saveCheckpoint();

  Serial.println(F("RESET OK: row 0, needle 0"));

  // LED blinks 3 times for approval
  for (byte i = 0; i < 3; i++) {
    digitalWrite(STATUS_LED_PIN, HIGH);
    delay(100);
    digitalWrite(STATUS_LED_PIN, LOW);
    delay(100);
  }
}
  
void handleButton() {
  const bool raw = digitalRead(BTN_PIN);

  if (raw != btnLastRaw) {
    btnLastChangeMs = millis();
  }

  if (millis() - btnLastChangeMs >= DEBOUNCE_MS &&
      raw != btnStable) {

    btnStable = raw;

    if (btnStable == BTN_PRESSED_LEVEL) 
    {
      btnPressedAt = millis();
      btnResetHandled = false;
      btnStoppedMotorOnPress = running;
      if (running) 
      {
        stopMotor();
      }
    } else 
    {
      if (!btnResetHandled &&
          !btnStoppedMotorOnPress) 
      {
      startMotor();
      }
    }
  }

  btnLastRaw = raw;

  // long rpess reset
  if (btnStable == BTN_PRESSED_LEVEL &&
      !btnStoppedMotorOnPress &&
      !btnResetHandled &&
      millis() - btnPressedAt >= RESET_HOLD_MS) {

    btnResetHandled = true;
    resetProgressWithButton();
  }
}


void updateColor() {
  if (!running) return;

  if (colorChanging) {
    setDriveSpeed(0);
    if (millis() - colorChangeStartedMs < COLOR_PAUSE_MS) return;
    colorChanging = false;
    // The encoder is being read in the meantime. If necessary, check the
    // color again below, in case of any overshoot.
  }

  uint32_t passed = needlesPassed();
  if (STOP_AFTER_PATTERN && passed >= (uint32_t)PATTERN_ROWS * NEEDLES_PER_REV) {
    stopMotor();
    return;
  }

  const uint16_t needle = passed % NEEDLES_PER_REV;
  const uint16_t row = (passed / NEEDLES_PER_REV) % PATTERN_ROWS;
  const char stitch = pgm_read_byte(&PATTERN[row][needle]);
  const bool wantColor1 = stitch == '1';

  if (wantColor1 != colorIs1) {
    setDriveSpeed(0);
    colorServo.write(wantColor1 ? COLOR_1_ANGLE : COLOR_2_ANGLE);
    colorIs1 = wantColor1;
    colorChanging = true;
    colorChangeStartedMs = millis();
  } else {
    setDriveSpeed(DRIVE_SPEED);
  }
}

void printStatus() {
// The USB-Serial Monitor and the ST3215 share the same UART. Consequently,
// any printed text is also sent to the servo, appearing as raw HEX characters
// in the monitor. Therefore, limit printing to once per second.
  const uint32_t passed = needlesPassed();
  Serial.print(F("Motor: "));
  Serial.print(running ? F("ON") : F("OF"));
  Serial.print(F(" | REV: "));
  Serial.print((float)totalTicks / ENCODER_COUNTS_PER_REV, 2);
  Serial.print(F(" | Total needles: "));
  Serial.print(passed);
  Serial.print(F(" | Row: "));
  Serial.print((passed / NEEDLES_PER_REV) % PATTERN_ROWS);
  Serial.print(F(" | Needle: "));
  Serial.print(passed % NEEDLES_PER_REV);
  Serial.print(F(" | Colour: "));
  Serial.print(colorIs1 ? 1 : 2);
  if (fault) Serial.print(F(" | ERROR: feedback gone"));
  Serial.println();
}

// ===== RESET VIA SERIAL MONITOR =====
// Only when the drive is stationary: 'r' or 'R', without a line break.

void handleSerialReset() 
{
  if (!Serial.available()) return;

  char cmd = Serial.read();
  if (cmd != 'r' && cmd != 'R') return;
  if (running) 
  {
    Serial.println(F("RESET DENIED: stop first with D5"));
    return;
  }

  drive.WriteSpe(DRIVE_ID, 0, DRIVE_ACC);
  lastDriveSpeed = 0;
  delay(300);

  if (!pollEncoder(true)) {
    Serial.println(F("RESET FAILED: No encoderrespons"));
    return;
  }

  int startPos = lastEncoderPos;

  delay(200);

  if (!pollEncoder(true)) {
    Serial.println(F("RESET FAILED: encoderconnection lost"));
    return;
  }

  int delta = lastEncoderPos - startPos;

  if (delta > 2048) delta -= 4096;
  if (delta < -2048) delta += 4096;

  if (abs(delta) > 20) 
  {
    Serial.println(F("RESET DENIED: motor still running"));
    return;
  }

  fault = false;

  totalTicks = 0;
  colorIs1 = true;
  colorChanging = false;

  colorServo.write(COLOR_1_ANGLE);
//SAVE EEPROM
  lastSavedTicks = -1;
  saveCheckpoint();

  Serial.println(F("RESET OK: ROW 0 | NEEDLE 0 | COLOUR 1"));
}


void setup() 
{
  pinMode(BTN_PIN, INPUT); 
  pinMode(STATUS_LED_PIN, OUTPUT);
  digitalWrite(STATUS_LED_PIN, LOW);
  btnStable = digitalRead(BTN_PIN);
  btnLastRaw = btnStable;
  buttonArmed = btnStable != BTN_PRESSED_LEVEL;

  Serial.begin(DRIVE_BAUD);
  drive.pSerial = &Serial;
  delay(500);

  drive.WheelMode(DRIVE_ID);
  drive.WriteSpe(DRIVE_ID, 0, DRIVE_ACC);
  lastDriveSpeed = 0;

  loadCheckpoint();
  if (RESET_PROGRESS_ON_BOOT) 
  {
    totalTicks = 0;
    colorIs1 = true;
    lastSavedTicks = -1; 
  }

  colorServo.attach(COLOR_SERVO_PIN);
  colorServo.write(colorIs1 ? COLOR_1_ANGLE : COLOR_2_ANGLE);

  pollEncoder(true);
  if (RESET_PROGRESS_ON_BOOT && servoDetected) saveCheckpoint();

  Serial.println(F("StitchLab ST3215 Ready | D5: start/stop | r: reset"));
}

void loop() 
{
  handleButton();
  if (running) 
  {
    pollEncoder();
  }
  if (running && millis() - lastGoodEncoderMs >= FEEDBACK_TIMEOUT_MS) {
    fault = true;
    stopMotor();
  }

  static unsigned long lastRetryMs = 0;
  if (fault && millis() - lastRetryMs > 250UL) 
  {
    lastRetryMs = millis();
    drive.WriteSpe(DRIVE_ID, 0, DRIVE_ACC);
  }
  if (servoDetected && !fault) updateColor();
  if (running && millis() - lastSaveMs >= SAVE_INTERVAL_MS)
    saveCheckpoint();
  if (millis() - lastStatusMs >= STATUS_INTERVAL_MS) 
  {
    lastStatusMs = millis();
    printStatus();
  }
  if (fault) {
    digitalWrite(STATUS_LED_PIN, (millis() / 250UL) % 2);
  }
}
