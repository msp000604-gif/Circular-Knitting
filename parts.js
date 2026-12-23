const purchases = [
  {
    "id": "EL-003",
    "name": "Arduino Uno R3",
    "note": "ATmega328P · A000066",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Essential",
    "url": "https://store.arduino.cc/products/arduino-uno-rev3"
  },
  {
    "id": "EL-001",
    "name": "Waveshare ST3215",
    "note": "7.4 V · 360° · SKU 33014",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Essential",
    "url": "https://www.waveshare.com/st3215-servo.htm?sku=33014"
  },
  {
    "id": "EL-002",
    "name": "Waveshare Bus Servo Adapter (A)",
    "note": "UART and USB-C",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Essential",
    "url": "https://www.waveshare.com/product/bus-servo-adapter-a.htm"
  },
  {
    "id": "EL-005",
    "name": "DFRobot DSS-M15",
    "note": "Yarn selector · 180° · SER0019",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Essential",
    "url": "https://opencircuit.shop/product/df-metal-geared-15kg-standard-servo-180-dss"
  },
  {
    "id": "EL-004",
    "name": "MAAS ThinkerShield",
    "note": "University development shield",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Essential",
    "url": ""
  },
  {
    "id": "EL-006",
    "name": "Start/stop button",
    "note": "12 × 12 mm · pack of 5",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Essential",
    "url": "https://opencircuit.be/product/tactiele-button-12x12x7.3mm-zwart-5-stuks"
  },
  {
    "id": "EL-014",
    "name": "Push-button resistor",
    "note": "10 kΩ · pull-down on D5",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Essential",
    "url": "https://opencircuit.be/list/weerstanden"
  },
  {
    "id": "EL-007",
    "name": "ST3215 power supply",
    "note": "5 V DC · 3 A · check connector type",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Essential",
    "url": "https://opencircuit.be/list/voeding-adapters"
  },
  {
    "id": "EL-008",
    "name": "Yarn selector servo power supply",
    "note": "5 V DC · check current requirements",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Essential",
    "url": "https://opencircuit.be/list/voeding-adapters"
  },
  {
    "id": "EL-016",
    "name": "Separate Arduino power supply",
    "note": "Choose an adapter compatible with the Uno",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Recommended",
    "url": "https://opencircuit.be/list/voeding-adapters"
  },
  {
    "id": "EL-017",
    "name": "DC switch",
    "note": "Match the switch rating to the motor supply",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Recommended",
    "url": "https://opencircuit.be/list/schakelaars"
  },
  {
    "id": "EL-018",
    "name": "Fuse and holder",
    "note": "Choose a rating suitable for the wiring and load",
    "amount": "1 set",
    "category": "Electronics",
    "priority": "Recommended",
    "url": "https://opencircuit.be/list/zekeringen"
  },
  {
    "id": "EL-019",
    "name": "Buffer capacitor",
    "note": "1,000 µF · 16 V",
    "amount": "1×",
    "category": "Electronics",
    "priority": "Optional",
    "url": "https://opencircuit.be/product/elco-radiaal-1000%C2%B5f-16v-electrolytic"
  },
  {
    "id": "EL-009",
    "name": "USB-A to USB-B cable",
    "note": "Uno data cable · 1 m",
    "amount": "1×",
    "category": "Wiring",
    "priority": "Essential",
    "url": "https://opencircuit.be/product/usb-2.0-kabel-type-b-100cm"
  },
  {
    "id": "EL-010",
    "name": "Male-to-female jumper wires",
    "note": "40 wires · 20 cm",
    "amount": "1 set",
    "category": "Wiring",
    "priority": "Essential",
    "url": "https://opencircuit.be/product/male-female-20-cm-bandkabel-40-stuks"
  },
  {
    "id": "EL-011",
    "name": "Female-to-female jumper wires",
    "note": "40 wires · 20 cm",
    "amount": "1 set",
    "category": "Wiring",
    "priority": "Recommended",
    "url": "https://opencircuit.be/product/female-female-20-cm-bandkabel-40-stuks"
  },
  {
    "id": "EL-012",
    "name": "Power cable",
    "note": "0.5–0.75 mm² · length depends on layout",
    "amount": "2 m",
    "category": "Wiring",
    "priority": "Essential",
    "url": "https://opencircuit.be/list/bedrading"
  },
  {
    "id": "EL-013",
    "name": "DC connector with screw terminals",
    "note": "5.5 × 2.1 mm · male and female",
    "amount": "1 set",
    "category": "Wiring",
    "priority": "Recommended",
    "url": "https://opencircuit.be/product/dc-plug-male-meer-female-set-5.5mm-x-2.1mm"
  },
  {
    "id": "EL-015",
    "name": "USB-C data cable",
    "note": "For the servo adapter",
    "amount": "1×",
    "category": "Wiring",
    "priority": "Recommended",
    "url": "https://opencircuit.be/list/usb-kabels"
  },
  {
    "id": "EL-020",
    "name": "Terminal block",
    "note": "2-pole",
    "amount": "2×",
    "category": "Wiring",
    "priority": "Recommended",
    "url": "https://opencircuit.be/list/terminal-connectors"
  },
  {
    "id": "EL-021",
    "name": "Heat-shrink tubing",
    "note": "Assorted sizes",
    "amount": "1 set",
    "category": "Wiring",
    "priority": "Recommended",
    "url": "https://opencircuit.be/product/heat-shrink-tube-set-180pcs"
  },
  {
    "id": "EL-022",
    "name": "Cable ties",
    "note": "2.5 × 100 mm",
    "amount": "1 set",
    "category": "Wiring",
    "priority": "Recommended",
    "url": "https://opencircuit.be/product/nylon-kabelbinders-2.5x100mm-100-stuks"
  },
  {
    "id": "EL-023",
    "name": "Cable clips",
    "note": "For strain relief",
    "amount": "2×",
    "category": "Wiring",
    "priority": "Recommended",
    "url": "https://opencircuit.be/list/kabel-management"
  },
  {
    "id": "MA-004",
    "name": "Cable markers",
    "note": "For power and signal wires",
    "amount": "1 set",
    "category": "Wiring",
    "priority": "Recommended",
    "url": "https://opencircuit.be/list/krimpkousen"
  },
  {
    "id": "ME-001",
    "name": "M4 threaded rod",
    "note": "Measure the required length on the assembly",
    "amount": "± 1×",
    "category": "Mechanical parts",
    "priority": "Essential",
    "url": "https://www.hubo.be/nl/p/pgb-fasteners-draadeind-m4-1m-inox/947713/"
  },
  {
    "id": "ME-002",
    "name": "M4 socket head screws",
    "note": "Check the length at each joint",
    "amount": "± 16×",
    "category": "Mechanical parts",
    "priority": "Essential",
    "url": "https://www.dhz-proshop.be/inbusbouten"
  },
  {
    "id": "ME-003",
    "name": "Spacers",
    "note": "Measure the inside and outside diameters",
    "amount": "± 4×",
    "category": "Mechanical parts",
    "priority": "Essential",
    "url": "https://opencircuit.be/list/standoffs"
  },
  {
    "id": "ME-004",
    "name": "M4 threaded inserts",
    "note": "For use in PLA",
    "amount": "± 12×",
    "category": "Mechanical parts",
    "priority": "Recommended",
    "url": "https://www.3djake.be/nl-BE/accesoires-voor-3d-printers/schroefdraadinzetstukken"
  },
  {
    "id": "ME-005",
    "name": "M4 hex nuts",
    "note": "DIN 934",
    "amount": "± 12×",
    "category": "Mechanical parts",
    "priority": "Recommended",
    "url": "https://www.fabory.com/nl_BE/zeskantmoer-h%3D1xd-din-934-roestvaststaal-%28rvs%29-a2-m4/p/51109040001"
  },
  {
    "id": "ME-006",
    "name": "M4 washers",
    "note": "DIN 125",
    "amount": "± 16×",
    "category": "Mechanical parts",
    "priority": "Recommended",
    "url": "https://schroevengroothandel.nl/ringen/sluitringen/m4"
  },
  {
    "id": "ME-007",
    "name": "M3 bolts",
    "note": "For the servo and electronics · check length",
    "amount": "± 8×",
    "category": "Mechanical parts",
    "priority": "Recommended",
    "url": "https://www.dhz-proshop.be/inbusbouten"
  },
  {
    "id": "ME-008",
    "name": "M3 nuts",
    "note": "For M3 fasteners",
    "amount": "± 8×",
    "category": "Mechanical parts",
    "priority": "Recommended",
    "url": "https://www.intergard.eu/zeskantmoer-din-934-m3-rvs"
  },
  {
    "id": "ME-009",
    "name": "Aluminium servo disc",
    "note": "Check what comes with the ST3215",
    "amount": "± 1×",
    "category": "Mechanical parts",
    "priority": "Essential",
    "url": "https://www.waveshare.com/st3215-servo.htm?sku=33014"
  },
  {
    "id": "ME-010",
    "name": "Ball bearings",
    "note": "Measure to fit the assembly",
    "amount": "± 2×",
    "category": "Mechanical parts",
    "priority": "Optional",
    "url": "https://opencircuit.be/list/kogellagers"
  },
  {
    "id": "ME-011",
    "name": "Yarn tensioner spring",
    "note": "Choose a spring to suit the yarn tension",
    "amount": "± 1×",
    "category": "Mechanical parts",
    "priority": "Optional",
    "url": "https://webshop.inexal.be/be_nl/trekveren/trekveren"
  },
  {
    "id": "ME-012",
    "name": "Self-adhesive non-slip feet",
    "note": "For the underside of the machine",
    "amount": "± 4×",
    "category": "Mechanical parts",
    "priority": "Recommended",
    "url": "https://www.conrad.be/nl/p/hammond-electronics-1421t8bk-apparaatvoet-zelfklevend-rond-zwart-o-x-h-12-1-mm-x-3-1-mm-24-stuk-s-485965.html"
  },
  {
    "id": "ME-013",
    "name": "Servo horn retaining screw",
    "note": "Check the thread on the servo disc",
    "amount": "± 1 set",
    "category": "Mechanical parts",
    "priority": "Recommended",
    "url": "https://opencircuit.be/list/bouten-en-moeren"
  },
  {
    "id": "BA-001",
    "name": "Circular knitting machine",
    "note": "46 needles · check that the printed parts fit",
    "amount": "1×",
    "category": "Machine and materials",
    "priority": "Essential",
    "url": ""
  },
  {
    "id": "MA-001",
    "name": "Black PLA",
    "note": "1.75 mm · 1 kg",
    "amount": "1 spool",
    "category": "Machine and materials",
    "priority": "Essential",
    "url": "https://www.3djake.be/nl-BE/formfutura/bulk-pla-black"
  },
  {
    "id": "MA-002",
    "name": "Yarn · colour 1",
    "note": "Choose a yarn weight suitable for your machine",
    "amount": "1 ball",
    "category": "Machine and materials",
    "priority": "Essential",
    "url": "https://www.veritas.be/nl_be/hobby/breien-en-haken/breiwol-en-haakgarens"
  },
  {
    "id": "MA-003",
    "name": "Yarn · colour 2",
    "note": "Choose a yarn weight suitable for your machine",
    "amount": "1 ball",
    "category": "Machine and materials",
    "priority": "Essential",
    "url": "https://www.veritas.be/nl_be/hobby/breien-en-haken/breiwol-en-haakgarens"
  }
];

