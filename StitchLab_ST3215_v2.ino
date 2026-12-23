/*
StitchLab ST3215 knitting machine v2
Arduino Uno R3 and MAAS ThinkerShield

Wiring
The ST3215 drive connects through a Waveshare Bus Servo Adapter (A).
Set both jumpers to A for UART. On this adapter, connect Uno D0 (RX) to
adapter RX, D1 (TX) to adapter TX and GND to GND. The prototype uses
the 7.4 V motor variant. The original unloaded test used 5 V at 2.8 A.
Check the ratings for your hardware and load before powering the machine.
Use a suitable external motor supply and a separate supply for the
DSS-M15 yarn selector on D10. Connect the grounds together.
The start/stop button on D5 needs an external pull-down resistor.
D5 reads HIGH when pressed. The status LED is on D13.

Upload
Install SCServo and Servo in the Arduino IDE. This sketch assumes that
the ST3215 has already been configured for 38400 baud using SSCOM.
Disconnect all power before changing the wiring. Disconnect D0 and D1
from the adapter before uploading. After uploading, disconnect all power
again before reconnecting D0 and D1.

Pattern
The example has 48 rows of 46 stitches. To use your own design, copy the
code from StitchLab. Replace the block starting at const int PATTERN_ROWS
and ending at the closing }; of PATTERN. Keep the CheckPatternRows line.

Operation
The drive waits for a button press. DRIVE_SPEED is -850 and
PROGRESS_DIRECTION is -1 for this assembly. Test without a mechanical
load at low speed and keep a way to disconnect power within reach.
Check that the counter advances before knitting with yarn.

With the motor stopped, set Serial Monitor to 38400 baud and No line
ending. Send r to reset the stored row and needle counters to zero.
The monitor shares the UART with the motor, so binary data may appear.
EEPROM stores progress but cannot detect movement while power is off.
Realign the mechanism if it has moved before restarting or resetting.
*/


#include <SCServo.h>
#include <Servo.h>
#include <EEPROM.h>
#include <avr/pgmspace.h>
#include <stdint.h>
#include <stdlib.h>

// Settings
const byte DRIVE_ID = 1;
const unsigned long DRIVE_BAUD = 38400UL;
const byte BTN_PIN = 5;
const byte COLOR_SERVO_PIN = 10;
const byte STATUS_LED_PIN = LED_BUILTIN;

// The prototype used a magnitude of 850 for initial tests and 1800 after synchronisation.
// Reverse the sign to change direction.
const int DRIVE_SPEED = -850;
const byte DRIVE_ACC = 20;
const int ENCODER_COUNTS_PER_REV = 4096;
// The encoder counts down on this assembly.
// Convert the change into positive knitting progress.
const int PROGRESS_DIRECTION = -1;

const byte NEEDLES_PER_REV = 46;
const float SERVO_REVS_PER_MACHINE_REV = 12.745f;
const bool STOP_AFTER_PATTERN = false;  // Repeat from row zero when false.
const bool RESET_PROGRESS_ON_BOOT = false;  // The r command also resets progress.

const byte COLOR_1_ANGLE = 10;
const byte COLOR_2_ANGLE = 90;
const unsigned long COLOR_PAUSE_MS = 2000UL;
const unsigned long FEEDBACK_TIMEOUT_MS = 400UL;
const unsigned long FEEDBACK_POLL_MS = 10UL;
const unsigned long SAVE_INTERVAL_MS = 5000UL;
const unsigned long STATUS_INTERVAL_MS = 1000UL;

// Pattern from StitchLab
// Replace only the block from PATTERN_ROWS through the closing };
// Each row contains 46 digits, either 1 or 2.
const int PATTERN_ROWS = 48;

