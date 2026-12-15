const purchases = [
  {
    "id": "EL-003",
    "name": "Arduino Uno R3",
    "note": "ATmega328P · A000066",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Essentieel",
    "url": "https://store.arduino.cc/products/arduino-uno-rev3"
  },
  {
    "id": "EL-001",
    "name": "Waveshare ST3215",
    "note": "7,4 V · 360° · SKU 33014",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Essentieel",
    "url": "https://www.waveshare.com/st3215-servo.htm?sku=33014"
  },
  {
    "id": "EL-002",
    "name": "Waveshare Bus Servo Adapter (A)",
    "note": "UART en USB-C",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Essentieel",
    "url": "https://www.waveshare.com/product/bus-servo-adapter-a.htm"
  },
  {
    "id": "EL-005",
    "name": "DFRobot DSS-M15",
    "note": "Kleurwissel · 180° · SER0019",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Essentieel",
    "url": "https://opencircuit.shop/product/df-metal-geared-15kg-standard-servo-180-dss"
  },
  {
    "id": "EL-004",
    "name": "MAAS ThinkerShield",
    "note": "Universitair shield",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Essentieel",
    "url": ""
  },
  {
    "id": "EL-006",
    "name": "Drukknop voor start en stop",
    "note": "12 × 12 mm · verpakking van 5",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Essentieel",
    "url": "https://opencircuit.be/product/tactiele-button-12x12x7.3mm-zwart-5-stuks"
  },
  {
    "id": "EL-014",
    "name": "Weerstand voor de drukknop",
    "note": "10 kΩ · pull-down op D5",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Essentieel",
    "url": "https://opencircuit.be/list/weerstanden"
  },
  {
    "id": "EL-007",
    "name": "Voeding voor ST3215",
    "note": "5 V DC · 3 A · controleer de aansluiting",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Essentieel",
    "url": "https://opencircuit.be/list/voeding-adapters"
  },
  {
    "id": "EL-008",
    "name": "Voeding voor kleurservo",
    "note": "5 V DC · controleer de stroomvereiste",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Essentieel",
    "url": "https://opencircuit.be/list/voeding-adapters"
  },
  {
    "id": "EL-016",
    "name": "Aparte voeding voor Arduino",
    "note": "Kies een adapter die past bij de Uno",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/list/voeding-adapters"
  },
  {
    "id": "EL-017",
    "name": "DC-schakelaar",
    "note": "Stem de schakelaar af op de motorvoeding",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/list/schakelaars"
  },
  {
    "id": "EL-018",
    "name": "Zekering met houder",
    "note": "Kies de waarde bij de gebruikte bedrading en belasting",
    "amount": "1 set",
    "category": "Elektronica",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/list/zekeringen"
  },
  {
    "id": "EL-019",
    "name": "Buffercondensator",
    "note": "1.000 µF · 16 V",
    "amount": "1×",
    "category": "Elektronica",
    "priority": "Optioneel",
    "url": "https://opencircuit.be/product/elco-radiaal-1000%C2%B5f-16v-electrolytic"
  },
  {
    "id": "EL-009",
    "name": "USB-A naar USB-B",
    "note": "Datakabel voor de Uno · 1 m",
    "amount": "1×",
    "category": "Bekabeling",
    "priority": "Essentieel",
    "url": "https://opencircuit.be/product/usb-2.0-kabel-type-b-100cm"
  },
  {
    "id": "EL-010",
    "name": "Jumperdraden male–female",
    "note": "40 draden · 20 cm",
    "amount": "1 set",
    "category": "Bekabeling",
    "priority": "Essentieel",
    "url": "https://opencircuit.be/product/male-female-20-cm-bandkabel-40-stuks"
  },
  {
    "id": "EL-011",
    "name": "Jumperdraden female–female",
    "note": "40 draden · 20 cm",
    "amount": "1 set",
    "category": "Bekabeling",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/product/female-female-20-cm-bandkabel-40-stuks"
  },
  {
    "id": "EL-012",
    "name": "Voedingsdraad",
    "note": "0,5–0,75 mm² · lengte afhankelijk van montage",
    "amount": "2 m",
    "category": "Bekabeling",
    "priority": "Essentieel",
    "url": "https://opencircuit.be/list/bedrading"
  },
  {
    "id": "EL-013",
    "name": "DC-connector met klemmen",
    "note": "5,5 × 2,1 mm · male en female",
    "amount": "1 set",
    "category": "Bekabeling",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/product/dc-plug-male-meer-female-set-5.5mm-x-2.1mm"
  },
  {
    "id": "EL-015",
    "name": "USB-C-datakabel",
    "note": "Voor de servo-adapter",
    "amount": "1×",
    "category": "Bekabeling",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/list/usb-kabels"
  },
  {
    "id": "EL-020",
    "name": "Klemmenblok",
    "note": "2-polig",
    "amount": "2×",
    "category": "Bekabeling",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/list/terminal-connectors"
  },
  {
    "id": "EL-021",
    "name": "Krimpkous",
    "note": "Assortiment",
    "amount": "1 set",
    "category": "Bekabeling",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/product/heat-shrink-tube-set-180pcs"
  },
  {
    "id": "EL-022",
    "name": "Kabelbinders",
    "note": "2,5 × 100 mm",
    "amount": "1 set",
    "category": "Bekabeling",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/product/nylon-kabelbinders-2.5x100mm-100-stuks"
  },
  {
    "id": "EL-023",
    "name": "Kabelklemmen",
    "note": "Voor trekontlasting",
    "amount": "2×",
    "category": "Bekabeling",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/list/kabel-management"
  },
  {
    "id": "MA-004",
    "name": "Kabelmarkering",
    "note": "Voor de voeding en signaaldraden",
    "amount": "1 set",
    "category": "Bekabeling",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/list/krimpkousen"
  },
  {
    "id": "ME-001",
    "name": "M4-draadeind",
    "note": "Bepaal de lengte aan de hand van de montage",
    "amount": "± 1×",
    "category": "Mechanica",
    "priority": "Essentieel",
    "url": "https://www.hubo.be/nl/p/pgb-fasteners-draadeind-m4-1m-inox/947713/"
  },
  {
    "id": "ME-002",
    "name": "M4-inbusbouten",
    "note": "Controleer de lengte per verbinding",
    "amount": "± 16×",
    "category": "Mechanica",
    "priority": "Essentieel",
    "url": "https://www.dhz-proshop.be/inbusbouten"
  },
  {
    "id": "ME-003",
    "name": "Afstandsbussen",
    "note": "Meet de binnen- en buitendiameter",
    "amount": "± 4×",
    "category": "Mechanica",
    "priority": "Essentieel",
    "url": "https://opencircuit.be/list/standoffs"
  },
  {
    "id": "ME-004",
    "name": "M4-schroefdraadinserts",
    "note": "Voor montage in PLA",
    "amount": "± 12×",
    "category": "Mechanica",
    "priority": "Aanbevolen",
    "url": "https://www.3djake.be/nl-BE/accesoires-voor-3d-printers/schroefdraadinzetstukken"
  },
  {
    "id": "ME-005",
    "name": "M4-zeskantmoeren",
    "note": "DIN 934",
    "amount": "± 12×",
    "category": "Mechanica",
    "priority": "Aanbevolen",
    "url": "https://www.fabory.com/nl_BE/zeskantmoer-h%3D1xd-din-934-roestvaststaal-%28rvs%29-a2-m4/p/51109040001"
  },
  {
    "id": "ME-006",
    "name": "M4-sluitringen",
    "note": "DIN 125",
    "amount": "± 16×",
    "category": "Mechanica",
    "priority": "Aanbevolen",
    "url": "https://schroevengroothandel.nl/ringen/sluitringen/m4"
  },
  {
    "id": "ME-007",
    "name": "M3-bouten",
    "note": "Voor servo en elektronica · controleer de lengte",
    "amount": "± 8×",
    "category": "Mechanica",
    "priority": "Aanbevolen",
    "url": "https://www.dhz-proshop.be/inbusbouten"
  },
  {
    "id": "ME-008",
    "name": "M3-moeren",
    "note": "Voor M3-bevestigingen",
    "amount": "± 8×",
    "category": "Mechanica",
    "priority": "Aanbevolen",
    "url": "https://www.intergard.eu/zeskantmoer-din-934-m3-rvs"
  },
  {
    "id": "ME-009",
    "name": "Aluminium servoschijf",
    "note": "Controleer de meegeleverde onderdelen van de ST3215",
    "amount": "± 1×",
    "category": "Mechanica",
    "priority": "Essentieel",
    "url": "https://www.waveshare.com/st3215-servo.htm?sku=33014"
  },
  {
    "id": "ME-010",
    "name": "Kogellagers",
    "note": "Afmetingen volgens de montage",
    "amount": "± 2×",
    "category": "Mechanica",
    "priority": "Optioneel",
    "url": "https://opencircuit.be/list/kogellagers"
  },
  {
    "id": "ME-011",
    "name": "Veer voor draadspanner",
    "note": "Afhankelijk van de gewenste draadspanning",
    "amount": "± 1×",
    "category": "Mechanica",
    "priority": "Optioneel",
    "url": "https://webshop.inexal.be/be_nl/trekveren/trekveren"
  },
  {
    "id": "ME-012",
    "name": "Zelfklevende antislipvoetjes",
    "note": "Voor de onderkant van de machine",
    "amount": "± 4×",
    "category": "Mechanica",
    "priority": "Aanbevolen",
    "url": "https://www.conrad.be/nl/p/hammond-electronics-1421t8bk-apparaatvoet-zelfklevend-rond-zwart-o-x-h-12-1-mm-x-3-1-mm-24-stuk-s-485965.html"
  },
  {
    "id": "ME-013",
    "name": "Borgschroef voor servoarm",
    "note": "Controleer de schroefdraad van de servoschijf",
    "amount": "± 1 set",
    "category": "Mechanica",
    "priority": "Aanbevolen",
    "url": "https://opencircuit.be/list/bouten-en-moeren"
  },
  {
    "id": "BA-001",
    "name": "Ronde breimachine",
    "note": "46 naalden · controleer de passing van de printdelen",
    "amount": "1×",
    "category": "Machine en materiaal",
    "priority": "Essentieel",
    "url": ""
  },
  {
    "id": "MA-001",
    "name": "Zwart PLA",
    "note": "1,75 mm · 1 kg",
    "amount": "1 spoel",
    "category": "Machine en materiaal",
    "priority": "Essentieel",
    "url": "https://www.3djake.be/nl-BE/formfutura/bulk-pla-black"
  },
  {
    "id": "MA-002",
    "name": "Breigaren · kleur 1",
    "note": "Kies de dikte voor je breimachine",
    "amount": "1 bol",
    "category": "Machine en materiaal",
    "priority": "Essentieel",
    "url": "https://www.veritas.be/nl_be/hobby/breien-en-haken/breiwol-en-haakgarens"
  },
  {
    "id": "MA-003",
    "name": "Breigaren · kleur 2",
    "note": "Kies de dikte voor je breimachine",
    "amount": "1 bol",
    "category": "Machine en materiaal",
    "priority": "Essentieel",
    "url": "https://www.veritas.be/nl_be/hobby/breien-en-haken/breiwol-en-haakgarens"
  }
];

