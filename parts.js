const purchases = [
  {
    "id": "1.1.1",
    "name": "Waveshare Bus Servo Adapter (A)",
    "quantity": 1,
    "category": "1.1 · Electronics",
    "url": "https://www.waveshare.com/bus-servo-adapter-a.htm?srsltid=AY6E961iJGcy-BAx02KdLMh7VjPOHowbKRYkzviVVBLHskgWYtROkqz6"
  },
  {
    "id": "1.1.2",
    "name": "Push button",
    "quantity": 1,
    "category": "1.1 · Electronics",
    "url": "https://www.cotubex.be/en/tinkerkits/3470-tinkerkit-pushbutton-module.html"
  },
  {
    "id": "1.1.3",
    "name": "Arduino Uno R3",
    "quantity": 1,
    "category": "1.1 · Electronics",
    "url": "https://store-usa.arduino.cc/products/arduino-uno-rev3"
  },
  {
    "id": "1.2.1",
    "name": "ThinkerShield",
    "quantity": 1,
    "category": "1.2 · Additional electronics",
    "url": "https://www.sossolutions.nl/tinkerkit-sensor-shield"
  },
  {
    "id": "1.3.1",
    "name": "Waveshare ST3215 servo (7.4 V)",
    "quantity": 1,
    "category": "1.3 · Servos",
    "url": "https://www.waveshare.com/st3215-servo.htm?srsltid=AY6E9615ZQFpMpUmCSjLlcXPNGvQ1fWv7meS961lkCv8zqVTBOsry_4T"
  },
  {
    "id": "1.3.2",
    "name": "DSS-M15 servo",
    "quantity": 1,
    "category": "1.3 · Servos",
    "url": "https://opencircuit.shop/product/df-metal-geared-15kg-standard-servo-180-dss"
  },
  {
    "id": "1.4.1",
    "name": "5 V, 3 A power supply",
    "quantity": 2,
    "category": "1.4 · Power supply"
  },
  {
    "id": "1.5.1",
    "name": "USB Type-B cable",
    "quantity": 1,
    "category": "1.5 · Connectors and wiring"
  },
  {
    "id": "1.5.2",
    "name": "Electrical wiring",
    "quantity": "depends",
    "category": "1.5 · Connectors and wiring"
  },
  {
    "id": "3.1.1",
    "name": "M4 threaded rod, 60 mm",
    "quantity": 4,
    "category": "3.1 · Drive mount hardware"
  },
  {
    "id": "3.1.2",
    "name": "M4 threaded insert for plastic",
    "quantity": 4,
    "category": "3.1 · Drive mount hardware"
  },
  {
    "id": "3.1.3",
    "name": "Screw",
    "quantity": 1,
    "category": "3.1 · Drive mount hardware"
  },
  {
    "id": "3.2.1",
    "name": "M3 bolt, 50 mm",
    "quantity": 5,
    "category": "3.2 · Colour switch hardware"
  },
  {
    "id": "3.2.2",
    "name": "M4 threaded insert",
    "quantity": 4,
    "category": "3.2 · Colour switch hardware"
  },
  {
    "id": "3.2.3",
    "name": "M4 threaded rod, 60 mm",
    "quantity": 4,
    "category": "3.2 · Colour switch hardware"
  },
  {
    "id": "3.2.4",
    "name": "M3 bolt, 20 mm",
    "quantity": 2,
    "category": "3.2 · Colour switch hardware"
  },
  {
    "id": "3.2.5",
    "name": "M4 screw",
    "quantity": 5,
    "category": "3.2 · Colour switch hardware"
  },
  {
    "id": "3.3.1",
    "name": "addiExpress Kingsize knitting machine",
    "quantity": 1,
    "category": "3.3 · Knitting machine",
    "url": "https://loisir-creatif-be.buttinette.com/shop/a/addi-express-tricotin-kingsize-21741?wmn=2026105&srsltid=AY6E961sKh339qtNeq_yhQRN4cCVub9dCJl4oeBxl-_cVVX-zplRycwS1Qc"
  }
];
const models = [
  {
    "id": "2.1.1",
    "name": "Main baseplate",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "Main Baseplate",
    "alias": "a_base"
  },
  {
    "id": "2.1.2",
    "name": "Yarn tensioner block",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "Wire tensionar block",
    "alias": "draad spannerv01"
  },
  {
    "id": "2.1.3",
    "name": "Yarn tensioner baseplate",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "Wire tensionar base plate",
    "alias": "a_feeder_mount"
  },
  {
    "id": "2.1.4",
    "name": "Colour switch baseplate",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "Color switch baseplate",
    "alias": "a_head_mountv01"
  },
  {
    "id": "2.1.5",
    "name": "Colour switch mount",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "Color switch mount",
    "alias": "a_head_motor groter gatv04"
  },
  {
    "id": "2.1.6",
    "name": "DSS-M15 servo mount",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "DSS-M15 servo mount",
    "alias": "Colorswitchmountservo"
  },
  {
    "id": "2.1.7",
    "name": "Colour switch bracket 1",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "color switch Bracket 1",
    "alias": "a_bracket_1"
  },
  {
    "id": "2.1.8",
    "name": "Colour switch bracket 2",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "color switch Bracket 2",
    "alias": "a_bracket_2"
  },
  {
    "id": "2.1.9",
    "name": "Colour switch bracket 3",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "color switch Bracket 3",
    "alias": "a_bracket_3"
  },
  {
    "id": "2.1.10",
    "name": "Colour switch arm 1",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "color switch arm 1",
    "alias": "a_arm_1"
  },
  {
    "id": "2.1.11",
    "name": "Colour switch arm 2",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "color switch arm 2",
    "alias": "a_arm_2"
  },
  {
    "id": "2.1.12",
    "name": "Colour switch arm spacer",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "color switch arm spacer",
    "alias": "a_arm_spacer"
  },
  {
    "id": "2.1.13",
    "name": "Colour switch arm cam",
    "quantity": 1,
    "category": "2.1 · Colour switch",
    "source": "color switch arm cam",
    "alias": "a_arm_cam1 (aangepast)"
  },
  {
    "id": "2.2.1",
    "name": "Drive mount",
    "quantity": 1,
    "category": "2.2 · Drive",
    "source": "Drive mount",
    "alias": ""
  },
  {
    "id": "2.2.2",
    "name": "Drive servo connector",
    "quantity": 1,
    "category": "2.2 · Drive",
    "source": "Drive servo connector",
    "alias": ""
  },
  {
    "id": "2.2.3",
    "name": "Waveshare servo mount",
    "quantity": 1,
    "category": "2.2 · Drive",
    "source": "Waveshare servo mount",
    "alias": ""
  }
];