const char PATTERN[PATTERN_ROWS][NEEDLES_PER_REV + 1] PROGMEM =
{
  "1111111111111111111111111111111111111111111111",
  "1222222222222222222222222222222222222222222221",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222111112222222222222222222",
  "2222222222222222222111111111111222222222222222",
  "2222222222222222211111111111111112222222222222",
  "2222222222222222111111111111111111222222222222",
  "2222222222222221111112222211111111122222222222",
  "2222222222222211111222222222111111112222222222",
  "2222222222222111112222222222211111112222222222",
  "2222222222222111112222222222221111111222222222",
  "2222222222221111122222222222222111111222222222",
  "2222222222221111122222222222222111111222222222",
  "2222222222221111122222222222222111111122222222",
  "2222222222221111222222222222222111111122222222",
  "2222222111111111222222222222222211111122222222",
  "2222211111111111222222222222222211111122222222",
  "2222111111111111112222222222222211111122222222",
  "2222111111111111111111222112222211111122222222",
  "2221111111111111111111111112222211111122222222",
  "2221111111111111111111111122222211111122222222",
  "2221222222221111111111111222222211111122222222",
  "2222222222221111111111112222222211111122222222",
  "2222222222221111222112222222222211111122222222",
  "2222222222221111222222222222222211111122222222",
  "2222222222221111222222222222222211111122222222",
  "2222222222221111222222222222222211111122222222",
  "2222222222221111222222222222222211111122222222",
  "2222222222221111222222222222222211111122222222",
  "2222222222221111222222222222222211111122222222",
  "2222222222221111222222222222222211111122222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "2222222222222222222222222222222222222222222222",
  "1222222222222222222222222222222222222222222221",
  "1111111111111111111111111111111111111111111111"
};
// Check the row count at compile time.
typedef char CheckPatternRows[(sizeof(PATTERN) / sizeof(PATTERN[0]) == PATTERN_ROWS) ? 1 : -1];
// End of pattern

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

// EEPROM wear levelling
// Use the ST3215 record format.
// Ignore older Parallax records.
struct __attribute__((packed)) Checkpoint {
  uint32_t magic;
  uint32_t sequence;
  int32_t ticks;
  uint8_t color1;
  uint16_t crc;
};

const uint32_t EEPROM_MAGIC = 0x53543332UL; // ST32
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
    // Older firmware saved negative encoder counts in reverse.
    // Convert them once to positive progress.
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

// Read the 0–4095 encoder and account for wraparound.
// Movement between successful readings must be less than 2048 ticks.
bool pollEncoder(bool force = false) {
  if (!force && millis() - lastPollMs < FEEDBACK_POLL_MS) return false;
  lastPollMs = millis();
  int pos = drive.ReadPos(DRIVE_ID);
  if (pos < 0 || pos >= ENCODER_COUNTS_PER_REV) return false;
  if (!servoDetected) {
    lastEncoderPos = pos;
    servoDetected = true;
  } else {
    int delta = pos - lastEncoderPos;
    if (delta > ENCODER_COUNTS_PER_REV / 2) delta -= ENCODER_COUNTS_PER_REV;
    if (delta < -ENCODER_COUNTS_PER_REV / 2) delta += ENCODER_COUNTS_PER_REV;
    // The motor runs backwards.
    // The stitch and row counters advance.
    int32_t nextTicks = totalTicks + (int32_t)PROGRESS_DIRECTION * delta;
    if (nextTicks < 0) nextTicks = 0;
    totalTicks = nextTicks;
    lastEncoderPos = pos;
  }
  lastGoodEncoderMs = millis();
  return true;
}

uint32_t needlesPassed() {
  // Progress is positive in the knitting direction.
  float count = (float)totalTicks * (float)NEEDLES_PER_REV /
      ((float)ENCODER_COUNTS_PER_REV * SERVO_REVS_PER_MACHINE_REV);
  return (uint32_t)count;
}

void stopMotor() {
  // Always send a stop command, even after a communication failure.
  drive.WriteSpe(DRIVE_ID, 0, DRIVE_ACC);
  lastDriveSpeed = 0;
  running = false;
  colorChanging = false;
  digitalWrite(STATUS_LED_PIN, LOW);
  if (!fault) pollEncoder(true);
  saveCheckpoint();
}

void startMotor() {
  if (fault || !servoDetected ||
      millis() - lastGoodEncoderMs >= FEEDBACK_TIMEOUT_MS) return;

  // Check the selected colour before starting.
  running = true;
  colorChanging = false;
  setDriveSpeed(0);
  digitalWrite(STATUS_LED_PIN, HIGH);
}

void handleButton() {
  const bool raw = digitalRead(BTN_PIN);
  if (raw != btnLastRaw) btnLastChangeMs = millis();
  if (millis() - btnLastChangeMs >= DEBOUNCE_MS && raw != btnStable) {
    btnStable = raw;
    if (btnStable != BTN_PRESSED_LEVEL) {
      buttonArmed = true;
    } else if (buttonArmed) {
      buttonArmed = false;
      if (running) stopMotor();
      else startMotor();
    }
  }
  btnLastRaw = raw;
}