const models = [
  {
    "id": "PR-001",
    "name": "Main baseplate",
    "source": "Main Baseplate"
  },
  {
    "id": "PR-002",
    "name": "Yarn tensioner block",
    "source": "Wire tensionar block"
  },
  {
    "id": "PR-003",
    "name": "Yarn tensioner baseplate",
    "source": "Wire tensionar base plate"
  },
  {
    "id": "PR-004",
    "name": "Yarn selector baseplate",
    "source": "Color switch baseplate"
  },
  {
    "id": "PR-005",
    "name": "Yarn selector mount",
    "source": "Color switch mount"
  },
  {
    "id": "PR-006",
    "name": "DSS-M15 servo mount",
    "source": "DSS-M15 servo mount"
  },
  {
    "id": "PR-007",
    "name": "Yarn selector bracket 1",
    "source": "color switch Bracket 1"
  },
  {
    "id": "PR-008",
    "name": "Yarn selector bracket 2",
    "source": "color switch Bracket 2"
  },
  {
    "id": "PR-009",
    "name": "Yarn selector bracket 3",
    "source": "color switch Bracket 3"
  },
  {
    "id": "PR-010",
    "name": "Yarn selector arm 1",
    "source": "color switch arm 1"
  },
  {
    "id": "PR-011",
    "name": "Yarn selector arm 2",
    "source": "color switch arm 2"
  },
  {
    "id": "PR-012",
    "name": "Selector arm spacer",
    "source": "color switch arm spacer"
  },
  {
    "id": "PR-013",
    "name": "Selector arm cam",
    "source": "color switch arm cam"
  },
  {
    "id": "PR-014",
    "name": "Drive mount",
    "source": "Drive mount"
  },
  {
    "id": "PR-015",
    "name": "Drive servo coupling",
    "source": "Drive servo connector"
  },
  {
    "id": "PR-016",
    "name": "Waveshare servo mount",
    "source": "Waveshare servo mount"
  }
];