const models = [
  {
    "id": "PR-001",
    "name": "Bodemplaat",
    "source": "Main Baseplate"
  },
  {
    "id": "PR-002",
    "name": "Blok voor draadspanner",
    "source": "Wire tensionar block"
  },
  {
    "id": "PR-003",
    "name": "Voetplaat voor draadspanner",
    "source": "Wire tensionar base plate"
  },
  {
    "id": "PR-004",
    "name": "Voetplaat voor kleurwisselaar",
    "source": "Color switch baseplate"
  },
  {
    "id": "PR-005",
    "name": "Houder voor kleurwisselaar",
    "source": "Color switch mount"
  },
  {
    "id": "PR-006",
    "name": "Servohouder voor DSS-M15",
    "source": "DSS-M15 servo mount"
  },
  {
    "id": "PR-007",
    "name": "Beugel 1 voor kleurwisselaar",
    "source": "color switch Bracket 1"
  },
  {
    "id": "PR-008",
    "name": "Beugel 2 voor kleurwisselaar",
    "source": "color switch Bracket 2"
  },
  {
    "id": "PR-009",
    "name": "Beugel 3 voor kleurwisselaar",
    "source": "color switch Bracket 3"
  },
  {
    "id": "PR-010",
    "name": "Arm 1 voor kleurwisselaar",
    "source": "color switch arm 1"
  },
  {
    "id": "PR-011",
    "name": "Arm 2 voor kleurwisselaar",
    "source": "color switch arm 2"
  },
  {
    "id": "PR-012",
    "name": "Afstandsbus voor wisselarm",
    "source": "color switch arm spacer"
  },
  {
    "id": "PR-013",
    "name": "Nok voor wisselarm",
    "source": "color switch arm cam"
  },
  {
    "id": "PR-014",
    "name": "Houder voor aandrijving",
    "source": "Drive mount"
  },
  {
    "id": "PR-015",
    "name": "Koppeling voor aandrijfservo",
    "source": "Drive servo connector"
  },
  {
    "id": "PR-016",
    "name": "Servohouder voor Waveshare",
    "source": "Waveshare servo mount"
  }
];
