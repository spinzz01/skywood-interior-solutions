/**
 * Skywood Interior Solutions — Verified Public Metadata & Storefront Catalog
 *
 * Business details gathered from public Indian trade & local directories:
 * Justdial, TradeIndia, IndiaMART, Sulekha, Yellopages, and Magicpin.
 * Live Google Business Profile verification was unavailable during initial build.
 * Please confirm exact live inventory prices, GST rates, phone, and showroom
 * address (I-22 vs. H-12, Sector 9, Noida) before enabling live payments.
 */

const BUSINESS = {
  name: 'Skywood Interior Solutions',
  associateBrand: 'Welkin Industries',
  shortName: 'Skywood',
  tagline: 'Modular Kitchen Furniture & Precision Hardware',
  established: '2013',
  addressPrimary: 'I-22, Sector 9, Near Harola Market, Noida, Uttar Pradesh 201301',
  addressNote: 'Some trade directories also reference Plot No. H-12, Sector 9 — please confirm primary pickup gate before dispatching couriers.',
  phoneDisplay: '+91 88005 60052',
  phoneRaw: '+918800560052',
  phoneAltDisplay: '+91 98734 12555',
  phoneAltRaw: '+919873412555',
  email: 'anmollgupta@gmail.com',
  whatsappNumber: '918800560052',
  gstLabel: 'GST-Registered · Uttar Pradesh (09)',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Skywood+Interior+Solutions+Sector+9+Noida',
  hours: [
    { day: 'Monday – Saturday', time: '9:30 AM – 6:30 PM' },
    { day: 'Sunday', time: 'Call to confirm' }
  ],
  ratings: [
    {
      platform: 'Justdial',
      score: '4.4',
      outOf: '5',
      detail: '75+ customer ratings across Sector 9, Noida'
    },
    {
      platform: 'Magicpin',
      score: '4.2',
      outOf: '5',
      detail: 'Local retail & hardware buyer ratings'
    }
  ],
  brandsFeatured: 'Welkin Industries',
  brandsCompatible: ['Welkin Industries', 'Blum', 'Hettich', 'Häfele', 'Ebco', 'Architectural SS 304']
};

const CATEGORIES = [
  { id: 'all', name: 'All Products', image: 'assets/hero-kitchen.jpg' },
  { id: 'kitchen-furniture', name: 'Kitchen Furniture', image: 'assets/hero-kitchen.jpg' },
  { id: 'corner-units', name: 'Corner Units', image: 'assets/cat-magic-corner.jpg' },
  { id: 'pantry-tall', name: 'Pantry & Tall', image: 'assets/cat-pantry.jpg' },
  { id: 'drawers-baskets', name: 'Drawers & Baskets', image: 'assets/cat-drawers-cutlery.jpg' },
  { id: 'shutters-lighting', name: 'Shutters & Surfaces', image: 'assets/cat-rolling-shutter.jpg' },
  { id: 'hardware-locks', name: 'Hardware & Locks', image: 'assets/cat-hardware-locks.jpg' },
  { id: 'wardrobe', name: 'Wardrobe Systems', image: 'assets/cat-wardrobe.jpg' }
];

const MATERIAL_FILTERS = ['Welkin', 'Blum', 'SS 304', 'Wooden', 'Aluminium', 'Soft-Close', 'LED'];

/**
 * Products mapped directly from Skywood Interior Solutions' public product
 * listings (IndiaMART, TradeIndia, Justdial, Yellopages).
 * Prices flagged `priceSource: 'directory'` are anchored to listed trade-directory
 * ranges; `priceSource: 'estimate'` are placeholder retail estimates to confirm.
 */
