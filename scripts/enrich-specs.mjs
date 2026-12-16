import { getAllProducts, upsertProduct } from '../db.mjs';

const PRECISE = {
  'Calvin Klein CK One': {
    de: {
      title: 'Calvin Klein CK One Eau de Toilette (100 ml)',
      specs: ['Unisex Eau de Toilette, 100 ml Flakon mit Zerstäuber', 'Kopfnote: Bergamotte, Kardamom, frische Ananas', 'Klassischer minimalistischer Milchglas-Flakon', 'Original-Vollgröße (kein Reise- oder Tester-Flakon)'],
    },
    en: {
      title: 'Calvin Klein CK One Eau de Toilette (100 ml)',
      specs: ['Unisex Eau de Toilette, 100 ml spray bottle', 'Top notes: bergamot, cardamom, fresh pineapple', 'Classic frosted glass bottle design', 'Full retail size (not travel or tester)'],
    },
  },
  'Chanel Coco Noir Eau De': {
    de: {
      title: 'Chanel Coco Noir Eau de Parfum (50 ml)',
      specs: ['Eau de Parfum (höhere Duftöl-Konzentration), 50 ml', 'Dunkler schwarzer Glasflakon mit Gold-Akzenten', 'Duftfamilie: Orientalisch-holzig (Grapefruit, Rose, Patchouli)', 'Original-Retail-Flakon, Zerstäuber'],
    },
    en: {
      title: 'Chanel Coco Noir Eau de Parfum (50 ml)',
      specs: ['Eau de Parfum concentration, 50 ml bottle', 'Opaque black glass bottle with gold trim', 'Notes: grapefruit, rose, jasmine, patchouli', 'Full retail atomizer bottle'],
    },
  },
  "Dior J'adore": {
    de: {
      title: "Dior J'adore Eau de Parfum (50 ml)",
      specs: ['Eau de Parfum, 50 ml Amphoren-Flakon', 'Blumiges Bouquet: Ylang-Ylang, Damaszener-Rose, Jasmin', 'Ikonischer goldener Halsring-Verschluss', 'Original-Verkaufsgröße (50 ml)'],
    },
    en: {
      title: "Dior J'adore Eau de Parfum (50 ml)",
      specs: ['Eau de Parfum, 50 ml amphora glass bottle', 'Floral bouquet: ylang-ylang, Damascus rose, jasmine', 'Signature sculpted gold neck collar', 'Standard 50 ml retail bottle'],
    },
  },
  'Dolce Shine Eau de': {
    de: {
      title: 'Dolce & Gabbana Dolce Shine Eau de Parfum (50 ml)',
      specs: ['Eau de Parfum, 50 ml Flakon mit Blüten-Verschluss', 'Fruchtig-blumig: Mango, Grapefruit, Jasmin & helles Holz', 'Gelb getönter Glasflakon mit schwarzer Schleife', 'Original-Verkaufsgröße (50 ml)'],
    },
    en: {
      title: 'Dolce & Gabbana Dolce Shine Eau de Parfum (50 ml)',
      specs: ['Eau de Parfum, 50 ml bottle with sculpted flower cap', 'Fruity-floral: mango, grapefruit, jasmine, blonde woods', 'Warm yellow-tinted glass with black grosgrain ribbon', 'Standard 50 ml retail bottle'],
    },
  },
  'Gucci Bloom Eau de': {
    de: {
      title: 'Gucci Bloom Eau de Parfum (50 ml)',
      specs: ['Eau de Parfum, 50 ml lackierter Porzellan-Look-Flakon', 'Weiße Blüten: Tuberose, Jasmin-Knospen & Rangunschlinger', 'Puderrosa Flakon mit klassischem Gucci-Etikett', 'Original-Verkaufsgröße (50 ml)'],
    },
    en: {
      title: 'Gucci Bloom Eau de Parfum (50 ml)',
      specs: ['Eau de Parfum, 50 ml lacquered porcelain-style bottle', 'White floral: natural tuberose, jasmine bud, Rangoon creeper', 'Vintage powder-pink finish with framed label', 'Standard 50 ml retail bottle'],
    },
  },
  'Lenovo Yoga 920': {
    de: {
      title: 'Lenovo Yoga 920-13IKB (13,9" 2-in-1, Core i7, 8 GB / 256 GB)',
      specs: ['13,9" Full-HD IPS Touchscreen mit 360°-Uhrenarmband-Scharnier', 'Intel Core i7-8550U (8. Gen.), 8 GB RAM, 256 GB NVMe SSD', 'CNC-Aluminium-Unibody, nur 1,37 kg, 2 × Thunderbolt 3', 'Inkl. Fingerabdrucksensor, ca. 10–12 Std. Akkulaufzeit'],
    },
    en: {
      title: 'Lenovo Yoga 920-13IKB (13.9" 2-in-1, Core i7, 8 GB / 256 GB)',
      specs: ['13.9" Full-HD IPS touchscreen with 360° watchband hinge', 'Intel Core i7-8550U (8th Gen), 8 GB RAM, 256 GB NVMe SSD', 'CNC aluminum unibody, 1.37 kg, dual Thunderbolt 3 ports', 'Built-in fingerprint reader, ~10–12 hr battery life'],
    },
  },
  'Brown Leather Belt Watch': {
    de: {
      title: 'Fashion Timepieces Herren-Quarzuhr (40 mm, Lederarmband)',
      specs: ['40 mm Edelstahlgehäuse, Analog-Zifferblatt mit Datumsanzeige', 'Echtes braunes Lederarmband mit Dornschließe', 'Präzises japanisches Quarzwerk, Mineralglas', 'Spritzwassergeschützt bis 3 ATM'],
    },
    en: {
      title: 'Fashion Timepieces Classic Quartz Watch (40 mm, Brown Leather)',
      specs: ['40 mm stainless steel case with minimalist date dial', 'Genuine brown leather strap with pin buckle', 'Japanese quartz movement, scratch-resistant mineral crystal', '3 ATM splash-resistant'],
    },
  },
  'Amazon Echo Plus': {
    de: {
      title: 'Amazon Echo Plus (2. Generation) Smart Speaker + Zigbee-Hub',
      specs: ['2. Generation mit Stoffbezug & 360°-Dolby-Sound', 'Integrierter Zigbee-Smart-Home-Hub & Temperatursensor', '76-mm-Woofer + 20-mm-Hochtöner, 3,5-mm-Audioausgang', 'Alexa-Sprachsteuerung, WLAN & Bluetooth'],
    },
    en: {
      title: 'Amazon Echo Plus (2nd Gen) Smart Speaker + Zigbee Hub',
      specs: ['2nd Generation fabric design with 360° Dolby audio', 'Built-in Zigbee smart-home hub & temperature sensor', '3.0" neodymium woofer + 0.8" tweeter, 3.5 mm line out', 'Alexa voice assistant, Wi-Fi & Bluetooth'],
    },
  },
  'Apple Airpods': {
    de: {
      title: 'Apple AirPods (2. Generation) mit Lightning-Ladecase',
      specs: ['2. Generation (MV7N2) — offenes In-Ear-Design ohne ANC', 'Apple H1 Chip für schnelles Koppeln & „Hey Siri“', 'Standard-Ladecase mit Lightning-Anschluss (kein MagSafe)', 'Bis zu 5 Std. Wiedergabe (24 Std. mit Case)'],
    },
    en: {
      title: 'Apple AirPods (2nd Generation) with Lightning Charging Case',
      specs: ['2nd Generation (MV7N2) — open-fit earbuds, no ANC', 'Apple H1 chip for instant switching & Hey Siri', 'Wired Lightning charging case (non-MagSafe)', 'Up to 5 hrs listening time (24 hrs with case)'],
    },
  },
  'Apple AirPods Max Silver': {
    de: {
      title: 'Apple AirPods Max Over-Ear (Silber, Lightning, ANC)',
      specs: ['Over-Ear-Kopfhörer aus eloxiertem Aluminium & Edelstahl', 'Aktive Geräuschunterdrückung (ANC) + Transparenzmodus', '40-mm-Treiber, 3D-Audio mit dynamischem Head-Tracking', 'Bis zu 20 Std. Akku, inkl. Smart Case'],
    },
    en: {
      title: 'Apple AirPods Max Over-Ear (Silver, Lightning, ANC)',
      specs: ['Anodized aluminum cups & stainless steel headband', 'Active Noise Cancellation (ANC) + Transparency mode', 'Custom 40 mm drivers, Spatial Audio with head tracking', 'Up to 20 hrs battery life, includes Smart Case'],
    },
  },
  'Apple Airpower Wireless Charger': {
    de: {
      title: 'Apple Qi Multi-Device Ladepad (3-in-1 Matte)',
      specs: ['Flache induktive Ladematte für iPhone, Watch & AirPods', 'Lädt bis zu 3 Qi-kompatible Geräte gleichzeitig', 'Rutschfeste matte Silikon-Oberfläche, USB-C Eingang', 'Kompaktes Schreibtisch-Design, LED-Statusanzeige'],
    },
    en: {
      title: 'Apple Multi-Device Wireless Charging Mat (3-in-1 Qi)',
      specs: ['Slim inductive mat for iPhone, Watch & AirPods', 'Charges up to 3 Qi-compatible devices simultaneously', 'Matte non-slip silicone surface, USB-C input', 'Low-profile desk footprint with charge indicator'],
    },
  },
  'Apple HomePod Mini Cosmic Grey': {
    de: {
      title: 'Apple HomePod mini (Space Grau, 1. Generation)',
      specs: ['Kompakter 360°-Smart-Speaker (84 mm hoch, 345 g)', 'Apple S5 Chip, integrierter Thread- & Matter-Hub', 'Temperatur- und Luftfeuchtigkeitssensor eingebaut', 'Siri, AirPlay 2 & Stereo-Paar-Unterstützung'],
    },
    en: {
      title: 'Apple HomePod mini (Space Gray, 1st Generation)',
      specs: ['Compact 360° smart speaker (84 mm tall, 345 g)', 'Apple S5 chip with built-in Thread & Matter hub', 'Built-in temperature and humidity sensors', 'Siri, AirPlay 2 & stereo pairing support'],
    },
  },
  'Apple iPhone Charger': {
    de: {
      title: 'Apple 20 W USB-C Power Adapter (Original-Netzteil)',
      specs: ['Original Apple USB-C Schnelllade-Netzteil (20 Watt)', 'Unterstützt USB Power Delivery (0–50 % in ~30 Min.)', 'Kompakter Eurostecker, ohne Ladekabel im Lieferumfang', 'Kompatibel mit iPhone, iPad & AirPods'],
    },
    en: {
      title: 'Apple 20 W USB-C Power Adapter (Official Wall Charger)',
      specs: ['Official Apple 20 W USB-C fast-charging adapter', 'USB Power Delivery (0–50% iPhone charge in ~30 min)', 'Compact wall plug, charging cable sold separately', 'Compatible with iPhone, iPad & AirPods'],
    },
  },
  'Apple MagSafe Battery Pack': {
    de: {
      title: 'Apple MagSafe Batterie (Original, 1.460 mAh / 11,13 Wh)',
      specs: ['Original Apple magnetische Powerbank für iPhone 12–15', 'Bis zu 7,5 W kabellos unterwegs (15 W am Kabel)', 'Nahtlose Akku-Anzeige direkt im iOS-Widget', 'Lightning-Anschluss, kompaktes mattes Weiß'],
    },
    en: {
      title: 'Apple MagSafe Battery Pack (Official, 11.13 Wh)',
      specs: ['Official Apple magnetic snap-on battery for iPhone 12–15', 'Up to 7.5 W wireless on the go (15 W plugged in)', 'Native battery widget integration in iOS', 'Lightning port, compact matte white shell'],
    },
  },
  'Apple Watch Series 4 Gold': {
    de: {
      title: 'Apple Watch Series 4 (44 mm GPS, Gold Aluminium)',
      specs: ['44 mm Retina LTPO OLED Display, S4 64-Bit Chip', 'EKG-App, optischer Herzsensor & Sturzerkennung', 'Wasserdicht bis 50 m (Schwimmen geeignet)', 'GPS-Modell (ohne Mobilfunk), inkl. Sportarmband'],
    },
    en: {
      title: 'Apple Watch Series 4 (44 mm GPS, Gold Aluminum)',
      specs: ['44 mm Retina LTPO OLED display, S4 64-bit chip', 'ECG app, optical heart sensor & fall detection', 'Swimproof water resistance to 50 meters', 'GPS model (non-cellular), includes Sport Band'],
    },
  },
  'Beats Flex Wireless Earphones': {
    de: {
      title: 'Beats Flex Nackenband-Kopfhörer (Apple W1 Chip, USB-C)',
      specs: ['Magnetische Ohrhörer mit automatischer Wiedergabe/Pause', 'Apple W1 Chip, kompatibel mit iOS & Android', 'Bis zu 12 Stunden Akkulaufzeit, Fast Fuel per USB-C', 'Kein ANC, federleichtes Flex-Form-Kabel'],
    },
    en: {
      title: 'Beats Flex Neckband Earphones (Apple W1 Chip, USB-C)',
      specs: ['Magnetic earbuds with auto-play and auto-pause', 'Apple W1 chip, works with iOS & Android', 'Up to 12 hrs battery life, USB-C Fast Fuel charging', 'No ANC, lightweight Flex-Form neck cable'],
    },
  },
  'iPhone 12 Silicone Case with MagSafe Plum': {
    de: {
      title: 'Apple iPhone 12 / 12 Pro Silikon Case mit MagSafe (Pflaume)',
      specs: ['Original Apple Silikonhülle mit weichem Mikrofaserfutter', 'Integrierte MagSafe-Magnete für Ladegeräte & Wallets', 'Passgenau für iPhone 12 & iPhone 12 Pro (6,1 Zoll)', 'Griffige Soft-Touch-Oberfläche in Pflaume'],
    },
    en: {
      title: 'Apple iPhone 12 / 12 Pro Silicone Case with MagSafe (Plum)',
      specs: ['Official Apple silicone case with microfiber lining', 'Built-in MagSafe magnets for chargers & wallets', 'Fits iPhone 12 & iPhone 12 Pro (6.1-inch)', 'Silky soft-touch exterior in Plum'],
    },
  },
  'Monopod': {
    de: {
      title: 'TechGear Alu-Einbeinstativ / Monopod (165 cm, 1/4"-Gewinde)',
      specs: ['4-teiliges Teleskop-Einbeinstativ aus Aluminium (50–165 cm)', 'Tragkraft bis 3 kg für DSLR, Systemkamera oder Smartphone', 'Schaumstoffgriff, Handschlaufe & Gummifuß mit Spike', 'Packmaß 50 cm, Gewicht 390 g'],
    },
    en: {
      title: 'TechGear Aluminum Camera Monopod (165 cm, 1/4" Mount)',
      specs: ['4-section telescopic aluminum leg (50–165 cm height)', '3 kg load capacity for DSLR, mirrorless or phone', 'Foam grip, wrist strap & rubber foot with spike', '50 cm folded length, 390 g weight'],
    },
  },
  'TV Studio Camera Pedestal': {
    de: {
      title: 'ProVision Studio-Kamerastativ auf Rollen (Fluid-Kopf, 15 kg)',
      specs: ['Schweres Broadcast-Rollstativ mit feststellbaren Studio-Rollen', 'Gedämpfter 360°-Fluid-Neigekopf für ruckelfreie Schwenks', 'Traglast bis 15 kg, Arbeitshöhe 95 bis 190 cm', 'Stabile Aluminium-Doppelrohr-Konstruktion'],
    },
    en: {
      title: 'ProVision Broadcast Camera Pedestal Dolly (Fluid Head, 15 kg)',
      specs: ['Heavy-duty wheeled studio dolly with locking casters', 'Damped 360° fluid pan-and-tilt head for smooth motion', '15 kg payload capacity, 95–190 cm working height', 'Twin-tube aluminum broadcast frame'],
    },
  },
};

let updated = 0;
for (const p of getAllProducts()) {
  const match = PRECISE[p.en.title];
  if (!match) continue;
  upsertProduct({ ...p, de: match.de, en: match.en });
  updated++;
}
console.log(`Enriched ${updated} products with exact generation/model/size specs.`);
