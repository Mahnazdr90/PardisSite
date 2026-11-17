import type { Category, OptionGroup, Product, View } from './types';

/**
 * Sample catalogue. Every piece is rendered live by the studio, so a product
 * names a model and the options that reshape or recolour it; there are no
 * image files to keep in step.
 */

const view = (id: string, label: string, yaw: number, pitch: number, zoom = 1, panY = 0): View => ({
  id,
  label,
  yaw,
  pitch,
  zoom,
  panY,
});

const RING_VIEWS = [
  view('three-quarter', 'Three-quarter', -34, 16),
  view('front', 'Front', 0, 8),
  view('side', 'Side', -78, 6),
  view('above', 'From above', -22, 58, 1.2, -0.12),
];

const BAND_VIEWS = [
  view('three-quarter', 'Three-quarter', -38, 18),
  view('front', 'Front', 0, 6),
  view('flat', 'Lying flat', -30, 68, 1.05),
];

const PENDANT_VIEWS = [
  view('front', 'Front', 0, 4),
  view('turned', 'Turned', -40, 6),
  view('close', 'Close up', -16, 8, 2, 0.62),
];

const HOOP_VIEWS = [
  view('pair', 'The pair', -8, 10),
  view('turned', 'Turned', -52, 12),
  view('above', 'From above', -14, 52, 1.05),
];

const DROP_VIEWS = [
  view('pair', 'The pair', -6, 6),
  view('turned', 'Turned', -48, 8),
  view('close', 'Close up', -20, 6, 1.7, 0.4),
];

const STUD_VIEWS = [
  view('pair', 'The pair', -6, 8),
  view('profile', 'Profile', 62, 6, 0.9),
  view('above', 'From above', -10, 46),
];

const BANGLE_VIEWS = [
  view('three-quarter', 'Three-quarter', -22, 32),
  view('low', 'Low angle', 34, 12),
  view('above', 'From above', 0, 84, 1.05),
];

const metals = (platinum: number): OptionGroup => ({
  id: 'metal',
  label: 'Metal',
  values: [
    { id: 'yellow', label: 'Yellow gold', priceDelta: 0, detail: '18k, recycled' },
    { id: 'rose', label: 'Rose gold', priceDelta: 0, detail: '18k, recycled' },
    { id: 'platinum', label: 'Platinum', priceDelta: platinum, detail: '950 fineness' },
  ],
});

const RING_SIZES: OptionGroup = {
  id: 'size',
  label: 'Ring size',
  values: [
    ['5', '49.3'],
    ['6', '51.9'],
    ['7', '54.4'],
    ['8', '57.0'],
    ['9', '59.5'],
  ].map(([size, circumference]) => ({
    id: `us${size}`,
    label: size,
    priceDelta: 0,
    detail: `US ${size}, ${circumference} mm around`,
  })),
};

const CHAIN_LENGTHS: OptionGroup = {
  id: 'length',
  label: 'Chain length',
  values: [
    { id: '40', label: '40 cm', priceDelta: 0, detail: 'Sits at the collarbone' },
    { id: '45', label: '45 cm', priceDelta: 40, detail: 'Sits just below the collarbone' },
    { id: '50', label: '50 cm', priceDelta: 80, detail: 'Falls to the top of the chest' },
  ],
};