const PRODUCTS = [
  {
    id: 'welkin-modular-cabinet-set',
    sku: 'SKY-KFN-01',
    name: 'Welkin Modular Kitchen Cabinet Suite',
    category: 'kitchen-furniture',
    categoryLabel: 'Kitchen Furniture',
    price: 42000,
    priceSource: 'estimate',
    badge: 'Welkin Furniture',
    badgeTone: 'accent',
    brand: 'Welkin',
    materials: ['Welkin', 'Wooden', 'Soft-Close'],
    image: 'assets/hero-kitchen.jpg',
    summary: 'Complete base and wall modular kitchen cabinetry supplied through Welkin Industries, paired with soft-close hinges, concealed channels, and custom finishes.',
    variants: [
      { label: '6 ft Straight Starter Run', delta: 0 },
      { label: '8 ft L-Shape Module', delta: 24000 },
      { label: 'Custom Site Measurement', delta: 0 }
    ],
    finishes: ['Walnut & Matte Alabaster', 'High-Gloss Acrylic', 'PU / Veneer'],
    specs: {
      'Associate Line': 'Welkin Industries · Sector 9, Noida',
      'Core Material': 'BWP Ply / HDHMR options',
      'Hardware Fit': 'Blum / Welkin soft-close compatible',
      'Service': 'Design, fabrication & fitting'
    }
  },
  {
    id: 'welkin-satin-tall-basket-unit',
    sku: 'SKY-KFN-02',
    name: 'Welkin Satin Tall Unit with Baskets',
    category: 'kitchen-furniture',
    categoryLabel: 'Kitchen Furniture',
    price: 16800,
    priceSource: 'estimate',
    badge: 'Welkin Furniture',
    badgeTone: 'accent',
    brand: 'Welkin',
    materials: ['Welkin', 'SS 304', 'Soft-Close'],
    image: 'assets/cat-pantry.jpg',
    summary: 'Signature Welkin Industries full-height tall storage cabinet unit equipped with satin-finish tiered baskets for organized dry-food storage.',
    variants: [
      { label: '450 mm · 5-Tier Satin', delta: 0 },
      { label: '600 mm · 6-Tier Glass', delta: 5400 }
    ],
    finishes: ['Satin Grey & Walnut Frame', 'SS 304 + Clear Glass'],
    specs: {
      'Associate Line': 'Welkin Industries (IndiaMART listed)',
      'Cabinet Width': '450 mm / 600 mm',
      'Basket Action': 'Full-extension soft-close',
      'Ideal For': 'Modular kitchen tall towers'
    }
  },
  {
    id: 'blum-hinge-runner-pack',
    sku: 'SKY-BLM-01',
    name: 'Blum Soft-Close Hinge & Tandem Runner Set',
    category: 'hardware-locks',
    categoryLabel: 'Hardware & Locks',
    price: 5400,
    priceSource: 'estimate',
    badge: 'Blum Partner',
    badgeTone: 'sage',
    brand: 'Blum',
    materials: ['Blum', 'Welkin', 'Soft-Close'],
    image: 'assets/cat-hardware-locks.jpg',
    summary: 'Precision Austrian-engineered soft-close cabinet hinges and concealed drawer runners available via Welkin Industries (official Blum directory listing, I-22 Sector 9).',
    variants: [
      { label: '2 Hinges + 1 Runner Pair (450 mm)', delta: 0 },
      { label: '4 Hinges + 2 Runner Pairs (500 mm)', delta: 5200 },
      { label: 'Full Kitchen Hardware Quote', delta: 0 }
    ],
    finishes: ['Nickel-Plated Steel', 'Onyx Black'],
    specs: {
      'Directory Listing': 'Blum Partner · Welkin Industries',
      'Motion': 'Integrated soft-close damping',
      'Cabinet Fit': 'Kitchen & wardrobe shutters',
      'Availability': 'Confirm live stock & warranty'
    }
  },
  {
    id: 'magic-corner-double',
    sku: 'SKY-CRN-01',
    name: 'Double Pull-Out Magic Corner Unit',
    category: 'corner-units',
    categoryLabel: 'Corner Units',
    price: 16500,
    priceSource: 'estimate',
    badge: 'Bestseller',
    badgeTone: 'accent',
    brand: 'Welkin',
    materials: ['Welkin', 'SS 304', 'Soft-Close'],
    image: 'assets/cat-magic-corner.jpg',
    summary: 'Full-access blind corner system with dual front-and-rear trays that glide out smoothly for L-shaped and U-shaped kitchens.',
    variants: [
      { label: '900 mm Cabinet (Universal)', delta: 0 },
      { label: '1000 mm Cabinet (Wide)', delta: 2200 },
      { label: 'Solid Anti-Slip Base', delta: 3000 }
    ],
    finishes: ['Brushed SS 304', 'Anthracite Grey'],
    specs: {
      'Mechanism': 'Soft-close hydraulic double pull-out',
      'Handing': 'Universal (Left or Right door)',
      'Load Rating': 'Up to 25 kg per frame',
      'Cabinet Fit': 'Min. 450 mm door opening'
    }
  },
  {
    id: 'wooden-carousel-270',
    sku: 'SKY-CRN-02',
    name: 'Wooden 270° / 3/4 Carousel Unit',
    category: 'corner-units',
    categoryLabel: 'Corner Units',
    price: 8000,
    priceSource: 'directory',
    badge: 'Directory Rate',
    badgeTone: 'sage',
    materials: ['Wooden', 'SS 304'],
    image: 'assets/cat-carousel.jpg',
    summary: 'Smooth rotating three-quarter wooden trays ringed with brushed stainless steel gallery rails to keep corner cookware within reach.',
    variants: [
      { label: '600 mm Dia · 270°', delta: 0 },
      { label: '750 mm Dia · 270°', delta: 1400 },
      { label: '800 mm Dia · 360° Full', delta: 2100 }
    ],
    finishes: ['Natural Oak & SS', 'Walnut & Chrome'],
    specs: {
      'Tray Base': 'Moisture-resistant laminated wood',
      'Railing': 'SS 304 gallery rail',
      'Rotation': 'Independent 270° / 360° swivel',
      'Tiers': '2 adjustable height shelves'
    }
  },
  {
    id: 'ss-corner-shelf',
    sku: 'SKY-CRN-03',
    name: 'Stainless Steel Corner Shelf (2-Tier)',
    category: 'corner-units',
    categoryLabel: 'Corner Units',
    price: 7500,
    priceSource: 'directory',
    badge: 'Directory Rate',
    badgeTone: 'sage',
    materials: ['SS 304'],
    image: 'assets/cat-ss-corner.jpg',
    summary: 'Rust-resistant two-tier stainless steel corner shelf engineered for daily stoneware, pressure cookers, and heavy kitchenware.',
    variants: [
      { label: '700 mm Standard', delta: 0 },
      { label: '800 mm Heavy-Duty', delta: 1200 }
    ],
    finishes: ['Satin SS 304', 'Polished Chrome'],
    specs: {
      'Grade': 'SS 304 corrosion-resistant wire',
      'Mount': 'Center pole bracket assembly',
      'Tiers': '2 deep perimeter trays',
      'Application': 'Base corner cabinet'
    }
  },
  {
    id: 'tall-pantry-unit',
    sku: 'SKY-PNT-01',
    name: 'Tall Kitchen Pantry Pull-Out Unit',
    category: 'pantry-tall',
    categoryLabel: 'Pantry & Tall',
    price: 14000,
    priceSource: 'directory',
    badge: 'Directory Rate',
    badgeTone: 'sage',
    brand: 'Welkin',
    materials: ['Welkin', 'SS 304', 'Soft-Close'],
    image: 'assets/cat-pantry.jpg',
    summary: 'Six-tier full-height Welkin grocery larder unit designed for 450 mm and 600 mm tall cabinets with smooth full-extension soft-close runners.',
    variants: [
      { label: '450 mm · 6-Tier Wire', delta: 0 },
      { label: '450 mm · Glass Side Rail', delta: 4800 },
      { label: '600 mm · Glass Side Rail', delta: 7200 }
    ],
    finishes: ['SS 304 + Clear Glass', 'Anthracite Matte'],
    specs: {
      'Cabinet Width': '450 mm / 600 mm',
      'Height Range': '1800 – 2150 mm adjustable',
      'Runners': 'Heavy-duty soft-close tandem',
      'Basket Tiers': '6 height-adjustable baskets'
    }
  },
  {
    id: 'satin-mini-tall',
    sku: 'SKY-PNT-02',
    name: 'Satin Mini Tall Unit (Mid-Height Larder)',
    category: 'pantry-tall',
    categoryLabel: 'Pantry & Tall',
    price: 10800,
    priceSource: 'estimate',
    badge: 'Space Saver',
    badgeTone: 'dark',
    materials: ['SS 304', 'Soft-Close'],
    image: 'assets/cat-pantry.jpg',
    summary: 'Compact satin-finish pull-out larder tailored for mid-height utility towers, breakfast nooks, and narrow apartment kitchens.',
    variants: [
      { label: '300 mm · 4-Tier', delta: 0 },
      { label: '450 mm · 4-Tier', delta: 2400 }
    ],
    finishes: ['Satin Steel', 'Champagne Grey'],
    specs: {
      'Cabinet Width': '300 mm / 450 mm',
      'Height Range': '1200 – 1500 mm',
      'Runners': 'Soft-close bottom mount',
      'Ideal For': 'Dry groceries, oils & jars'
    }
  },
  {
    id: 'tandem-drawer-system',
    sku: 'SKY-DRW-01',
    name: 'Soft-Close Kitchen Drawer System',
    category: 'drawers-baskets',
    categoryLabel: 'Drawers & Baskets',
    price: 4000,
    priceSource: 'directory',
    badge: 'Directory Rate',
    badgeTone: 'sage',
    brand: 'Welkin',
    materials: ['Welkin', 'SS 304', 'Soft-Close'],
    image: 'assets/cat-drawers-cutlery.jpg',
    summary: 'Precision slim-wall double-skin drawer kit with quiet hydraulic damping for smooth, rattle-free everyday opening and closing.',
    variants: [
      { label: '450 mm Depth · Standard', delta: 0 },
      { label: '500 mm Depth · High Gallery', delta: 850 },
      { label: '550 mm Depth · Pot Drawer', delta: 1450 }
    ],
    finishes: ['Matte Grey', 'Brushed Stainless'],
    specs: {
      'Slide Type': 'Concealed soft-close runner',
      'Load Capacity': '35 – 40 kg',
      'Cycle Tested': '50,000+ smooth cycles',
      'Setup': 'Front clip-on adjustment'
    }
  },
  {
    id: 'cutlery-basket-ss',
    sku: 'SKY-DRW-02',
    name: 'SS Cutlery Basket & Organizer Tray',
    category: 'drawers-baskets',
    categoryLabel: 'Drawers & Baskets',
    price: 2450,
    priceSource: 'estimate',
    badge: 'Essential',
    badgeTone: 'dark',
    brand: 'Welkin',
    materials: ['Welkin', 'SS 304'],
    image: 'assets/cat-drawers-cutlery.jpg',
    summary: 'Multi-compartment stainless steel cutlery basket engineered to keep spoons, forks, knives, and ladles neatly separated.',
    variants: [
      { label: '450 mm (17" × 20")', delta: 0 },
      { label: '600 mm (21" × 20")', delta: 550 },
      { label: '750 mm (27" × 20")', delta: 950 }
    ],
    finishes: ['SS 304 + Walnut Divider', 'PVC Grey Insert'],
    specs: {
      'Material': 'Food-safe SS 304 frame',
      'Compartments': '6–8 modular slots',
      'Maintenance': 'Removable wash-friendly tray',
      'Compatibility': 'Standard & tandem drawers'
    }
  },
  {
    id: 'cup-saucer-basket',
    sku: 'SKY-DRW-03',
    name: 'Cup & Saucer Pull-Out Basket',
    category: 'drawers-baskets',
    categoryLabel: 'Drawers & Baskets',
    price: 2200,
    priceSource: 'estimate',
    badge: 'Popular',
    badgeTone: 'dark',
    materials: ['SS 304'],
    image: 'assets/cat-ss-corner.jpg',
    summary: 'Dedicated slotted dish and cup-and-saucer pull-out rack providing cushioned airflow drying and clean vertical stacking.',
    variants: [
      { label: '450 mm Cabinet', delta: 0 },
      { label: '600 mm Cabinet', delta: 450 }
    ],
    finishes: ['Electro-Polished SS 304'],
    specs: {
      'Height': '4" (100 mm) low profile',
      'Capacity': '12 cups + 12 saucers',
      'Mount': 'Side telescopic / tandem clips',
      'Finish': 'Mirror SS 304 wire'
    }
  },
  {
    id: 'wooden-spice-rack',
    sku: 'SKY-DRW-04',
    name: 'Wooden Spice & Bottle Pull-Out Rack',
    category: 'drawers-baskets',
    categoryLabel: 'Drawers & Baskets',
    price: 3850,
    priceSource: 'estimate',
    badge: 'Designer Pick',
    badgeTone: 'accent',
    materials: ['Wooden', 'SS 304', 'Soft-Close'],
    image: 'assets/cat-spice-rack.jpg',
    summary: 'Narrow two-tier oak-base pull-out organizer designed for cooking oils, tall condiments, and daily spice jars beside the hob.',
    variants: [
      { label: '150 mm Slim Cabinet', delta: 0 },
      { label: '200 mm Standard', delta: 600 },
      { label: '300 mm Wide', delta: 1350 }
    ],
    finishes: ['Natural Oak & SS', 'Smoked Walnut'],
    specs: {
      'Base': 'Sealed hardwood moisture tray',
      'Side Rails': 'Tubular SS 304 retainers',
      'Runner': 'Full-extension soft-close',
      'Placement': 'Hob / prep base cabinet'
    }
  },
  {
    id: 'aluminium-rolling-shutter',
    sku: 'SKY-SHL-01',
    name: 'Aluminium Rolling Shutter Unit',
    category: 'shutters-lighting',
    categoryLabel: 'Shutters & Surfaces',
    price: 11200,
    priceSource: 'estimate',
    badge: 'Appliance Garage',
    badgeTone: 'dark',
    materials: ['Aluminium', 'Soft-Close'],
    image: 'assets/cat-rolling-shutter.jpg',
    summary: 'Counterbalanced anodized aluminium tambour shutter that conceals blenders, microwaves, and coffee setups with effortless vertical glide.',
    variants: [
      { label: '600 × 1200 mm', delta: 0 },
      { label: '600 × 1500 mm', delta: 1900 },
      { label: '900 × 1500 mm', delta: 4400 }
    ],
    finishes: ['Brushed Aluminium', 'Matte Black Anodized'],
    specs: {
      'Slats': 'Extruded anodized aluminium',
      'Balance': 'Spring-tensioned smooth stop',
      'Guide Track': 'Low-noise polymer channel',
      'Use Case': 'Countertop appliance unit'
    }
  },
  {
    id: 'ss-countertop-splash',
    sku: 'SKY-SHL-02',
    name: 'Welding-Free SS Countertop & Splash Board',
    category: 'shutters-lighting',
    categoryLabel: 'Shutters & Surfaces',
    price: 18500,
    priceSource: 'estimate',
    badge: 'Made to Order',
    badgeTone: 'accent',
    materials: ['SS 304'],
    image: 'assets/cat-ss-countertop.jpg',
    summary: 'Hygienic seamless brushed stainless steel worktop and matching backsplash panel fabricated without exposed welds for residential & studio kitchens.',
    variants: [
      { label: '4 ft × 2 ft Prep Module', delta: 0 },
      { label: '6 ft × 2 ft Standard Run', delta: 8500 },
      { label: 'Custom Site Measurement', delta: 0 }
    ],
    finishes: ['Hairline Brushed SS 304', 'Satin Anti-Fingerprint'],
    specs: {
      'Surface': '1.2 mm SS 304 hygienic sheet',
      'Joints': 'Welding-free folded corners',
      'Splash Guard': 'Integrated rear riser option',
      'Care': 'Heat, stain & damp resistant'
    }
  },
  {
    id: 'recessed-quadrate-led',
    sku: 'SKY-SHL-03',
    name: 'Quadrate Board & Flushed LED Cabinet Lights',
    category: 'shutters-lighting',
    categoryLabel: 'Shutters & Surfaces',
    price: 1850,
    priceSource: 'estimate',
    badge: 'Warm 3000K',
    badgeTone: 'dark',
    materials: ['LED', 'Aluminium'],
    image: 'assets/cat-led-lights.jpg',
    summary: 'Ultra-slim recessed under-cabinet and board lighting delivering glare-free task illumination across counters, glass cabinets, and wardrobes.',
    variants: [
      { label: 'Pack of 2 · Warm 3000K', delta: 0 },
      { label: 'Pack of 4 · Warm 3000K', delta: 1550 },
      { label: 'Pack of 4 · Neutral 4000K', delta: 1550 }
    ],
    finishes: ['Anodized Silver', 'Matte Black Housing'],
    specs: {
      'Housing': 'Heat-dissipating aluminium',
      'Profile': 'Flush recessed / surface kit',
      'Driver': '12V DC constant driver included',
      'Optional': 'Sensor switch available'
    }
  },
  {
    id: 'smart-door-lock-kit',
    sku: 'SKY-HRD-01',
    name: 'Electronic Smart Door Lock & Hardware Kit',
    category: 'hardware-locks',
    categoryLabel: 'Hardware & Locks',
    price: 9600,
    priceSource: 'estimate',
    badge: 'Security',
    badgeTone: 'dark',
    materials: ['Aluminium'],
    image: 'assets/cat-hardware-locks.jpg',
    summary: 'Keyless digital entry lock featuring backlit PIN keypad, RFID card access, and mechanical backup key, ideal for main doors and studio entries.',
    variants: [
      { label: 'PIN + RFID + Key', delta: 0 },
      { label: 'Fingerprint + PIN + App', delta: 3800 }
    ],
    finishes: ['Matte Charcoal', 'Brushed Bronze'],
    specs: {
      'Door Thickness': '35 – 55 mm wooden doors',
      'Power': '4× AA + emergency USB-C',
      'Body': 'Die-cast zinc alloy housing',
      'Pair With': 'Matching bronze pull handles'
    }
  },
  {
    id: 'hydraulic-gas-pump',
    sku: 'SKY-HRD-02',
    name: 'Hydraulic Gas Pump Lift-Up Stay (Pair)',
    category: 'hardware-locks',
    categoryLabel: 'Hardware & Locks',
    price: 950,
    priceSource: 'estimate',
    badge: 'Trade Pack',
    badgeTone: 'dark',
    brand: 'Welkin',
    materials: ['Welkin', 'Soft-Close', 'Aluminium'],
    image: 'assets/cat-hardware-locks.jpg',
    summary: 'Smooth pneumatic lift support struts engineered for overhead flap cabinets, keeping shutters poised effortlessly with gentle closing action.',
    variants: [
      { label: '100N · Pair (Standard Door)', delta: 0 },
      { label: '120N · Pair (Glass/Heavy Door)', delta: 220 },
      { label: 'Box of 5 Pairs (Contractor)', delta: 3300 }
    ],
    finishes: ['Satin Nickel', 'Charcoal Grey'],
    specs: {
      'Opening Angle': 'Up to 90° – 105°',
      'Rod': 'Precision hydraulic piston',
      'Mount': 'Wood & aluminium frame brackets',
      'Use Case': 'Overhead kitchen flap doors'
    }
  },
  {
    id: 'welkin-hinges-channels-kit',
    sku: 'SKY-WLK-01',
    name: 'Welkin Auto-Clip Soft-Close Hinges & Channel Kit',
    category: 'hardware-locks',
    categoryLabel: 'Hardware & Locks',
    price: 2800,
    priceSource: 'estimate',
    badge: 'Welkin Line',
    badgeTone: 'accent',
    brand: 'Welkin',
    materials: ['Welkin', 'Soft-Close', 'SS 304'],
    image: 'assets/cat-hardware-locks.jpg',
    summary: 'Complete Welkin cabinet hardware pack pairing 3D auto-clip soft-close hinges with telescopic drawer slides for modern modular kitchens and wardrobes.',
    variants: [
      { label: '4 Hinges + 1 Telescopic Pair', delta: 0 },
      { label: '8 Hinges + 3 Telescopic Pairs', delta: 3400 },
      { label: 'Contractor Box (20 Hinges)', delta: 5100 }
    ],
    finishes: ['Satin Nickel', 'Matte Anthracite'],
    specs: {
      'Brand': 'Welkin (Direct Associate Line)',
      'Hinge Type': '3D Auto-Clip Hydraulic Soft-Close',
      'Slide Type': 'Ball-bearing telescopic channel',
      'Application': 'Kitchen & wardrobe shutters'
    }
  },
  {
    id: 'wardrobe-pullout-system',
    sku: 'SKY-WRD-01',
    name: 'Wardrobe Pull-Out Trouser & Organizer Kit',
    category: 'wardrobe',
    categoryLabel: 'Wardrobe Systems',
    price: 6900,
    priceSource: 'estimate',
    badge: 'New Arrival',
    badgeTone: 'accent',
    materials: ['Wooden', 'Aluminium', 'Soft-Close'],
    image: 'assets/cat-wardrobe.jpg',
    summary: 'Modular bedroom wardrobe organizer combining a soft-close trouser rack with velvet-lined compartmental tray for watches, ties, and accessories.',
    variants: [
      { label: '600 mm Internal Width', delta: 0 },
      { label: '800 mm Internal Width', delta: 1650 },
      { label: '900 mm Internal Width', delta: 2450 }
    ],
    finishes: ['Dark Aluminium & Oak', 'Champagne Gold'],
    specs: {
      'Frame': 'Powder-coated extruded aluminium',
      'Lining': 'Scratch-safe microfiber / felt',
      'Runners': 'Full-extension soft-close',
      'Ideal For': 'Sliding & hinged wardrobes'
    }
  }
];

