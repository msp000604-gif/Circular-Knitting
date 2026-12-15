/*
  StitchLab - breimachine met Waveshare ST3215 (7.4V uitvoering)
  Arduino Uno + MAAS ThinkerShield
  
  Aandrijving: ST3215 via Waveshare Bus Servo Adapter (A)
     Uno D0 (RX) <-- adapter RX   [adapter-specifieke labeling]
     Uno D1 (TX) --> adapter TX
     Uno GND      -- adapter GND
     Adapter jumpers beide op A (UART)
     Externe voeding 5V/2.8A (voor onbelaste tests; belast zorgvuldig beoordelen)
  Kleur: DSS-M15 180 graden op D10 (eigen geschikte voeding, GND gedeeld)
  Knop: D5, HIGH bij indrukken, externe pull-down vereist
  Statusled: D13

  BELANGRIJK:
  - Servo is eerder via SSCOM op 38400 baud ingesteld.
  - De USB-Serial Monitor deelt D0/D1; binaire tekens blijven zichtbaar.
  - Upload met D0 en D1 losgekoppeld van de Waveshare-adapter.
  - Na upload D0/D1 opnieuw aansluiten MET ALLE VOEDINGEN UIT.
  - Start NOOIT vanzelf: pas na druk op D5.
  - r in de Serial Monitor (38400, geen regeleinde) reset de voortgang als motor stil staat.
  - Patroon kan rechtstreeks met het StitchLab-websiteblok worden vervangen.
  - Bij stroomverlies zonder homing kan een mechanische positieverschuiving
    niet betrouwbaar worden teruggevonden.
*/

#include <SCServo.h>
#include <Servo.h>
#include <EEPROM.h>
#include <avr/pgmspace.h>
#include <stdint.h>
#include <stdlib.h>

// ===== INSTELLINGEN =====
const byte DRIVE_ID = 1;
const unsigned long DRIVE_BAUD = 38400UL;
const byte BTN_PIN = 5;
const byte COLOR_SERVO_PIN = 10;
const byte STATUS_LED_PIN = LED_BUILTIN;

// Begin bij 850 voor testen MET mechaniek; bij juiste synchronisatie 1800 testen.
// Negatief zetten voor omgekeerde rotatierichting.
const int DRIVE_SPEED = -850;
const byte DRIVE_ACC = 20;
const int ENCODER_COUNTS_PER_REV = 4096;
// NEGATIEVE motorsnelheid geeft bij deze montage negatieve encoder-delta's.
// Die rekenen we om naar POSITIEVE breivoortgang.
const int PROGRESS_DIRECTION = -1;

const byte NEEDLES_PER_REV = 46;
const float SERVO_REVS_PER_MACHINE_REV = 12.745f;
const bool STOP_AFTER_PATTERN = false;  // false: na laatste rij opnieuw rij 0
const bool RESET_PROGRESS_ON_BOOT = false;  // reset ook mogelijk via r

const byte COLOR_1_ANGLE = 10;
const byte COLOR_2_ANGLE = 90;
const unsigned long COLOR_PAUSE_MS = 2000UL;
const unsigned long FEEDBACK_TIMEOUT_MS = 400UL;
const unsigned long FEEDBACK_POLL_MS = 10UL;
const unsigned long SAVE_INTERVAL_MS = 5000UL;
const unsigned long STATUS_INTERVAL_MS = 1000UL;

// ===== PATROON UIT WEBSITE =====
// Vervang voor een nieuw patroon ALLEEN dit blok vanaf PATTERN_ROWS tot en met };
// Elke rij bevat exact NEEDLES_PER_REV (=46) tekens: '1' of '2'.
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
// Controleert bij compilatie of het aantal regels klopt.
typedef char CheckPatternRows[(sizeof(PATTERN) / sizeof(PATTERN[0]) == PATTERN_ROWS) ? 1 : -1];
// ===== EINDE PATROON =====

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

// ===== EEPROM met wear-leveling =====
// Zelfde nieuwe formaat als de eerdere StitchLab_ST3215_Uno-versie;
// wordt NIET verward met oude Parallax EEPROM-records.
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
    // Oude firmware bewaarde negatieve encoderstappen wanneer de motor
    // achteruit draaide. Zet die eenmalig om naar positieve voortgang.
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

// Leest encoder (0..4095) en houdt de wrap-around van volledige omwentelingen bij.
// Vereist minder dan 2048 tikken beweging tussen twee geslaagde metingen.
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
    // Motor draait fysiek met een NEGATIEVE snelheid, maar
    // de steek-/rijteller moet vooruit lopen (0, 1, 2, ...).
    int32_t nextTicks = totalTicks + (int32_t)PROGRESS_DIRECTION * delta;
    if (nextTicks < 0) nextTicks = 0;
    totalTicks = nextTicks;
    lastEncoderPos = pos;
  }
  lastGoodEncoderMs = millis();
  return true;
}