void updateColor() {
  if (!running) return;

  if (colorChanging) {
    setDriveSpeed(0);
    if (millis() - colorChangeStartedMs < COLOR_PAUSE_MS) return;
    colorChanging = false;
    // Keep reading the encoder.
    // Check the colour again if the machine coasts.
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
  // The USB Serial Monitor and ST3215 share a UART.
  // The servo receives printed text and the monitor receives binary data.
  // Limit status output to once a second.
  const uint32_t passed = needlesPassed();
  Serial.print(F("Motor: "));
  Serial.print(running ? F("ON") : F("OFF"));
  Serial.print(F(" | Revs: "));
  Serial.print((float)totalTicks / ENCODER_COUNTS_PER_REV, 2);
  Serial.print(F(" | Total needles: "));
  Serial.print(passed);
  Serial.print(F(" | Row: "));
  Serial.print((passed / NEEDLES_PER_REV) % PATTERN_ROWS);
  Serial.print(F(" | Needle: "));
  Serial.print(passed % NEEDLES_PER_REV);
  Serial.print(F(" | Colour: "));
  Serial.print(colorIs1 ? 1 : 2);
  if (fault) Serial.print(F(" | ERROR: feedback lost"));
  Serial.println();
}

// Reset from Serial Monitor
// Send r or R with no line ending while stopped.
void handleSerialReset() {
  if (!Serial.available()) return;

  const char cmd = (char)Serial.read();
  if (cmd != 'r' && cmd != 'R') return;

  if (running || fault || !servoDetected) {
    Serial.println(F("RESET BLOCKED: stop the motor and check the encoder."));
    return;
  }

  // Synchronise the position before resetting with the motor stopped.
  if (!pollEncoder(true)) {
    Serial.println(F("RESET FAILED: no encoder response."));
    return;
  }

  setDriveSpeed(0);
  totalTicks = 0;
  colorIs1 = true;
  colorChanging = false;
  colorServo.write(COLOR_1_ANGLE);

  // Save the reset position in EEPROM.
  lastSavedTicks = -1;  // Force a checkpoint even if the previous value was zero.
  saveCheckpoint();
  Serial.println(F("RESET OK: Row 0 | Needle 0 | Colour 1"));
}

void setup() {
  pinMode(BTN_PIN, INPUT); // D5 has an external pull-down and reads HIGH when pressed.
  pinMode(STATUS_LED_PIN, OUTPUT);
  digitalWrite(STATUS_LED_PIN, LOW);
  btnStable = digitalRead(BTN_PIN);
  btnLastRaw = btnStable;
  buttonArmed = btnStable != BTN_PRESSED_LEVEL;

  // The configured baud rate is 38400.
  Serial.begin(DRIVE_BAUD);
  drive.pSerial = &Serial;
  delay(500);

  // Always start at zero speed.
  drive.WheelMode(DRIVE_ID);
  drive.WriteSpe(DRIVE_ID, 0, DRIVE_ACC);
  lastDriveSpeed = 0;

  loadCheckpoint();
  if (RESET_PROGRESS_ON_BOOT) {
    totalTicks = 0;
    colorIs1 = true;
    lastSavedTicks = -1; // Force a checkpoint.
  }

  colorServo.attach(COLOR_SERVO_PIN);
  colorServo.write(colorIs1 ? COLOR_1_ANGLE : COLOR_2_ANGLE);

  // Read the encoder before enabling motion with the button.
  pollEncoder(true);
  if (RESET_PROGRESS_ON_BOOT && servoDetected) saveCheckpoint();

  Serial.println(F("StitchLab ST3215 ready | D5: start/stop | r: reset"));
}

void loop() {
  pollEncoder();
  handleButton();
  handleSerialReset();

  if (running && millis() - lastGoodEncoderMs >= FEEDBACK_TIMEOUT_MS) {
    fault = true;
    stopMotor();
  }

  // Repeat the stop command if communication fails.
  // Disconnect external power if the machine moves unexpectedly.
  static unsigned long lastRetryMs = 0;
  if (fault && millis() - lastRetryMs > 250UL) {
    lastRetryMs = millis();
    drive.WriteSpe(DRIVE_ID, 0, DRIVE_ACC);
  }

  if (servoDetected && !fault) updateColor();

  if (running && millis() - lastSaveMs >= SAVE_INTERVAL_MS)
    saveCheckpoint();

  if (millis() - lastStatusMs >= STATUS_INTERVAL_MS) {
    lastStatusMs = millis();
    printStatus();
  }

  if (fault) {
    digitalWrite(STATUS_LED_PIN, (millis() / 250UL) % 2);
  }
}