const KITCHEN_ESTIMATOR = {
  layouts: [
    { id: 'straight', name: 'Straight', sub: '1 wall run', factor: 1.0, defaultSqft: 65 },
    { id: 'l-shape', name: 'L-Shape', sub: '2 walls', factor: 1.04, defaultSqft: 95 },
    { id: 'parallel', name: 'Parallel', sub: 'Galley', factor: 1.06, defaultSqft: 110 },
    { id: 'u-shape', name: 'U-Shape', sub: '3 walls', factor: 1.1, defaultSqft: 140 },
    { id: 'island', name: 'Island', sub: 'Open plan', factor: 1.18, defaultSqft: 180 }
  ],
  finishes: [
    { id: 'laminate', name: 'Laminate', sub: '₹1,200/sq ft*', rate: 1200 },
    { id: 'acrylic', name: 'High-Gloss Acrylic', sub: '₹1,750/sq ft*', rate: 1750 },
    { id: 'pu-veneer', name: 'PU / Veneer', sub: '₹2,350/sq ft*', rate: 2350 }
  ],
  hardwarePacks: [
    { id: 'standard', name: 'Essential SS', sub: '+₹18,000', addOn: 18000 },
    { id: 'softclose', name: 'Soft-Close Pro', sub: '+₹38,000', addOn: 38000 },
    { id: 'complete', name: 'Corner + Pantry Pack', sub: '+₹68,000', addOn: 68000 }
  ]
};

const FULFILLMENT_OPTIONS = [
  { id: 'pickup', label: 'Showroom Pickup — Free (Sector 9, Noida)', fee: 0 },
  { id: 'ncr', label: 'Delhi-NCR Local Delivery (est.)', fee: 450 },
  { id: 'pan-india', label: 'Pan-India Freight Dispatch (est. quote)', fee: 1200 }
];

window.SKYWOOD_DATA = {
  BUSINESS,
  CATEGORIES,
  FULFILLMENT_OPTIONS,
  KITCHEN_ESTIMATOR,
  MATERIAL_FILTERS,
  PRODUCTS
};
