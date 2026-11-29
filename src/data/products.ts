import type { Category, OptionGroup, Product, View } from './types';

/**
 * Sample catalogue. Every piece is rendered live by the studio, so a product
 * names a model and the options that reshape or recolour it; there are no
 * image files to keep in step.
 *
 * Copy is in Persian. The French piece names of the original catalogue are
 * carried over by meaning rather than sound: Aube (dawn) is سپیده, Braise
 * (ember) is اخگر, and so on. Product ids stay as they were, so links and
 * saved bags keep working.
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
  view('three-quarter', 'سه‌رخ', -34, 16),
  view('front', 'روبه‌رو', 0, 8),
  view('side', 'نیم‌رخ', -78, 6),
  view('above', 'از بالا', -22, 58, 1.2, -0.12),
];

const BAND_VIEWS = [
  view('three-quarter', 'سه‌رخ', -38, 18),
  view('front', 'روبه‌رو', 0, 6),
  view('flat', 'خوابیده', -30, 68, 1.05),
];

const PENDANT_VIEWS = [
  view('front', 'روبه‌رو', 0, 4),
  view('turned', 'چرخیده', -40, 6),
  view('close', 'از نزدیک', -16, 8, 2, 0.62),
];

const HOOP_VIEWS = [
  view('pair', 'جفت', -8, 10),
  view('turned', 'چرخیده', -52, 12),
  view('above', 'از بالا', -14, 52, 1.05),
];

const DROP_VIEWS = [
  view('pair', 'جفت', -6, 6),
  view('turned', 'چرخیده', -48, 8),
  view('close', 'از نزدیک', -20, 6, 1.7, 0.4),
];

const STUD_VIEWS = [
  view('pair', 'جفت', -6, 8),
  view('profile', 'نیم‌رخ', 62, 6, 0.9),
  view('above', 'از بالا', -10, 46),
];

const BANGLE_VIEWS = [
  view('three-quarter', 'سه‌رخ', -22, 32),
  view('low', 'از پایین', 34, 12),
  view('above', 'از بالا', 0, 84, 1.05),
];

const metals = (platinum: number): OptionGroup => ({
  id: 'metal',
  label: 'فلز',
  values: [
    { id: 'yellow', label: 'طلای زرد', priceDelta: 0, detail: '۱۸ عیار، بازیافتی' },
    { id: 'rose', label: 'طلای رز', priceDelta: 0, detail: '۱۸ عیار، بازیافتی' },
    { id: 'platinum', label: 'پلاتین', priceDelta: platinum, detail: 'عیار ۹۵۰' },
  ],
});

const RING_SIZES: OptionGroup = {
  id: 'size',
  label: 'سایز انگشتر',
  values: [
    ['۵', '۴۹٫۳'],
    ['۶', '۵۱٫۹'],
    ['۷', '۵۴٫۴'],
    ['۸', '۵۷٫۰'],
    ['۹', '۵۹٫۵'],
  ].map(([size, circumference], index) => ({
    id: `us${index + 5}`,
    label: size,
    priceDelta: 0,
    detail: `سایز ${size} آمریکایی، محیط ${circumference} میلی‌متر`,
  })),
};

const CHAIN_LENGTHS: OptionGroup = {
  id: 'length',
  label: 'طول زنجیر',
  values: [
    { id: '40', label: '۴۰ سانتی‌متر', priceDelta: 0, detail: 'روی ترقوه می‌نشیند' },
    { id: '45', label: '۴۵ سانتی‌متر', priceDelta: 40, detail: 'کمی پایین‌تر از ترقوه' },
    { id: '50', label: '۵۰ سانتی‌متر', priceDelta: 80, detail: 'تا بالای سینه می‌رسد' },
  ],
};

const CHAIN = { label: 'زنجیر', value: 'کابلی ۱٫۴ میلی‌متری، قفل خرچنگی' };
const AKOYA_ORIGIN = { label: 'منشأ', value: 'خلیج آگو، ژاپن' };

export const PRODUCTS: Product[] = [
  {
    id: 'solene',
    name: 'انگشتر تک‌نگین آفتاب',
    category: 'rings',
    summary: 'الماس تراش برلیان، شش پنجه',
    description:
      'یک برلیان گرد در شش پنجه ظریف، کوتاه نشانده شده تا نزدیک به دست بنشیند. رکاب به پهنای ۱٫۸ میلی‌متر کشیده شده و آن‌قدر صیقل خورده که خودش نور را می‌گیرد.',
    basePrice: 1850,
    tint: 'sage',
    model: 'solitaire',
    options: [
      metals(320),
      {
        id: 'stone',
        label: 'الماس',
        values: [
          { id: '050', label: '۰٫۵۰ قیراط', priceDelta: 0, detail: 'قطر ۵٫۱ میلی‌متر', params: { gem: 2.55 } },
          { id: '070', label: '۰٫۷۰ قیراط', priceDelta: 650, detail: 'قطر ۵٫۷ میلی‌متر', params: { gem: 2.85 } },
          { id: '100', label: '۱٫۰۰ قیراط', priceDelta: 1900, detail: 'قطر ۶٫۴ میلی‌متر', params: { gem: 3.2 } },
        ],
      },
      RING_SIZES,
    ],
    defaults: { metal: 'yellow', stone: '070', size: 'us7' },
    views: RING_VIEWS,
    grams: 2.6,
    stones: [
      { label: 'سنگ', value: 'الماس طبیعی، تراش برلیان گرد' },
      { label: 'درجه', value: 'رنگ G، شفافیت VS1، تراش عالی' },
    ],
    dimensions: [
      { label: 'پهنای رکاب', value: '۱٫۸ میلی‌متر' },
      { label: 'ارتفاع پایه', value: '۵٫۶ میلی‌متر' },
    ],
    leadTime: '۱۵ روز کاری',
  },
  {
    id: 'rosee',
    name: 'آویز مروارید شبنم',
    category: 'necklaces',
    summary: 'مروارید آکویا روی زنجیری ظریف',
    description:
      'یک مروارید آکویا، برگزیده برای ته‌رنگ صورتی ملایمش، آویخته از کلاهکی ساده از طلا. زنجیر کابلی ۱٫۴ میلی‌متری آن‌قدر سبک است که یادتان می‌رود به گردن دارید.',
    basePrice: 640,
    tint: 'blush',
    model: 'pearlPendant',
    options: [metals(180), CHAIN_LENGTHS],
    defaults: { metal: 'yellow', length: '45' },
    views: PENDANT_VIEWS,
    grams: 3.1,
    stones: [{ label: 'مروارید', value: 'آکویا، ۸ میلی‌متر، درخشش AA+' }, AKOYA_ORIGIN],
    dimensions: [{ label: 'طول آویز', value: '۱۳ میلی‌متر' }, CHAIN],
    leadTime: '۸ روز کاری',
  },
  {
    id: 'boucle',
    name: 'گوشواره مدار',
    category: 'earrings',
    summary: 'حلقه‌های توپر و صیقلی، به‌صورت جفت',
    description:
      'حلقه‌هایی از مفتول گرد طلای توپر، نه لوله توخالی؛ برای همین شکل و وزنشان را حفظ می‌کنند. لولایی پنهان با تقه‌ای که حسش می‌کنید بسته می‌شود.',
    basePrice: 520,
    tint: 'cream',
    model: 'hoops',
    options: [
      metals(240),
      {
        id: 'diameter',
        label: 'قطر',
        values: [
          { id: '15', label: '۱۵ میلی‌متر', priceDelta: 0, detail: 'به نرمه گوش می‌چسبد', params: { r: 7.5 } },
          { id: '20', label: '۲۰ میلی‌متر', priceDelta: 90, detail: 'اندازه هرروزی', params: { r: 10 } },
          { id: '30', label: '۳۰ میلی‌متر', priceDelta: 210, detail: 'تا نزدیک خط فک پایین می‌آید', params: { r: 15 } },
        ],
      },
    ],
    defaults: { metal: 'yellow', diameter: '20' },
    views: HOOP_VIEWS,
    grams: 4.2,
    stones: [],
    dimensions: [
      { label: 'مفتول', value: 'گرد، ۱٫۹ میلی‌متر' },
      { label: 'بست', value: 'لولایی، با میله پنهان' },
    ],
    leadTime: '۸ روز کاری',
  },
  {
    id: 'arc',
    name: 'دستبند کمان',
    category: 'bracelets',
    summary: 'دستبند باز و توپر با دو سر گوی‌شکل',
    description:
      'مفتولی بیضی‌شکل که به کمانی باز خم شده و دو سرش به دو گوی صیقلی می‌رسد. آن‌قدر انعطاف دارد که از استخوان مچ رد شود و بعد سر جایش بماند.',
    basePrice: 1860,
    tint: 'blush',
    model: 'cuff',
    options: [
      metals(980),
      {
        id: 'size',
        label: 'اندازه مچ',
        values: [
          { id: 's', label: 'کوچک', priceDelta: 0, detail: 'برای مچ تا ۱۵ سانتی‌متر' },
          { id: 'm', label: 'متوسط', priceDelta: 0, detail: 'برای مچ ۱۵ تا ۱۶٫۵ سانتی‌متر' },
          { id: 'l', label: 'بزرگ', priceDelta: 120, detail: 'برای مچ ۱۶٫۵ تا ۱۸ سانتی‌متر' },
        ],
      },
    ],
    defaults: { metal: 'rose', size: 'm' },
    views: BANGLE_VIEWS,
    grams: 18.4,
    stones: [],
    dimensions: [
      { label: 'مفتول', value: 'بیضی، ۳٫۶ در ۲٫۴ میلی‌متر' },
      { label: 'دهانه', value: '۲۶ میلی‌متر' },
    ],
    leadTime: '۱۲ روز کاری',
  },
  {
    id: 'braise',
    name: 'انگشتر گارنت اخگر',
    category: 'rings',
    summary: 'گارنت رودولیت در قابی کامل',
    description:
      'گارنت رودولیتی به رنگ اخگر، در قابی کامل از طلا که از سنگ محافظت می‌کند تا بتوانید هر روز بی‌دغدغه به دست کنید. رکاب نیم‌گرد و کم‌ارتفاع است، به پهنای ۳٫۳ میلی‌متر.',
    basePrice: 1180,
    tint: 'blush',
    model: 'bezelRing',
    options: [metals(290), RING_SIZES],
    defaults: { metal: 'rose', size: 'us7' },
    views: RING_VIEWS,
    grams: 4.8,
    stones: [
      { label: 'سنگ', value: 'گارنت رودولیت، گرد، ۱٫۱ قیراط' },
      { label: 'منشأ', value: 'دره اومبا، تانزانیا' },
    ],
    dimensions: [
      { label: 'پهنای رکاب', value: '۳٫۳ میلی‌متر' },
      { label: 'سنگ', value: 'قطر ۶٫۱ میلی‌متر' },
    ],
    leadTime: '۱۲ روز کاری',
  },
  {
    id: 'aube',
    name: 'مدال سپیده',
    category: 'necklaces',
    summary: 'پرتوهای حکاکی دستی، با یک الماس',
    description:
      'هفتاد و دو پرتو که با دست روی صفحه‌ای از طلای توپر حکاکی شده‌اند، و یک الماس کوچک که هم‌سطح در مرکز نشسته است. پشت مدال هم همان نقش را دارد، پس فرقی نمی‌کند کدام رویش بیرون باشد.',
    basePrice: 980,
    tint: 'cream',
    model: 'medallion',
    options: [metals(420), CHAIN_LENGTHS],
    defaults: { metal: 'yellow', length: '45' },
    views: PENDANT_VIEWS,
    grams: 6.3,
    stones: [{ label: 'سنگ', value: 'الماس طبیعی، تراش ساده، ۰٫۰۳ قیراط' }],
    dimensions: [{ label: 'مدال', value: 'قطر ۱۴٫۴ میلی‌متر، ضخامت ۱٫۲ میلی‌متر' }, CHAIN],
    leadTime: '۱۲ روز کاری',
  },
  {
    id: 'lueur',
    name: 'گوشواره الماس سوسو',
    category: 'earrings',
    summary: 'برلیان‌های گرد در چهار پنجه',
    description:
      'دو برلیان گرد هم‌جفت، هر کدام در سبدی چهارپنجه که پشتش باز است تا نور از آن بگذرد. میله‌ها با پشت‌گوشی‌های سنگین، گوشواره‌ها را رو به جلو نگه می‌دارند.',
    basePrice: 1290,
    tint: 'sage',
    model: 'studs',
    options: [
      metals(180),
      {
        id: 'stone',
        label: 'وزن کل',
        values: [
          { id: '030', label: '۰٫۳۰ قیراط', priceDelta: 0, detail: 'دو سنگ ۳٫۵ میلی‌متری', params: { gem: 1.75 } },
          { id: '050', label: '۰٫۵۰ قیراط', priceDelta: 540, detail: 'دو سنگ ۴٫۱ میلی‌متری', params: { gem: 2.05 } },
          { id: '080', label: '۰٫۸۰ قیراط', priceDelta: 1260, detail: 'دو سنگ ۴٫۸ میلی‌متری', params: { gem: 2.4 } },
        ],
      },
    ],
    defaults: { metal: 'platinum', stone: '050' },
    views: STUD_VIEWS,
    grams: 1.4,
    stones: [
      { label: 'سنگ‌ها', value: 'الماس طبیعی، تراش برلیان گرد، جفت هم‌خوان' },
      { label: 'درجه', value: 'رنگ G، شفافیت VS2' },
    ],
    dimensions: [{ label: 'میله', value: '۰٫۸ میلی‌متر، به طول ۱۰ میلی‌متر' }],
    leadTime: '۸ روز کاری',
  },
  {
    id: 'ligne',
    name: 'دستبند تنیسی پروین',
    category: 'bracelets',
    summary: 'چهل‌وشش الماس، روی هم ۳٫۲ قیراط',
    description:
      'یک ردیف پیوسته از الماس‌های گرد، هر کدام در بندی چهارپنجه، تا دستبند مثل پارچه نرم حرکت کند. قفل در دل ردیف پنهان است و در دو مرحله بسته می‌شود.',
    basePrice: 3950,
    tint: 'cream',
    model: 'tennis',
    options: [
      metals(760),
      {
        id: 'length',
        label: 'طول',
        values: [
          { id: '16', label: '۱۶ سانتی‌متر', priceDelta: 0, detail: 'برای مچ تا ۱۵ سانتی‌متر' },
          { id: '17', label: '۱۷ سانتی‌متر', priceDelta: 160, detail: 'برای مچ ۱۵ تا ۱۶ سانتی‌متر' },
          { id: '18', label: '۱۸ سانتی‌متر', priceDelta: 320, detail: 'برای مچ ۱۶ تا ۱۷ سانتی‌متر' },
        ],
      },
    ],
    defaults: { metal: 'platinum', length: '17' },
    views: BANGLE_VIEWS,
    grams: 9.7,
    stones: [
      { label: 'سنگ‌ها', value: '۴۶ الماس طبیعی، روی هم ۳٫۲ قیراط' },
      { label: 'درجه', value: 'رنگ G، شفافیت VS2' },
    ],
    dimensions: [
      { label: 'پهنا', value: '۳ میلی‌متر' },
      { label: 'قفل', value: 'قفل جعبه‌ای با ضامن' },
    ],
    leadTime: '۲۰ روز کاری',
  },
  {
    id: 'trame',
    name: 'حلقه ردیفی پود',
    category: 'rings',
    summary: 'یازده الماس روی پنجه‌های مشترک',
    description:
      'یازده الماس در نیمه رویی حلقه، با پنجه‌هایی که میان سنگ‌های کنار هم مشترک‌اند تا سنگ بیش از فلز به چشم بیاید. نیمه زیرین ساده مانده، هم برای راحتی و هم برای تغییر سایز.',
    basePrice: 1640,
    tint: 'cream',
    model: 'eternity',
    options: [metals(310), RING_SIZES],
    defaults: { metal: 'yellow', size: 'us7' },
    views: RING_VIEWS,
    grams: 3.2,
    stones: [
      { label: 'سنگ‌ها', value: '۱۱ الماس طبیعی، روی هم ۰٫۳۳ قیراط' },
      { label: 'درجه', value: 'رنگ G، شفافیت VS2' },
    ],
    dimensions: [
      { label: 'پهنای رکاب', value: '۲٫۳ میلی‌متر' },
      { label: 'سنگ‌ها', value: 'هر کدام ۱٫۸ میلی‌متر' },
    ],
    leadTime: '۱۲ روز کاری',
  },
  {
    id: 'seve',
    name: 'آویز زمرد جوانه',
    category: 'necklaces',
    summary: 'زمرد گرد در قاب',
    description:
      'زمردی گرد از کلمبیا، در قابی که لبه‌اش روی سنگ خوابانده شده و آن را در حلقه‌ای یکدست از طلا می‌گیرد. زمرد سنگ حساسی است و این قاب ضربه‌ها را به جای آن می‌خورد.',
    basePrice: 1420,
    tint: 'sage',
    model: 'bezelPendant',
    options: [metals(220), CHAIN_LENGTHS],
    defaults: { metal: 'yellow', length: '45' },
    views: PENDANT_VIEWS,
    grams: 2.9,
    stones: [
      { label: 'سنگ', value: 'زمرد، گرد، ۰٫۶ قیراط' },
      { label: 'منشأ', value: 'موزو، کلمبیا؛ تنها با روغن‌کاری جزئی' },
    ],
    dimensions: [{ label: 'قاب', value: 'قطر ۶٫۵ میلی‌متر' }, CHAIN],
    leadTime: '۱۲ روز کاری',
  },
  {
    id: 'ecume',
    name: 'گوشواره مروارید دریا',
    category: 'earrings',
    summary: 'مروارید آکویا زیر حلقه‌های کوچک',
    description:
      'جفتی هم‌خوان از مرواریدهای آکویا که هر کدام آزادانه زیر حلقه‌ای کوچک و لولادار تاب می‌خورد. مرواریدها جدا می‌شوند، پس حلقه‌ها را تنها هم می‌شود به گوش انداخت.',
    basePrice: 760,
    tint: 'blush',
    model: 'pearlDrops',
    options: [
      metals(200),
      {
        id: 'pearl',
        label: 'مروارید',
        values: [
          { id: '7', label: '۷ میلی‌متر', priceDelta: 0, detail: 'نزدیک به نرمه گوش', params: { pearl: 3.5 } },
          { id: '85', label: '۸٫۵ میلی‌متر', priceDelta: 140, detail: 'کمی چشمگیرتر', params: { pearl: 4.25 } },
        ],
      },
    ],
    defaults: { metal: 'rose', pearl: '7' },
    views: DROP_VIEWS,
    grams: 3.6,
    stones: [{ label: 'مرواریدها', value: 'آکویا، جفت هم‌خوان، درخشش AA+' }, AKOYA_ORIGIN],
    dimensions: [
      { label: 'حلقه', value: 'قطر بیرونی ۹٫۸ میلی‌متر' },
      { label: 'طول کل', value: '۲۱ میلی‌متر' },
    ],
    leadTime: '۸ روز کاری',
  },
  {
    id: 'onde',
    name: 'حلقه موج',
    category: 'rings',
    summary: 'گرد، هم از بیرون و هم از درون',
    description:
      'حلقه‌ای ساده که هم رویش گرد است و هم درونش، همان‌جا که به انگشت می‌رسد. فرمی که در گذر دهه‌ها از همه راحت‌تر به دست می‌نشیند.',
    basePrice: 890,
    tint: 'sage',
    model: 'band',
    options: [
      metals(260),
      {
        id: 'width',
        label: 'پهنا',
        values: [
          { id: '2', label: '۲ میلی‌متر', priceDelta: 0, detail: 'ظریف، مناسب چندتایی پوشیدن', params: { width: 2 } },
          { id: '3', label: '۳ میلی‌متر', priceDelta: 140, detail: 'پهنای کلاسیک', params: { width: 3 } },
          { id: '4', label: '۴ میلی‌متر', priceDelta: 290, detail: 'پهن و سنگین', params: { width: 4 } },
        ],
      },
      RING_SIZES,
    ],
    defaults: { metal: 'platinum', width: '3', size: 'us7' },
    views: BAND_VIEWS,
    grams: 4.1,
    stones: [],
    dimensions: [{ label: 'ضخامت', value: '۱٫۷۵ میلی‌متر' }],
    leadTime: '۸ روز کاری',
  },
];

/** Persian counts a noun in the singular ("۴ انگشتر"), so one form serves as both the filter label and the count. */
export const CATEGORIES: Array<{ id: Category; label: string }> = [
  { id: 'rings', label: 'انگشتر' },
  { id: 'necklaces', label: 'گردنبند' },
  { id: 'earrings', label: 'گوشواره' },
  { id: 'bracelets', label: 'دستبند' },
];

const BY_ID = new Map(PRODUCTS.map((product) => [product.id, product]));

export function findProduct(id: string | null | undefined): Product | undefined {
  return id ? BY_ID.get(id) : undefined;
}