uint32_t needlesPassed() {
  // De teller is positief in de bedoelde breirichting.
  float count = (float)totalTicks * (float)NEEDLES_PER_REV /
      ((float)ENCODER_COUNTS_PER_REV * SERVO_REVS_PER_MACHINE_REV);
  return (uint32_t)count;
}

void stopMotor() {
  // Onvoorwaardelijk STOP versturen, ook na een communicatiefout.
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

  // Voor elke start controleren of de juiste kleur geselecteerd is.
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
    // De encoder wordt ondertussen doorgelezen. Zo nodig hieronder
    // opnieuw de kleur controleren na eventuele uitloop.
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
  // USB-Serial Monitor en ST3215 delen dezelfde UART. Dit stuurt dus ook
  // printtekst naar de servo en geeft ruwe HEX-tekens in de monitor.
  // Beperk printen daarom tot 1x per seconde.
  const uint32_t passed = needlesPassed();
  Serial.print(F("Motor: "));
  Serial.print(running ? F("AAN") : F("UIT"));
  Serial.print(F(" | Omw: "));
  Serial.print((float)totalTicks / ENCODER_COUNTS_PER_REV, 2);
  Serial.print(F(" | Totaal naalden: "));
  Serial.print(passed);
  Serial.print(F(" | Rij: "));
  Serial.print((passed / NEEDLES_PER_REV) % PATTERN_ROWS);
  Serial.print(F(" | Naald: "));
  Serial.print(passed % NEEDLES_PER_REV);
  Serial.print(F(" | Kleur: "));
  Serial.print(colorIs1 ? 1 : 2);
  if (fault) Serial.print(F(" | FOUT: feedback weg"));
  Serial.println();
}

// ===== RESET VIA SERIAL MONITOR =====
// Alleen bij stilstaande aandrijving: 'r' of 'R', zonder regeleinde.
void handleSerialReset() {
  if (!Serial.available()) return;

  const char cmd = (char)Serial.read();
  if (cmd != 'r' && cmd != 'R') return;

  if (running || fault || !servoDetected) {
    Serial.println(F("RESET GEWEIGERD: stop de motor en controleer encoder."));
    return;
  }

  // Positie vlak voor de reset synchroniseren; motor moet stil staan.
  if (!pollEncoder(true)) {
    Serial.println(F("RESET MISLUKT: geen encoderrespons."));
    return;
  }

  setDriveSpeed(0);
  totalTicks = 0;
  colorIs1 = true;
  colorChanging = false;
  colorServo.write(COLOR_1_ANGLE);

  // Oude positie ook in EEPROM vervangen zodat reset behouden blijft.
  lastSavedTicks = -1;  // forceer checkpoint, ook wanneer vorige waarde 0 was
  saveCheckpoint();
  Serial.println(F("RESET OK: Rij 0 | Naald 0 | Kleur 1"));
}

void setup() {
  pinMode(BTN_PIN, INPUT); // D5 extern met pull-down, HIGH als ingedrukt
  pinMode(STATUS_LED_PIN, OUTPUT);
  digitalWrite(STATUS_LED_PIN, LOW);
  btnStable = digitalRead(BTN_PIN);
  btnLastRaw = btnStable;
  buttonArmed = btnStable != BTN_PRESSED_LEVEL;

  // LET OP: juiste baudrate is nu 38400, niet meer 1000000.
  Serial.begin(DRIVE_BAUD);
  drive.pSerial = &Serial;
  delay(500);

  // Start bij opstart altijd met nul snelheid.
  drive.WheelMode(DRIVE_ID);
  drive.WriteSpe(DRIVE_ID, 0, DRIVE_ACC);
  lastDriveSpeed = 0;

  loadCheckpoint();
  if (RESET_PROGRESS_ON_BOOT) {
    totalTicks = 0;
    colorIs1 = true;
    lastSavedTicks = -1; // dwing een checkpoint af
  }

  colorServo.attach(COLOR_SERVO_PIN);
  colorServo.write(colorIs1 ? COLOR_1_ANGLE : COLOR_2_ANGLE);

  // Eerst encoder opvragen, pas na knopdruk wordt een snelheid >0 verstuurd.
  pollEncoder(true);
  if (RESET_PROGRESS_ON_BOOT && servoDetected) saveCheckpoint();

  Serial.println(F("StitchLab ST3215 klaar | D5: start/stop | r: reset"));
}

void loop() {
  pollEncoder();
  handleButton();
  handleSerialReset();

  if (running && millis() - lastGoodEncoderMs >= FEEDBACK_TIMEOUT_MS) {
    fault = true;
    stopMotor();
  }

  // Herhaal stopcommando bij communicatiestoring. Dit is geen hardwarematige
  // noodstop: sluit de externe voeding af bij onverwachte beweging!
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