export const PRODUCTS: Product[] = [
  {
    id: 'solene',
    name: 'Solène Solitaire',
    category: 'rings',
    summary: 'Round brilliant diamond, six claws',
    description:
      'A single round brilliant held in six fine claws and set low, so it sits close to the hand. The band is drawn to 1.8 mm and polished until it catches the light on its own.',
    basePrice: 1850,
    tint: 'sage',
    model: 'solitaire',
    options: [
      metals(320),
      {
        id: 'stone',
        label: 'Diamond',
        values: [
          { id: '050', label: '0.50 ct', priceDelta: 0, detail: '5.1 mm across', params: { gem: 2.55 } },
          { id: '070', label: '0.70 ct', priceDelta: 650, detail: '5.7 mm across', params: { gem: 2.85 } },
          { id: '100', label: '1.00 ct', priceDelta: 1900, detail: '6.4 mm across', params: { gem: 3.2 } },
        ],
      },
      RING_SIZES,
    ],
    defaults: { metal: 'yellow', stone: '070', size: 'us7' },
    views: RING_VIEWS,
    grams: 2.6,
    stones: [
      { label: 'Stone', value: 'Natural diamond, round brilliant' },
      { label: 'Grade', value: 'Color G, clarity VS1, excellent cut' },
    ],
    dimensions: [
      { label: 'Band width', value: '1.8 mm' },
      { label: 'Setting height', value: '5.6 mm' },
    ],
    leadTime: '15 working days',
  },
  {
    id: 'rosee',
    name: 'Rosée Pearl Pendant',
    category: 'necklaces',
    summary: 'Akoya pearl on a fine cable chain',
    description:
      'One Akoya pearl, chosen for a soft pink overtone and hung from a plain gold cap. The chain is a 1.4 mm cable, light enough to forget you are wearing it.',
    basePrice: 640,
    tint: 'blush',
    model: 'pearlPendant',
    options: [metals(180), CHAIN_LENGTHS],
    defaults: { metal: 'yellow', length: '45' },
    views: PENDANT_VIEWS,
    grams: 3.1,
    stones: [
      { label: 'Pearl', value: 'Akoya, 8 mm, AA+ luster' },
      { label: 'Origin', value: 'Ago Bay, Japan' },
    ],
    dimensions: [
      { label: 'Pendant drop', value: '13 mm' },
      { label: 'Chain', value: '1.4 mm cable, lobster clasp' },
    ],
    leadTime: '8 working days',
  },
  {
    id: 'boucle',
    name: 'Boucle Hoops',
    category: 'earrings',
    summary: 'Solid polished hoops, sold as a pair',
    description:
      'Round-wire hoops in solid gold, not tube, so they keep their shape and their weight. A hidden hinge closes with a click you can feel.',
    basePrice: 520,
    tint: 'cream',
    model: 'hoops',
    options: [
      metals(240),
      {
        id: 'diameter',
        label: 'Diameter',
        values: [
          { id: '15', label: '15 mm', priceDelta: 0, detail: 'Hugs the lobe', params: { r: 7.5 } },
          { id: '20', label: '20 mm', priceDelta: 90, detail: 'The everyday size', params: { r: 10 } },
          { id: '30', label: '30 mm', priceDelta: 210, detail: 'Clears the jawline', params: { r: 15 } },
        ],
      },
    ],
    defaults: { metal: 'yellow', diameter: '20' },
    views: HOOP_VIEWS,
    grams: 4.2,
    stones: [],
    dimensions: [
      { label: 'Wire', value: '1.9 mm round' },
      { label: 'Closure', value: 'Hinged, with a hidden post' },
    ],
    leadTime: '8 working days',
  },
  {
    id: 'arc',
    name: 'Arc Open Cuff',
    category: 'bracelets',
    summary: 'Solid cuff with rounded terminals',
    description:
      'A length of oval wire, bent to an open curve and finished with two polished spheres. It flexes just enough to slip over the wrist bone and then stays put.',
    basePrice: 1860,
    tint: 'blush',
    model: 'cuff',
    options: [
      metals(980),
      {
        id: 'size',
        label: 'Wrist size',
        values: [
          { id: 's', label: 'Small', priceDelta: 0, detail: 'For wrists up to 15 cm' },
          { id: 'm', label: 'Medium', priceDelta: 0, detail: 'For wrists of 15 to 16.5 cm' },
          { id: 'l', label: 'Large', priceDelta: 120, detail: 'For wrists of 16.5 to 18 cm' },
        ],
      },
    ],
    defaults: { metal: 'rose', size: 'm' },
    views: BANGLE_VIEWS,
    grams: 18.4,
    stones: [],
    dimensions: [
      { label: 'Wire', value: '3.6 by 2.4 mm oval' },
      { label: 'Opening', value: '26 mm' },
    ],
    leadTime: '12 working days',
  },
  {
    id: 'braise',
    name: 'Braise Garnet Ring',
    category: 'rings',
    summary: 'Rhodolite garnet in a full bezel',
    description:
      'A rhodolite garnet the color of an ember, wrapped in a full collar of gold that protects the stone and makes it safe to wear every day. The band is a low dome, 3.3 mm wide.',
    basePrice: 1180,
    tint: 'blush',
    model: 'bezelRing',
    options: [metals(290), RING_SIZES],
    defaults: { metal: 'rose', size: 'us7' },
    views: RING_VIEWS,
    grams: 4.8,
    stones: [
      { label: 'Stone', value: 'Rhodolite garnet, round, 1.1 ct' },
      { label: 'Origin', value: 'Umba Valley, Tanzania' },
    ],
    dimensions: [
      { label: 'Band width', value: '3.3 mm' },
      { label: 'Stone', value: '6.1 mm across' },
    ],
    leadTime: '12 working days',
  },
  {
    id: 'aube',
    name: 'Aube Medallion',
    category: 'necklaces',
    summary: 'Hand-engraved sunburst, single diamond',
    description:
      'Seventy-two rays cut by hand into a solid gold disc, with one small diamond set flush at the center. The back carries the same engraving, so it reads either way round.',
    basePrice: 980,
    tint: 'cream',
    model: 'medallion',
    options: [metals(420), CHAIN_LENGTHS],
    defaults: { metal: 'yellow', length: '45' },
    views: PENDANT_VIEWS,
    grams: 6.3,
    stones: [{ label: 'Stone', value: 'Natural diamond, single cut, 0.03 ct' }],
    dimensions: [
      { label: 'Medallion', value: '14.4 mm across, 1.2 mm thick' },
      { label: 'Chain', value: '1.4 mm cable, lobster clasp' },
    ],
    leadTime: '12 working days',
  },
  {
    id: 'lueur',
    name: 'Lueur Diamond Studs',
    category: 'earrings',
    summary: 'Round brilliants in four claws',
    description:
      'Two matched round brilliants, each in a four-claw basket open at the back to let light through. Friction posts with weighted backs keep them facing forward.',
    basePrice: 1290,
    tint: 'sage',
    model: 'studs',
    options: [
      metals(180),
      {
        id: 'stone',
        label: 'Total weight',
        values: [
          { id: '030', label: '0.30 ct', priceDelta: 0, detail: 'Two stones of 3.5 mm', params: { gem: 1.75 } },
          { id: '050', label: '0.50 ct', priceDelta: 540, detail: 'Two stones of 4.1 mm', params: { gem: 2.05 } },
          { id: '080', label: '0.80 ct', priceDelta: 1260, detail: 'Two stones of 4.8 mm', params: { gem: 2.4 } },
        ],
      },
    ],
    defaults: { metal: 'platinum', stone: '050' },
    views: STUD_VIEWS,
    grams: 1.4,
    stones: [
      { label: 'Stones', value: 'Natural diamonds, round brilliant, matched pair' },
      { label: 'Grade', value: 'Color G, clarity VS2' },
    ],
    dimensions: [{ label: 'Post', value: '0.8 mm, 10 mm long' }],
    leadTime: '8 working days',
  },
  {
    id: 'ligne',
    name: 'Ligne Tennis Bracelet',
    category: 'bracelets',
    summary: 'Forty-six diamonds, 3.2 carats in all',
    description:
      'A single unbroken line of round diamonds, each in its own four-claw link so the bracelet moves like fabric. The clasp disappears into the line and locks twice.',
    basePrice: 3950,
    tint: 'cream',
    model: 'tennis',
    options: [
      metals(760),
      {
        id: 'length',
        label: 'Length',
        values: [
          { id: '16', label: '16 cm', priceDelta: 0, detail: 'For wrists up to 15 cm' },
          { id: '17', label: '17 cm', priceDelta: 160, detail: 'For wrists of 15 to 16 cm' },
          { id: '18', label: '18 cm', priceDelta: 320, detail: 'For wrists of 16 to 17 cm' },
        ],
      },
    ],
    defaults: { metal: 'platinum', length: '17' },
    views: BANGLE_VIEWS,
    grams: 9.7,
    stones: [
      { label: 'Stones', value: '46 natural diamonds, 3.2 ct total' },
      { label: 'Grade', value: 'Color G, clarity VS2' },
    ],
    dimensions: [
      { label: 'Width', value: '3 mm' },
      { label: 'Clasp', value: 'Box clasp with a safety catch' },
    ],
    leadTime: '20 working days',
  },
  {
    id: 'trame',
    name: 'Trame Half-Eternity',
    category: 'rings',
    summary: 'Eleven diamonds on shared claws',
    description:
      'Eleven diamonds across the top of the finger, held by claws shared between neighbours so there is more stone than metal. The underside is left plain for comfort and for resizing.',
    basePrice: 1640,
    tint: 'cream',
    model: 'eternity',
    options: [metals(310), RING_SIZES],
    defaults: { metal: 'yellow', size: 'us7' },
    views: RING_VIEWS,
    grams: 3.2,
    stones: [
      { label: 'Stones', value: '11 natural diamonds, 0.33 ct total' },
      { label: 'Grade', value: 'Color G, clarity VS2' },
    ],
    dimensions: [
      { label: 'Band width', value: '2.3 mm' },
      { label: 'Stones', value: '1.8 mm each' },
    ],
    leadTime: '12 working days',
  },
  {
    id: 'seve',
    name: 'Sève Emerald Pendant',
    category: 'necklaces',
    summary: 'Round emerald, bezel set',
    description:
      'A round Colombian emerald in a rubbed-over setting that frames it in a clean ring of gold. Emeralds are soft, and the bezel is there to take the knocks.',
    basePrice: 1420,
    tint: 'sage',
    model: 'bezelPendant',
    options: [metals(220), CHAIN_LENGTHS],
    defaults: { metal: 'yellow', length: '45' },
    views: PENDANT_VIEWS,
    grams: 2.9,
    stones: [
      { label: 'Stone', value: 'Emerald, round, 0.6 ct' },
      { label: 'Origin', value: 'Muzo, Colombia; minor oil only' },
    ],
    dimensions: [
      { label: 'Setting', value: '6.5 mm across' },
      { label: 'Chain', value: '1.4 mm cable, lobster clasp' },
    ],
    leadTime: '12 working days',
  },
  {
    id: 'ecume',
    name: 'Écume Pearl Drops',
    category: 'earrings',
    summary: 'Akoya pearls on huggie hoops',
    description:
      'A matched pair of Akoya pearls, each free to swing beneath a small hinged hoop. The pearls unhook, so the hoops can be worn alone.',
    basePrice: 760,
    tint: 'blush',
    model: 'pearlDrops',
    options: [
      metals(200),
      {
        id: 'pearl',
        label: 'Pearl',
        values: [
          { id: '7', label: '7 mm', priceDelta: 0, detail: 'Close to the lobe', params: { pearl: 3.5 } },
          { id: '85', label: '8.5 mm', priceDelta: 140, detail: 'A little more presence', params: { pearl: 4.25 } },
        ],
      },
    ],
    defaults: { metal: 'rose', pearl: '7' },
    views: DROP_VIEWS,
    grams: 3.6,
    stones: [
      { label: 'Pearls', value: 'Akoya, matched pair, AA+ luster' },
      { label: 'Origin', value: 'Ago Bay, Japan' },
    ],
    dimensions: [
      { label: 'Hoop', value: '9.8 mm outside' },
      { label: 'Total drop', value: '21 mm' },
    ],
    leadTime: '8 working days',
  },
  {
    id: 'onde',
    name: 'Onde Court Band',
    category: 'rings',
    summary: 'Rounded inside and out',
    description:
      'A plain band with a court profile: curved on the outside, and curved again where it meets the finger. It is the shape that wears best over decades.',
    basePrice: 890,
    tint: 'sage',
    model: 'band',
    options: [
      metals(260),
      {
        id: 'width',
        label: 'Width',
        values: [
          { id: '2', label: '2 mm', priceDelta: 0, detail: 'Fine, stacks well', params: { width: 2 } },
          { id: '3', label: '3 mm', priceDelta: 140, detail: 'The classic width', params: { width: 3 } },
          { id: '4', label: '4 mm', priceDelta: 290, detail: 'Broad and weighty', params: { width: 4 } },
        ],
      },
      RING_SIZES,
    ],
    defaults: { metal: 'platinum', width: '3', size: 'us7' },
    views: BAND_VIEWS,
    grams: 4.1,
    stones: [],
    dimensions: [{ label: 'Depth', value: '1.75 mm' }],
    leadTime: '8 working days',
  },
];

export const CATEGORIES: Array<{ id: Category; label: string; singular: string }> = [
  { id: 'rings', label: 'Rings', singular: 'Ring' },
  { id: 'necklaces', label: 'Necklaces', singular: 'Necklace' },
  { id: 'earrings', label: 'Earrings', singular: 'Earrings' },
  { id: 'bracelets', label: 'Bracelets', singular: 'Bracelet' },
];

export const HERO_PRODUCT_ID = 'solene';

const BY_ID = new Map(PRODUCTS.map((product) => [product.id, product]));

export function findProduct(id: string | null | undefined): Product | undefined {
  return id ? BY_ID.get(id) : undefined;
}
