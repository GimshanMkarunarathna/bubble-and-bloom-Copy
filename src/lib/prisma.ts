import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

type Row = Record<string, any>;

type MockStore = {
  users: Row[];
  addresses: Row[];
  categories: Row[];
  products: Row[];
  productImages: Row[];
  productOptions: Row[];
  orders: Row[];
  orderItems: Row[];
  orderStatusHistories: Row[];
  invoices: Row[];
  invoiceItems: Row[];
  invoiceRevisions: Row[];
  promotions: Row[];
  sessions: Row[];
  notifications: Row[];
  stockMovements: Row[];
  counters: Row[];
  siteSettings: Row[];
  mediaAssets: Row[];
};

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  __bbMockStore?: MockStore;
  __bbMockPrisma?: PrismaClient;
  __bbUseMock?: boolean;
};

let idSeq = 1;
const nextId = (prefix = 'mock') => `${prefix}_${Date.now().toString(36)}_${idSeq++}`;
const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const token = () => randomBytes(24).toString('hex');
const img = (name: string) => `/images/${name}.jpg`;

function createInitialStore(): MockStore {
  const defaultSiteSettings = {
    brandName: 'Bubble & Bloom',
    tagline: 'Gifts, Balloons & Celebrations',
    logoUrl: '',
    contactPhone: '+94 71 130 8487',
    whatsappNumber: '94711308487',
    email: 'hello@bubbleandbloom.lk',
    address: 'Colombo, Sri Lanka',
    instagram: 'https://instagram.com',
    tiktok: 'https://tiktok.com',
    facebook: 'https://facebook.com',
    currency: 'LKR',
    deliveryFee: 45000,
    freeDeliveryThreshold: 1500000,
    taxRate: 0,
    paymentMethods: ['Cash on Delivery', 'Bank Transfer', 'Card on Delivery'],
    invoiceFooter:
      'Thank you for choosing Bubble & Bloom. Every gift is made with care — we hope it brings a little joy.',
    bankDetails: 'Bank: Commercial Bank of Ceylon\nAccount name: Bubble & Bloom\nAccount number: 000 000 0000',
    lowStockThreshold: 5,
    seasonalEnabled: false,
    seasonalTheme: 'none',
    seasonalStart: '11-15',
    seasonalEnd: '01-06',
    seasonalGreeting: 'Holiday Collection at Bubble & Bloom',
    seasonalMessage: 'Order early for bespoke gift & balloon delivery across Sri Lanka',
    stockPolicy: 'on_confirm',
  };

  const adminId = 'usr_admin_1';
  const customerId = 'usr_cust_1';
  const guestId = 'usr_guest_1';

  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer@123';

  const users: Row[] = [
    {
      id: adminId,
      name: 'Bubble & Bloom Admin',
      email: process.env.ADMIN_EMAIL || 'admin@bubbleandbloom.lk',
      phone: '94770000000',
      whatsapp: null,
      passwordHash: bcrypt.hashSync(adminPassword, 8),
      role: 'ADMIN',
      notes: null,
      createdAt: daysAgo(180),
      updatedAt: daysAgo(180),
    },
    {
      id: customerId,
      name: 'Amara Perera',
      email: 'amara@example.com',
      phone: '94771234567',
      whatsapp: '94771234567',
      passwordHash: bcrypt.hashSync(customerPassword, 8),
      role: 'CUSTOMER',
      notes: 'Prefers blush and gold palettes. Repeat anniversary client.',
      createdAt: daysAgo(160),
      updatedAt: daysAgo(160),
    },
    {
      id: guestId,
      name: 'Nethmi Fernando',
      email: 'nethmi@example.com',
      phone: '94776543210',
      whatsapp: '94776543210',
      passwordHash: null,
      role: 'CUSTOMER',
      notes: 'Corporate gifting contact.',
      createdAt: daysAgo(130),
      updatedAt: daysAgo(130),
    },
  ];

  const addresses: Row[] = [
    {
      id: 'addr_1',
      userId: customerId,
      label: 'Home',
      line1: '12 Rosmead Place',
      line2: null,
      city: 'Colombo 07',
      district: 'Colombo',
      postalCode: null,
      phone: '94771234567',
      isDefault: true,
      createdAt: daysAgo(160),
      updatedAt: daysAgo(160),
    },
    {
      id: 'addr_2',
      userId: customerId,
      label: 'Office',
      line1: 'Level 4, 88 Galle Road',
      line2: 'Kollupitiya',
      city: 'Colombo 03',
      district: 'Colombo',
      postalCode: null,
      phone: '94771234567',
      isDefault: false,
      createdAt: daysAgo(150),
      updatedAt: daysAgo(150),
    },
    {
      id: 'addr_3',
      userId: guestId,
      label: 'Office',
      line1: '25 Park Street',
      line2: null,
      city: 'Colombo 02',
      district: 'Colombo',
      postalCode: null,
      phone: '94776543210',
      isDefault: true,
      createdAt: daysAgo(130),
      updatedAt: daysAgo(130),
    },
  ];

  const categorySeeds = [
    { name: 'Balloon Bouquets', slug: 'balloon-bouquets', description: 'Floating helium bouquets, confetti bobo balloons, and sculptural clusters styled for unforgettable entrances.', image: '/images/studio/balloon-bouquets.jpg', sortOrder: 1 },
    { name: 'Premium Gift Boxes', slug: 'premium-gift-boxes', description: 'Velvet-ribbon hampers layered with artisan sweets, scented candles, and curated keepsakes.', image: '/images/studio/premium-gift-boxes.jpg', sortOrder: 2 },
    { name: 'Birthday Gifts', slug: 'birthday-gifts', description: 'Joyful birthday bundles combining balloons, blooms, and decadent treats made to celebrate another year.', image: '/images/studio/surprise-gifting.jpg', sortOrder: 3 },
    { name: 'Surprise Gifts', slug: 'surprise-gifts', description: 'Show-stopping reveal crates and thoughtful doorstep deliveries crafted to spark genuine delight.', image: '/images/pink-gift.jpg', sortOrder: 4 },
    { name: 'Personalized Gifts', slug: 'personalized-gifts', description: 'Custom names, gold-foil monograms, and handwritten wax-sealed notes tailored to one person alone.', image: '/images/studio/personalized-gifts.jpg', sortOrder: 5 },
    { name: 'Flower & Gift Combos', slug: 'flower-gift-combos', description: 'Hand-arranged rose hatboxes paired with luxury gift parcels and delicate ribbons.', image: '/images/studio/flower-gift-combos.jpg', sortOrder: 6 },
    { name: 'Cute Accessories', slug: 'cute-accessories', description: 'Fine gold-tone charms, velvet pouches, and dainty add-ons that complete any gift moment.', image: '/images/necklace.jpg', sortOrder: 7 },
    { name: 'Special Occasion Gifts', slug: 'special-occasion-gifts', description: 'Refined hampers for anniversaries, graduations, baby welcomes, and milestone thank-yous.', image: '/images/studio/hero-gift-balloon.jpg', sortOrder: 8 },
  ];

  const categories: Row[] = categorySeeds.map((c, idx) => ({
    id: `cat_${idx + 1}`,
    ...c,
    isActive: true,
    createdAt: daysAgo(180),
    updatedAt: daysAgo(180),
  }));
  const catBySlug = new Map(categories.map((c) => [c.slug, c.id]));

  type OptSeed = { name: string; type?: string; values?: string; required?: boolean };
  const wrap: OptSeed[] = [
    { name: 'Gift wrap', values: 'Classic,Signature,Luxe', required: true },
    { name: 'Personalisation', type: 'text' },
  ];
  const flowerOpts: OptSeed[] = [
    { name: 'Bloom size', values: 'Petite,Signature,Grand', required: true },
    { name: 'Gift wrap', values: 'Classic,Signature,Luxe' },
  ];
  const balloonOpts: OptSeed[] = [
    { name: 'Balloon palette', values: 'Blush,Ivory,Sage,Champagne Gold', required: true },
    { name: 'Custom balloon message', type: 'text' },
  ];
  const personalisedOpts: OptSeed[] = [
    { name: 'Name or initials', type: 'text', required: true },
    { name: 'Gift wrap', values: 'Signature,Luxe' },
  ];
  const occasionOpts: OptSeed[] = [
    { name: 'Occasion tag', values: 'Celebration,Thank You,Congratulations,Executive', required: true },
    { name: 'Gift wrap', values: 'Signature,Luxe' },
  ];
  const boxOpts: OptSeed[] = [
    { name: 'Gift wrap', values: 'Signature,Luxe', required: true },
    { name: 'Ribbon colour', values: 'Blush,Gold,Ivory,Noir', required: true },
  ];

  const productSeeds = [
    { name: 'Blush Balloon Cloud', slug: 'blush-balloon-cloud', category: 'balloon-bouquets', price: 850000, cost: 420000, stock: 12, featured: true, isNew: false, short: 'A floating blush, ivory, and gold confetti balloon bouquet finished with silk ribbons.', description: 'A floating arrangement of blush, pearl ivory, and champagne gold balloons paired with a crystal-clear confetti bobo orb and silk tassels. Designed to make an entrance at birthdays and surprises.', images: ['/images/studio/balloon-bouquets.jpg', '/images/balloons.jpg'], options: balloonOpts },
    { name: 'Golden Champagne Balloon Bouquet', slug: 'golden-champagne-balloon-bouquet', category: 'balloon-bouquets', price: 1250000, cost: 580000, stock: 10, featured: true, isNew: true, short: 'Luminous pearl and champagne balloons weighted with a keepsake mini box.', description: 'Elevated helium balloon bouquet featuring chrome gold, cream pearl, and soft rose orbs tethered to a weighted ribbon box ready for gifting.', images: ['/images/balloons.jpg', '/images/studio/hero-gift-balloon.jpg'], options: balloonOpts },
    { name: 'Bespoke Helium Bubble Arrangement', slug: 'bespoke-helium-bubble-arrangement', category: 'balloon-bouquets', price: 1950000, cost: 900000, stock: 7, featured: false, isNew: false, short: 'Sculptural oversized bubble balloon cluster personalised with vinyl lettering.', description: 'A statement balloon bouquet anchored by a crystal bubble balloon with custom lettering, surrounded by organic blush and gold latex clusters.', images: ['/images/studio/hero-gift-balloon.jpg', '/images/studio/balloon-bouquets.jpg'], options: balloonOpts },
    { name: 'Noir & Gold Luxury Gift Box', slug: 'noir-and-gold-gift-box', category: 'premium-gift-boxes', price: 2750000, cost: 1400000, stock: 5, featured: true, isNew: false, short: 'Our dramatic signature hamper in noir and brushed gold.', description: 'A deep matte noir keepsake box tied with satin gold ribbon, packed with artisan truffles, a hand-poured candle, fine accessories, and a wax-sealed note.', images: ['/images/black-gifts.jpg', '/images/studio/premium-gift-boxes.jpg'], options: boxOpts },
    { name: 'Signature Studio Gift Hamper', slug: 'signature-studio-gift-hamper', category: 'premium-gift-boxes', price: 2150000, cost: 1050000, stock: 9, featured: true, isNew: true, short: 'An open-lid luxury hamper filled with scented candle, chocolates, and dried florals.', description: 'Styled in warm cream and rose gold, our studio hamper layers a botanical soy candle, artisan dark truffles, dried lagurus stems, and custom tissue wrap.', images: ['/images/studio/premium-gift-boxes.jpg', '/images/pink-gift.jpg'], options: boxOpts },
    { name: 'Sweet Serenity Comfort Hamper', slug: 'sweet-serenity-hamper', category: 'premium-gift-boxes', price: 1850000, cost: 900000, stock: 9, featured: false, isNew: false, short: 'A calming box of artisan confections, soft blooms, and warm candle light.', description: 'Curated for quiet mornings and thoughtful gestures — handcrafted sweets paired with preserved florals and a luxury scented candle in a keepsake box.', images: ['/images/white-sweets.jpg', '/images/kraft-gift.jpg', '/images/studio/premium-gift-boxes.jpg'], options: boxOpts },
    { name: 'Pastel Celebration Birthday Bundle', slug: 'pastel-celebration-bundle', category: 'birthday-gifts', price: 1390000, cost: 650000, stock: 13, featured: true, isNew: true, short: 'Pastel balloons, gourmet macarons, a bloom box, and ribbon-tied birthday treats.', description: 'A joyful birthday celebration in one delivery: pastel macarons, signature gift box, mini floral posy, and a celebratory card written by hand.', images: ['/images/studio/surprise-gifting.jpg', '/images/studio/balloon-bouquets.jpg', '/images/pink-gift.jpg'], options: balloonOpts },
    { name: 'Petite Birthday Bloom Hatbox', slug: 'petite-bloom-box', category: 'birthday-gifts', price: 690000, cost: 320000, stock: 18, featured: false, isNew: false, short: 'A charming hat box of everlasting blooms in a soft birthday palette.', description: 'An elegant hat box filled with premium blooms, arranged by hand and finished with a satin ribbon and birthday note.', images: ['/images/story-bouquet.jpg', '/images/pink-gift.jpg'], options: flowerOpts },
    { name: 'Confetti Birthday Surprise Box', slug: 'confetti-birthday-surprise-box', category: 'birthday-gifts', price: 950000, cost: 430000, stock: 14, featured: false, isNew: true, short: 'Layered birthday keepsake box with mini treats, candle, and silk bow.', description: 'Designed for doorstep birthday smiles — packed with artisan sweets, a warm vanilla candle, and celebratory ribbons.', images: ['/images/pink-gift.jpg', '/images/studio/surprise-gifting.jpg'], options: wrap },
    { name: 'Midnight Surprise Reveal Crate', slug: 'midnight-surprise-reveal-crate', category: 'surprise-gifts', price: 1650000, cost: 800000, stock: 8, featured: true, isNew: false, short: 'A surprise doorstep gift curated for spontaneous delight and big smiles.', description: 'Wrapped in layered tissue and velvet ribbon, this surprise reveal box pairs curated treats with an unforgettable unboxing moment.', images: ['/images/person-gift.jpg', '/images/black-gifts.jpg'], options: wrap },
    { name: 'Mini Joy Surprise Box', slug: 'mini-surprise-box', category: 'surprise-gifts', price: 550000, cost: 220000, stock: 25, featured: false, isNew: true, short: 'A petite pick-me-up parcel with sweet treats, candle, and personal note.', description: 'The ideal just-because surprise — compact, beautifully wrapped, and finished with a handwritten studio card.', images: ['/images/kraft-gift.jpg', '/images/pink-gift.jpg'], options: boxOpts },
    { name: 'Monogram Keepsake Gift Box', slug: 'monogram-keepsake-box', category: 'personalized-gifts', price: 1550000, cost: 700000, stock: 11, featured: true, isNew: false, short: 'A matte keepsake box finished with gold-foil initials and wax-sealed card.', description: 'Bespoke gift box stamped with custom gold-foil initials, lined with velvet ribbon, scented candle, and a wax-sealed personal letter.', images: ['/images/studio/personalized-gifts.jpg', '/images/kraft-gift.jpg'], options: personalisedOpts },
    { name: 'Bespoke Engraved Name Gift', slug: 'bespoke-name-gift', category: 'personalized-gifts', price: 790000, cost: 300000, stock: 20, featured: false, isNew: true, short: 'Their name styled in gold lettering on a curated gift box.', description: 'A deeply personal gift box finished with custom name lettering, delicate florals, and tailored ribbon colour.', images: ['/images/kraft-gift.jpg', '/images/studio/personalized-gifts.jpg'], options: personalisedOpts },
    { name: 'Custom Initials Studio Set', slug: 'custom-initials-studio-set', category: 'personalized-gifts', price: 1290000, cost: 580000, stock: 12, featured: false, isNew: false, short: 'Custom monogrammed stationery, keepsake box, and satin ribbon finish.', description: 'Made to be kept forever — personalised with initials and presented with our signature blush and ivory detailing.', images: ['/images/pink-gift.jpg', '/images/studio/personalized-gifts.jpg'], options: personalisedOpts },
    { name: 'Blush Rose & Gift Combo', slug: 'blush-rose-gift-combo', category: 'flower-gift-combos', price: 1890000, cost: 920000, stock: 10, featured: true, isNew: true, short: 'Cream hatbox of fresh pink roses paired with a matching ribboned gift box.', description: 'Our signature pairing: lush pink and cream roses arranged in a studio hatbox alongside a curated luxury gift parcel and wax-sealed card.', images: ['/images/studio/flower-gift-combos.jpg', '/images/story-bouquet.jpg'], options: flowerOpts },
    { name: 'Crimson Rose & Keepsake Duo', slug: 'crimson-rose-arrangement', category: 'flower-gift-combos', price: 1120000, cost: 500000, stock: 15, featured: false, isNew: false, short: 'Deep crimson roses arranged with foliage and paired with a gift card.', description: 'A rich bouquet of crimson roses hand-tied in ivory wrap, ideal for romantic gestures and heartfelt celebrations.', images: ['/images/red-roses.jpg', '/images/studio/flower-gift-combos.jpg'], options: wrap },
    { name: 'Sunlit Everlasting Bloom Basket', slug: 'everlasting-bloom-basket', category: 'flower-gift-combos', price: 1090000, cost: 480000, stock: 14, featured: false, isNew: true, short: 'Warm sunlit blooms arranged in a woven basket for lasting joy.', description: 'A cheerful basket of sunlit florals arranged by hand and made to brighten a room for months to come.', images: ['/images/yellow-flowers.jpg', '/images/story-bouquet.jpg'], options: flowerOpts },
    { name: 'Golden Charm Keepsake Necklace', slug: 'golden-charm-keepsake', category: 'cute-accessories', price: 1450000, cost: 680000, stock: 8, featured: false, isNew: true, short: 'Dainty gold-tone pendant presented inside a velvet-lined gift box.', description: 'A delicate gold-tone charm necklace paired with a miniature bloom sprig and handwritten card.', images: ['/images/necklace.jpg', '/images/pink-gift.jpg'], options: wrap },
    { name: 'Sweetheart Floral Pouch & Charm', slug: 'sweetheart-floral-pouch', category: 'cute-accessories', price: 680000, cost: 290000, stock: 16, featured: false, isNew: false, short: 'Cute keepsake pouch with miniature preserved heart florals.', description: 'An adorable gift add-on featuring preserved heart blooms and dainty ribbon accents, ready to tuck beside a larger box or gift solo.', images: ['/images/heart-flowers.jpg', '/images/necklace.jpg'], options: wrap },
    { name: 'Golden Hour Celebration Set', slug: 'golden-hour-gift-set', category: 'special-occasion-gifts', price: 1450000, cost: 740000, stock: 10, featured: true, isNew: false, short: 'Our iconic pairing of blush balloons, peonies, and keepsake gift boxes.', description: 'A golden-hour celebration set uniting a mini balloon cluster, keepsake candle, fine jewellery accent, and wax-sealed personalised card.', images: ['/images/studio/hero-gift-balloon.jpg', '/images/studio/premium-gift-boxes.jpg'], options: occasionOpts },
    { name: 'Executive Thank-You Hamper', slug: 'corporate-concierge-hamper', category: 'special-occasion-gifts', price: 3200000, cost: 1750000, stock: 6, featured: false, isNew: false, short: 'A generous celebration hamper tailored for milestones, clients, and VIP gifting.', description: 'Artisan gourmet treats and keepsake desk objects presented in a noir gift box with satin gold detailing and optional custom card.', images: ['/images/banquet.jpg', '/images/black-gifts.jpg'], options: occasionOpts },
  ];

  const products: Row[] = [];
  const productImages: Row[] = [];
  const productOptions: Row[] = [];
  const prodBySlug = new Map<string, Row>();

  productSeeds.forEach((p, idx) => {
    const id = `prod_${idx + 1}`;
    const row: Row = {
      id,
      name: p.name,
      slug: p.slug,
      sku: `BB-${String(idx + 1).padStart(3, '0')}`,
      shortDescription: p.short,
      description: p.description,
      categoryId: catBySlug.get(p.category)!,
      price: p.price,
      costPrice: p.cost,
      stock: p.stock,
      lowStockAt: null,
      isActive: true,
      isFeatured: p.featured,
      isNewArrival: p.isNew,
      createdAt: daysAgo(100 - idx),
      updatedAt: daysAgo(100 - idx),
    };
    products.push(row);
    prodBySlug.set(p.slug, row);

    p.images.forEach((imagePath, imgIdx) => {
      productImages.push({
        id: `pimg_${idx + 1}_${imgIdx + 1}`,
        productId: id,
        url: imagePath.startsWith('/') ? imagePath : img(imagePath),
        alt: p.name,
        sortOrder: imgIdx,
      });
    });

    p.options.forEach((opt, optIdx) => {
      productOptions.push({
        id: `popt_${idx + 1}_${optIdx + 1}`,
        productId: id,
        name: opt.name,
        type: opt.type || 'select',
        values: opt.values || null,
        required: opt.required || false,
        sortOrder: optIdx,
      });
    });
  });

  const promotions: Row[] = [
    { id: 'promo_1', code: 'BLOOM10', type: 'PERCENT', value: 10, minSubtotal: 500000, isActive: true, expiresAt: null, createdAt: daysAgo(90) },
    { id: 'promo_2', code: 'GIFT500', type: 'FIXED', value: 50000, minSubtotal: 1000000, isActive: true, expiresAt: null, createdAt: daysAgo(90) },
  ];

  const orders: Row[] = [];
  const orderItems: Row[] = [];
  const orderStatusHistories: Row[] = [];
  const statuses = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_DELIVERY', 'DISPATCHED', 'DELIVERED'];

  const orderSeeds = [
    { customer: 'customer', items: [{ slug: 'golden-hour-gift-set', qty: 1 }, { slug: 'petite-bloom-box', qty: 1 }], status: 'DELIVERED', payment: 'PAID', days: 150, method: 'Card on Delivery' },
    { customer: 'guest', items: [{ slug: 'blush-rose-gift-combo', qty: 1 }], status: 'DELIVERED', payment: 'PAID', days: 120, method: 'Bank Transfer' },
    { customer: 'customer', items: [{ slug: 'blush-balloon-cloud', qty: 1 }], status: 'CANCELLED', payment: 'UNPAID', days: 90, method: 'Cash on Delivery', note: 'Customer rescheduled the celebration.' },
    { customer: 'guest', items: [{ slug: 'corporate-concierge-hamper', qty: 1 }], status: 'DELIVERED', payment: 'PAID', days: 60, method: 'Bank Transfer' },
    { customer: 'customer', items: [{ slug: 'everlasting-bloom-basket', qty: 2 }], status: 'DISPATCHED', payment: 'PARTIAL', days: 30, method: 'Bank Transfer' },
    { customer: 'guest', items: [{ slug: 'pastel-celebration-bundle', qty: 1 }, { slug: 'mini-surprise-box', qty: 1 }], status: 'PREPARING', payment: 'UNPAID', days: 12, method: 'Cash on Delivery' },
    { customer: 'customer', items: [{ slug: 'crimson-rose-arrangement', qty: 1 }], status: 'CONFIRMED', payment: 'UNPAID', days: 4, method: 'Cash on Delivery' },
    { customer: 'guest', items: [{ slug: 'monogram-keepsake-box', qty: 1 }], status: 'PENDING', payment: 'UNPAID', days: 1, method: 'Cash on Delivery' },
  ];

  orderSeeds.forEach((seed, index) => {
    const orderId = `ord_${index + 1}`;
    const isCust = seed.customer === 'customer';
    const createdAt = daysAgo(seed.days);
    const lines = seed.items.map((item, lineIdx) => {
      const prod = prodBySlug.get(item.slug)!;
      const lineTotal = prod.price * item.qty;
      const itemRow: Row = {
        id: `oi_${index + 1}_${lineIdx + 1}`,
        orderId,
        productId: prod.id,
        name: prod.name,
        unitPrice: prod.price,
        costPrice: prod.costPrice,
        quantity: item.qty,
        options: [{ name: 'Gift wrap', value: 'Signature' }],
        personalization: null,
        lineTotal,
      };
      orderItems.push(itemRow);
      return itemRow;
    });
    const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    const deliveryFee = subtotal >= defaultSiteSettings.freeDeliveryThreshold ? 0 : defaultSiteSettings.deliveryFee;
    const total = subtotal + deliveryFee;

    orders.push({
      id: orderId,
      orderNumber: `BB-${new Date().getFullYear()}-${String(1001 + index)}`,
      userId: isCust ? customerId : guestId,
      customerName: isCust ? 'Amara Perera' : 'Nethmi Fernando',
      customerEmail: isCust ? 'amara@example.com' : 'nethmi@example.com',
      customerPhone: isCust ? '94771234567' : '94776543210',
      customerWhatsapp: isCust ? '94771234567' : '94776543210',
      recipientName: isCust ? 'Amara Perera' : 'Nethmi Fernando',
      recipientPhone: isCust ? '94771234567' : '94776543210',
      addressLine1: isCust ? '12 Rosmead Place' : '25 Park Street',
      addressLine2: null,
      city: isCust ? 'Colombo 07' : 'Colombo 02',
      district: 'Colombo',
      postalCode: null,
      deliveryDate: new Date(createdAt.getTime() + 3 * 24 * 60 * 60 * 1000),
      giftMessage: 'Wishing you a beautiful celebration. With love, Bubble & Bloom.',
      instructions: null,
      subtotal,
      discount: 0,
      deliveryFee,
      tax: 0,
      total,
      status: seed.status,
      paymentStatus: seed.payment,
      paymentMethod: seed.method,
      promoCode: null,
      notes: seed.note || null,
      stockDeducted: seed.status !== 'PENDING' && seed.status !== 'CANCELLED',
      publicToken: token(),
      createdAt,
      updatedAt: createdAt,
    });

    const histStatuses = seed.status === 'CANCELLED' ? ['PENDING', 'CONFIRMED', 'CANCELLED'] : statuses.slice(0, statuses.indexOf(seed.status) + 1);
    histStatuses.forEach((st, stIdx) => {
      orderStatusHistories.push({
        id: `osh_${index + 1}_${stIdx + 1}`,
        orderId,
        status: st,
        note: st === 'PENDING' ? 'Order placed' : `Status changed to ${st.toLowerCase().replaceAll('_', ' ')}`,
        createdBy: 'Bubble & Bloom Admin',
        createdAt: new Date(createdAt.getTime() + stIdx * 8 * 60 * 60 * 1000),
      });
    });
  });

  const invoices: Row[] = [
    {
      id: 'inv_1',
      invoiceNumber: `BB-INV-${new Date().getFullYear()}-0001`,
      orderId: orders[0].id,
      customerId,
      customerName: 'Amara Perera',
      customerPhone: '94771234567',
      customerEmail: 'amara@example.com',
      customerAddress: '12 Rosmead Place, Colombo 07',
      subtotal: orders[0].total,
      discount: 0,
      deliveryFee: 0,
      tax: 0,
      total: orders[0].total,
      amountPaid: orders[0].total,
      paymentStatus: 'PAID',
      paymentMethod: 'Card on Delivery',
      notes: null,
      footerNote: defaultSiteSettings.invoiceFooter,
      issuedAt: daysAgo(148),
      dueDate: null,
      publicToken: token(),
      createdById: adminId,
      createdAt: daysAgo(148),
      updatedAt: daysAgo(148),
    },
    {
      id: 'inv_2',
      invoiceNumber: `BB-INV-${new Date().getFullYear()}-0002`,
      orderId: orders[4].id,
      customerId,
      customerName: 'Amara Perera',
      customerPhone: '94771234567',
      customerEmail: 'amara@example.com',
      customerAddress: '12 Rosmead Place, Colombo 07',
      subtotal: orders[4].total,
      discount: 0,
      deliveryFee: 0,
      tax: 0,
      total: orders[4].total,
      amountPaid: Math.round(orders[4].total * 0.4),
      paymentStatus: 'PARTIAL',
      paymentMethod: 'Bank Transfer',
      notes: 'Balance due on delivery.',
      footerNote: defaultSiteSettings.invoiceFooter,
      issuedAt: daysAgo(28),
      dueDate: null,
      publicToken: token(),
      createdById: adminId,
      createdAt: daysAgo(28),
      updatedAt: daysAgo(28),
    },
    {
      id: 'inv_3',
      invoiceNumber: `BB-INV-${new Date().getFullYear()}-0003`,
      orderId: null,
      customerId: guestId,
      customerName: 'Nethmi Fernando',
      customerPhone: '94776543210',
      customerEmail: 'nethmi@example.com',
      customerAddress: '25 Park Street, Colombo 02',
      subtotal: 1280000,
      discount: 80000,
      deliveryFee: 45000,
      tax: 0,
      total: 1245000,
      amountPaid: 0,
      paymentStatus: 'UNPAID',
      paymentMethod: 'Bank Transfer',
      notes: 'Custom corporate order — 12 desk hampers.',
      footerNote: defaultSiteSettings.invoiceFooter,
      issuedAt: daysAgo(9),
      dueDate: null,
      publicToken: token(),
      createdById: adminId,
      createdAt: daysAgo(9),
      updatedAt: daysAgo(9),
    },
  ];

  const invoiceItems: Row[] = [
    ...orderItems
      .filter((i) => i.orderId === orders[0].id)
      .map((i, idx) => ({ id: `ii_1_${idx + 1}`, invoiceId: 'inv_1', productId: i.productId, name: i.name, description: null, quantity: i.quantity, unitPrice: i.unitPrice, lineTotal: i.lineTotal })),
    ...orderItems
      .filter((i) => i.orderId === orders[4].id)
      .map((i, idx) => ({ id: `ii_2_${idx + 1}`, invoiceId: 'inv_2', productId: i.productId, name: i.name, description: null, quantity: i.quantity, unitPrice: i.unitPrice, lineTotal: i.lineTotal })),
    { id: 'ii_3_1', invoiceId: 'inv_3', productId: null, name: 'Custom desk hamper', description: 'Noir box, gold ribbon, branded card', quantity: 10, unitPrice: 110000, lineTotal: 1100000 },
    { id: 'ii_3_2', invoiceId: 'inv_3', productId: null, name: 'Hand-tied bloom posy', description: 'Ivory and sage palette', quantity: 6, unitPrice: 30000, lineTotal: 180000 },
  ];

  const invoiceRevisions: Row[] = [
    {
      id: 'irev_1',
      invoiceId: 'inv_1',
      snapshot: {
        invoiceNumber: invoices[0].invoiceNumber,
        customerName: invoices[0].customerName,
        total: invoices[0].total - 45000,
        note: 'Original invoice before delivery adjustment',
        items: orderItems.filter((i) => i.orderId === orders[0].id),
      },
      editedById: adminId,
      createdAt: daysAgo(147),
    },
  ];

  const notifications: Row[] = [
    {
      id: 'notif_1',
      userId: customerId,
      orderId: orders[0].id,
      type: 'ORDER_STATUS',
      title: 'Order delivered',
      message: `Order ${orders[0].orderNumber} has been delivered. We hope it brought a little joy.`,
      isRead: true,
      createdAt: daysAgo(147),
    },
    {
      id: 'notif_2',
      userId: customerId,
      orderId: orders[4].id,
      type: 'ORDER_STATUS',
      title: 'Order dispatched',
      message: `Order ${orders[4].orderNumber} is on its way.`,
      isRead: false,
      createdAt: daysAgo(29),
    },
    {
      id: 'notif_3',
      userId: customerId,
      orderId: orders[6].id,
      type: 'ORDER_CONFIRMATION',
      title: 'Order confirmed',
      message: `Order ${orders[6].orderNumber} is confirmed and being prepared.`,
      isRead: false,
      createdAt: daysAgo(3),
    },
  ];

  const counters: Row[] = [
    { key: 'order', value: 1008 },
    { key: 'invoice', value: 3 },
  ];

  const siteSettings: Row[] = [{ id: 1, data: defaultSiteSettings, updatedAt: new Date() }];

  return {
    users,
    addresses,
    categories,
    products,
    productImages,
    productOptions,
    orders,
    orderItems,
    orderStatusHistories,
    invoices,
    invoiceItems,
    invoiceRevisions,
    promotions,
    sessions: [],
    notifications,
    stockMovements: [],
    counters,
    siteSettings,
    mediaAssets: [],
  };
}

function getStore(): MockStore {
  if (!globalForPrisma.__bbMockStore) {
    globalForPrisma.__bbMockStore = createInitialStore();
  }
  return globalForPrisma.__bbMockStore;
}

function matchesCondition(val: any, cond: any): boolean {
  if (cond === undefined) return true;
  if (cond === null || typeof cond !== 'object' || cond instanceof Date) {
    if (val instanceof Date && cond instanceof Date) return val.getTime() === cond.getTime();
    return val === cond;
  }
  if ('equals' in cond && !matchesCondition(val, cond.equals)) return false;
  if ('in' in cond && Array.isArray(cond.in) && !cond.in.includes(val)) return false;
  if ('notIn' in cond && Array.isArray(cond.notIn) && cond.notIn.includes(val)) return false;
  if ('not' in cond) {
    if (cond.not === null && val === null) return false;
    if (cond.not !== null && typeof cond.not !== 'object' && val === cond.not) return false;
  }
  if ('contains' in cond) {
    const str = String(val ?? '');
    const needle = String(cond.contains ?? '');
    const hit =
      cond.mode === 'insensitive'
        ? str.toLowerCase().includes(needle.toLowerCase())
        : str.includes(needle);
    if (!hit) return false;
  }
  if ('lte' in cond) {
    const v = val instanceof Date ? val.getTime() : val;
    const c = cond.lte instanceof Date ? cond.lte.getTime() : cond.lte;
    if (!(v <= c)) return false;
  }
  if ('lt' in cond) {
    const v = val instanceof Date ? val.getTime() : val;
    const c = cond.lt instanceof Date ? cond.lt.getTime() : cond.lt;
    if (!(v < c)) return false;
  }
  if ('gte' in cond) {
    const v = val instanceof Date ? val.getTime() : val;
    const c = cond.gte instanceof Date ? cond.gte.getTime() : cond.gte;
    if (!(v >= c)) return false;
  }
  if ('gt' in cond) {
    const v = val instanceof Date ? val.getTime() : val;
    const c = cond.gt instanceof Date ? cond.gt.getTime() : cond.gt;
    if (!(v > c)) return false;
  }
  return true;
}

function getRelations(model: keyof MockStore, row: Row, store: MockStore): Record<string, any> {
  switch (model) {
    case 'categories':
      return {
        products: store.products.filter((p) => p.categoryId === row.id),
      };
    case 'products':
      return {
        category: store.categories.find((c) => c.id === row.categoryId) ?? null,
        images: store.productImages.filter((i) => i.productId === row.id),
        options: store.productOptions.filter((o) => o.productId === row.id),
        orderItems: store.orderItems.filter((i) => i.productId === row.id),
        invoiceItems: store.invoiceItems.filter((i) => i.productId === row.id),
        stockMovements: store.stockMovements.filter((m) => m.productId === row.id),
      };
    case 'users':
      return {
        addresses: store.addresses.filter((a) => a.userId === row.id),
        orders: store.orders.filter((o) => o.userId === row.id),
        sessions: store.sessions.filter((s) => s.userId === row.id),
        notifications: store.notifications.filter((n) => n.userId === row.id),
        invoices: store.invoices.filter((i) => i.customerId === row.id),
        createdInvoices: store.invoices.filter((i) => i.createdById === row.id),
      };
    case 'sessions':
      return {
        user: store.users.find((u) => u.id === row.userId) ?? null,
      };
    case 'notifications':
      return {
        user: store.users.find((u) => u.id === row.userId) ?? null,
        order: store.orders.find((o) => o.id === row.orderId) ?? null,
      };
    case 'orders':
      return {
        user: store.users.find((u) => u.id === row.userId) ?? null,
        items: store.orderItems.filter((i) => i.orderId === row.id),
        history: store.orderStatusHistories.filter((h) => h.orderId === row.id),
        invoices: store.invoices.filter((i) => i.orderId === row.id),
        movements: store.stockMovements.filter((m) => m.orderId === row.id),
        notifications: store.notifications.filter((n) => n.orderId === row.id),
      };
    case 'invoices':
      return {
        order: store.orders.find((o) => o.id === row.orderId) ?? null,
        customer: store.users.find((u) => u.id === row.customerId) ?? null,
        createdBy: store.users.find((u) => u.id === row.createdById) ?? null,
        items: store.invoiceItems.filter((i) => i.invoiceId === row.id),
        revisions: store.invoiceRevisions.filter((r) => r.invoiceId === row.id),
      };
    case 'stockMovements':
      return {
        product: store.products.find((p) => p.id === row.productId) ?? null,
        order: store.orders.find((o) => o.id === row.orderId) ?? null,
      };
    default:
      return {};
  }
}

function matchesWhere(model: keyof MockStore, row: Row, where: any, store: MockStore): boolean {
  if (!where) return true;
  for (const [key, val] of Object.entries(where)) {
    if (val === undefined) continue;
    if (key === 'OR' && Array.isArray(val)) {
      if (!val.some((sub) => matchesWhere(model, row, sub, store))) return false;
      continue;
    }
    if (key === 'AND' && Array.isArray(val)) {
      if (!val.every((sub) => matchesWhere(model, row, sub, store))) return false;
      continue;
    }
    if (key in row) {
      if (!matchesCondition(row[key], val)) return false;
      continue;
    }
    const rels = getRelations(model, row, store);
    if (key in rels) {
      const relVal = rels[key];
      if (Array.isArray(relVal) && val && typeof val === 'object') {
        const subModel =
          key === 'products'
            ? 'products'
            : key === 'items'
              ? model === 'invoices'
                ? 'invoiceItems'
                : 'orderItems'
              : (key as keyof MockStore);
        if ('some' in val && !relVal.some((r: Row) => matchesWhere(subModel, r, (val as any).some, store))) {
          return false;
        }
        if ('every' in val && !relVal.every((r: Row) => matchesWhere(subModel, r, (val as any).every, store))) {
          return false;
        }
        if ('none' in val && relVal.some((r: Row) => matchesWhere(subModel, r, (val as any).none, store))) {
          return false;
        }
      } else if (relVal && typeof val === 'object') {
        const targetModel =
          key === 'category'
            ? 'categories'
            : key === 'user' || key === 'customer' || key === 'createdBy'
              ? 'users'
              : key === 'order'
                ? 'orders'
                : key === 'product'
                  ? 'products'
                  : model;
        if (!matchesWhere(targetModel, relVal, val, store)) return false;
      } else if (relVal === null && val !== null) {
        return false;
      }
      continue;
    }
  }
  return true;
}

function sortRows(rows: Row[], orderBy: any): Row[] {
  if (!orderBy) return rows;
  const specs = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((a, b) => {
    for (const spec of specs) {
      for (const [field, dir] of Object.entries(spec)) {
        const av = a[field] instanceof Date ? a[field].getTime() : a[field];
        const bv = b[field] instanceof Date ? b[field].getTime() : b[field];
        if (av === bv) continue;
        if (av === null || av === undefined) return dir === 'asc' ? 1 : -1;
        if (bv === null || bv === undefined) return dir === 'asc' ? -1 : 1;
        if (av < bv) return dir === 'asc' ? -1 : 1;
        if (av > bv) return dir === 'asc' ? 1 : -1;
      }
    }
    return 0;
  });
}

function projectRow(model: keyof MockStore, row: Row | null, args: any, store: MockStore): any {
  if (!row) return null;
  const rels = getRelations(model, row, store);
  const out: Row = {};

  if (args?.select) {
    for (const [k, spec] of Object.entries(args.select)) {
      if (!spec) continue;
      if (k === '_count' && typeof spec === 'object' && (spec as any).select) {
        out._count = {};
        for (const [relName, enabled] of Object.entries((spec as any).select)) {
          if (enabled) {
            const arr = rels[relName];
            out._count[relName] = Array.isArray(arr) ? arr.length : 0;
          }
        }
      } else if (k in rels) {
        out[k] = resolveRelation(model, k, rels[k], spec, store);
      } else {
        out[k] = row[k];
      }
    }
    return out;
  }

  Object.assign(out, row);
  if (args?.include) {
    for (const [k, spec] of Object.entries(args.include)) {
      if (!spec) continue;
      if (k === '_count' && typeof spec === 'object' && (spec as any).select) {
        out._count = {};
        for (const [relName, enabled] of Object.entries((spec as any).select)) {
          if (enabled) {
            const arr = rels[relName];
            out._count[relName] = Array.isArray(arr) ? arr.length : 0;
          }
        }
      } else if (k in rels) {
        out[k] = resolveRelation(model, k, rels[k], spec, store);
      }
    }
  }
  return out;
}

function resolveRelation(parentModel: keyof MockStore, relName: string, relVal: any, spec: any, store: MockStore): any {
  if (relVal === null || relVal === undefined) return null;
  const relModel: keyof MockStore =
    relName === 'category'
      ? 'categories'
      : relName === 'images'
        ? 'productImages'
        : relName === 'options'
          ? 'productOptions'
          : relName === 'items'
            ? parentModel === 'invoices'
              ? 'invoiceItems'
              : 'orderItems'
            : relName === 'history'
              ? 'orderStatusHistories'
              : relName === 'revisions'
                ? 'invoiceRevisions'
                : relName === 'user' || relName === 'customer' || relName === 'createdBy'
                  ? 'users'
                  : relName === 'order'
                    ? 'orders'
                    : relName === 'product'
                      ? 'products'
                      : (relName as keyof MockStore);

  if (Array.isArray(relVal)) {
    let list = [...relVal];
    if (typeof spec === 'object') {
      if (spec.where) list = list.filter((r) => matchesWhere(relModel, r, spec.where, store));
      if (spec.orderBy) list = sortRows(list, spec.orderBy);
      if (typeof spec.skip === 'number') list = list.slice(spec.skip);
      if (typeof spec.take === 'number') list = list.slice(0, spec.take);
      return list.map((r) => projectRow(relModel, r, spec === true ? {} : spec, store));
    }
    return list;
  }
  if (typeof spec === 'object') {
    return projectRow(relModel, relVal, spec, store);
  }
  return relVal;
}

function applyMutationData(existing: Row, data: Row): Row {
  const next = { ...existing };
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    if (v && typeof v === 'object' && !(v instanceof Date) && !Array.isArray(v)) {
      if ('increment' in v) {
        next[k] = Number(next[k] ?? 0) + Number(v.increment);
        continue;
      }
      if ('decrement' in v) {
        next[k] = Number(next[k] ?? 0) - Number(v.decrement);
        continue;
      }
      if ('create' in v) continue;
    }
    next[k] = v;
  }
  if ('updatedAt' in next || existing.updatedAt) next.updatedAt = new Date();
  return next;
}

function createNestedChildren(parentModel: keyof MockStore, parentRow: Row, data: Row, store: MockStore) {
  const now = new Date();
  if (parentModel === 'products') {
    if (data.images?.create) {
      const arr = Array.isArray(data.images.create) ? data.images.create : [data.images.create];
      for (const item of arr) {
        store.productImages.push({ id: nextId('pimg'), productId: parentRow.id, sortOrder: 0, alt: null, ...item });
      }
    }
    if (data.options?.create) {
      const arr = Array.isArray(data.options.create) ? data.options.create : [data.options.create];
      for (const item of arr) {
        store.productOptions.push({ id: nextId('popt'), productId: parentRow.id, type: 'select', values: null, required: false, sortOrder: 0, ...item });
      }
    }
  }
  if (parentModel === 'orders') {
    if (data.items?.create) {
      const arr = Array.isArray(data.items.create) ? data.items.create : [data.items.create];
      for (const item of arr) {
        const productId = item.product?.connect?.id ?? item.productId ?? null;
        const clean = { ...item };
        delete clean.product;
        store.orderItems.push({ id: nextId('oi'), orderId: parentRow.id, productId, options: null, personalization: null, costPrice: null, ...clean });
      }
    }
    if (data.history?.create) {
      const arr = Array.isArray(data.history.create) ? data.history.create : [data.history.create];
      for (const item of arr) {
        store.orderStatusHistories.push({ id: nextId('osh'), orderId: parentRow.id, note: null, createdBy: null, createdAt: now, ...item });
      }
    }
  }
  if (parentModel === 'invoices' && data.items?.create) {
    const arr = Array.isArray(data.items.create) ? data.items.create : [data.items.create];
    for (const item of arr) {
      store.invoiceItems.push({ id: nextId('ii'), invoiceId: parentRow.id, productId: null, description: null, ...item });
    }
  }
}

function makeDelegate(model: keyof MockStore, store: MockStore) {
  const table = () => store[model];
  const idField = model === 'counters' ? 'key' : 'id';

  const defaultsFor = (data: Row): Row => {
    const now = new Date();
    const base: Row = { ...data };
    for (const k of Object.keys(base)) {
      if (base[k] && typeof base[k] === 'object' && !(base[k] instanceof Date) && !Array.isArray(base[k]) && 'create' in base[k]) {
        delete base[k];
      }
    }
    if (model !== 'counters' && !base.id) {
      base.id = model === 'siteSettings' ? 1 : nextId(model.slice(0, 4));
    }
    if (!base.createdAt && model !== 'productImages' && model !== 'productOptions' && model !== 'orderItems' && model !== 'invoiceItems' && model !== 'counters' && model !== 'siteSettings') {
      base.createdAt = now;
    }
    if (!base.updatedAt && ['users', 'addresses', 'categories', 'products', 'orders', 'invoices', 'siteSettings'].includes(model)) {
      base.updatedAt = now;
    }
    if (model === 'orders') {
      base.status ??= 'PENDING';
      base.paymentStatus ??= 'UNPAID';
      base.discount ??= 0;
      base.deliveryFee ??= 0;
      base.tax ??= 0;
      base.stockDeducted ??= false;
    }
    if (model === 'invoices') {
      base.paymentStatus ??= 'UNPAID';
      base.discount ??= 0;
      base.deliveryFee ??= 0;
      base.tax ??= 0;
      base.amountPaid ??= 0;
      base.issuedAt ??= now;
    }
    if (model === 'notifications') {
      base.isRead ??= false;
    }
    if (model === 'promotions') {
      base.isActive ??= true;
      base.minSubtotal ??= 0;
    }
    if (model === 'products') {
      base.isActive ??= true;
      base.isFeatured ??= false;
      base.isNewArrival ??= false;
      base.stock ??= 0;
    }
    if (model === 'categories') {
      base.isActive ??= true;
      base.sortOrder ??= 0;
    }
    if (model === 'addresses') {
      base.isDefault ??= false;
      base.label ??= 'Home';
    }
    return base;
  };

  return {
    async findMany(args: any = {}) {
      let rows = table().filter((r) => matchesWhere(model, r, args.where, store));
      if (args.orderBy) rows = sortRows(rows, args.orderBy);
      if (typeof args.skip === 'number') rows = rows.slice(args.skip);
      if (typeof args.take === 'number') rows = rows.slice(0, args.take);
      return rows.map((r) => projectRow(model, r, args, store));
    },
    async findFirst(args: any = {}) {
      let rows = table().filter((r) => matchesWhere(model, r, args.where, store));
      if (args.orderBy) rows = sortRows(rows, args.orderBy);
      return projectRow(model, rows[0] ?? null, args, store);
    },
    async findUnique(args: any = {}) {
      const row = table().find((r) => matchesWhere(model, r, args.where, store)) ?? null;
      return projectRow(model, row, args, store);
    },
    async count(args: any = {}) {
      return table().filter((r) => matchesWhere(model, r, args.where, store)).length;
    },
    async aggregate(args: any = {}) {
      const rows = table().filter((r) => matchesWhere(model, r, args.where, store));
      const res: Row = {};
      if (args._count) res._count = rows.length;
      if (args._sum) {
        res._sum = {};
        for (const [k, enabled] of Object.entries(args._sum)) {
          if (enabled) res._sum[k] = rows.reduce((s, r) => s + Number(r[k] ?? 0), 0);
        }
      }
      return res;
    },
    async groupBy(args: any = {}) {
      const rows = table().filter((r) => matchesWhere(model, r, args.where, store));
      const byFields: string[] = Array.isArray(args.by) ? args.by : [args.by];
      const map = new Map<string, { keys: Row; count: number }>();
      for (const r of rows) {
        const keyObj: Row = {};
        for (const f of byFields) keyObj[f] = r[f];
        const sig = JSON.stringify(keyObj);
        const cur = map.get(sig) ?? { keys: keyObj, count: 0 };
        cur.count += 1;
        map.set(sig, cur);
      }
      return Array.from(map.values()).map((g) => ({ ...g.keys, _count: g.count }));
    },
    async create(args: any) {
      const row = defaultsFor(args.data ?? {});
      table().push(row);
      createNestedChildren(model, row, args.data ?? {}, store);
      return projectRow(model, row, args, store);
    },
    async createMany(args: any) {
      const list = Array.isArray(args.data) ? args.data : [args.data];
      for (const item of list) {
        table().push(defaultsFor(item));
      }
      return { count: list.length };
    },
    async update(args: any) {
      const idx = table().findIndex((r) => matchesWhere(model, r, args.where, store));
      if (idx === -1) throw new Error(`Record not found in ${model}`);
      const updated = applyMutationData(table()[idx], args.data ?? {});
      table()[idx] = updated;
      createNestedChildren(model, updated, args.data ?? {}, store);
      return projectRow(model, updated, args, store);
    },
    async updateMany(args: any) {
      let count = 0;
      const list = table();
      for (let i = 0; i < list.length; i++) {
        if (matchesWhere(model, list[i], args.where, store)) {
          list[i] = applyMutationData(list[i], args.data ?? {});
          count++;
        }
      }
      return { count };
    },
    async upsert(args: any) {
      const idx = table().findIndex((r) => matchesWhere(model, r, args.where, store));
      if (idx !== -1) {
        const updated = applyMutationData(table()[idx], args.update ?? {});
        table()[idx] = updated;
        return projectRow(model, updated, args, store);
      }
      const created = defaultsFor(args.create ?? {});
      if (args.where?.[idField] !== undefined && created[idField] === undefined) {
        created[idField] = args.where[idField];
      }
      table().push(created);
      return projectRow(model, created, args, store);
    },
    async delete(args: any) {
      const idx = table().findIndex((r) => matchesWhere(model, r, args.where, store));
      if (idx === -1) throw new Error(`Record not found in ${model}`);
      const [removed] = table().splice(idx, 1);
      return projectRow(model, removed, args, store);
    },
    async deleteMany(args: any = {}) {
      const list = table();
      const kept = list.filter((r) => !matchesWhere(model, r, args.where, store));
      const count = list.length - kept.length;
      store[model] = kept as any;
      return { count };
    },
  };
}

function getMockPrisma(): PrismaClient {
  if (globalForPrisma.__bbMockPrisma) return globalForPrisma.__bbMockPrisma;
  const store = getStore();
  const client: Record<string, any> = {
    user: makeDelegate('users', store),
    address: makeDelegate('addresses', store),
    category: makeDelegate('categories', store),
    product: makeDelegate('products', store),
    productImage: makeDelegate('productImages', store),
    productOption: makeDelegate('productOptions', store),
    order: makeDelegate('orders', store),
    orderItem: makeDelegate('orderItems', store),
    orderStatusHistory: makeDelegate('orderStatusHistories', store),
    invoice: makeDelegate('invoices', store),
    invoiceItem: makeDelegate('invoiceItems', store),
    invoiceRevision: makeDelegate('invoiceRevisions', store),
    promotion: makeDelegate('promotions', store),
    session: makeDelegate('sessions', store),
    notification: makeDelegate('notifications', store),
    stockMovement: makeDelegate('stockMovements', store),
    counter: makeDelegate('counters', store),
    siteSetting: makeDelegate('siteSettings', store),
    mediaAsset: makeDelegate('mediaAssets', store),
    $connect: async () => undefined,
    $disconnect: async () => undefined,
  };
  client.$transaction = async (fn: any) => {
    if (typeof fn === 'function') return fn(client);
    if (Array.isArray(fn)) return Promise.all(fn);
    return undefined;
  };
  globalForPrisma.__bbMockPrisma = client as unknown as PrismaClient;
  return globalForPrisma.__bbMockPrisma;
}

/**
 * The in-memory demo store is an explicit local-only convenience. It must never be used
 * implicitly for authentication: sessions live in process memory, so a serverless
 * deployment (or a process restart) would accept a login and then lose the session.
 */
function mockAllowed(): boolean {
  return process.env.BB_ALLOW_MOCK === '1' && process.env.NODE_ENV !== 'production';
}

const DATABASE_REQUIRED_MESSAGE =
  'Database is not configured. Set DATABASE_URL to a reachable PostgreSQL database. ' +
  'Admin authentication requires persistent database sessions.';

function createUnavailablePrisma(): PrismaClient {
  const fail = () => {
    throw new Error(DATABASE_REQUIRED_MESSAGE);
  };
  const delegate = new Proxy(fail, {
    get(_target, prop) {
      if (prop === 'then') return undefined;
      return fail;
    },
    apply() {
      fail();
    },
  });
  return new Proxy({} as PrismaClient, {
    get(_target, prop) {
      if (prop === 'then') return undefined;
      if (prop === '$connect' || prop === '$disconnect' || prop === '$on') {
        return async () => undefined;
      }
      if (prop === '$transaction') return fail;
      return delegate;
    },
  });
}

function createDevFallbackProxy(realClient: PrismaClient): PrismaClient {
  const wrapDelegate = (modelName: string, realDelegate: any) => {
    if (!realDelegate || (typeof realDelegate !== 'object' && typeof realDelegate !== 'function')) {
      return realDelegate;
    }
    return new Proxy(realDelegate, {
      get(target, prop, receiver) {
        if (globalForPrisma.__bbUseMock) {
          const mockClient = getMockPrisma() as any;
          return mockClient[modelName]?.[prop];
        }
        const value = Reflect.get(target, prop, receiver);
        if (typeof value !== 'function') return value;
        return async (...args: any[]) => {
          if (globalForPrisma.__bbUseMock) {
            const mockClient = getMockPrisma() as any;
            return mockClient[modelName][prop](...args);
          }
          try {
            return await value.apply(target, args);
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            const name = error && typeof error === 'object' && 'name' in error ? String((error as any).name) : '';
            if (
              name === 'PrismaClientInitializationError' ||
              msg.includes("Can't reach database server") ||
              msg.includes('ECONNREFUSED')
            ) {
              console.warn('[db] Local DB unreachable with BB_ALLOW_MOCK=1 — using in-memory demo store for preview.');
              globalForPrisma.__bbUseMock = true;
              const mockClient = getMockPrisma() as any;
              return mockClient[modelName][prop](...args);
            }
            throw error;
          }
        };
      },
    });
  };

  return new Proxy(realClient, {
    get(target, prop, receiver) {
      if (prop === 'then') return undefined;
      if (globalForPrisma.__bbUseMock) {
        const mockClient = getMockPrisma() as any;
        return mockClient[prop];
      }
      const value = Reflect.get(target, prop, receiver);
      if (prop === '$transaction' && typeof value === 'function') {
        return async (fnOrOps: any, ...rest: any[]) => {
          if (globalForPrisma.__bbUseMock) {
            return (getMockPrisma() as any).$transaction(fnOrOps, ...rest);
          }
          try {
            return await value.apply(target, [fnOrOps, ...rest]);
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            const name = error && typeof error === 'object' && 'name' in error ? String((error as any).name) : '';
            if (name === 'PrismaClientInitializationError' || msg.includes("Can't reach database server")) {
              globalForPrisma.__bbUseMock = true;
              return (getMockPrisma() as any).$transaction(fnOrOps, ...rest);
            }
            throw error;
          }
        };
      }
      if (typeof prop === 'string' && !prop.startsWith('$') && value && typeof value === 'object') {
        return wrapDelegate(prop, value);
      }
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

function initPrisma(): PrismaClient {
  if (!process.env.DATABASE_URL) {
    if (mockAllowed()) {
      console.warn('[db] BB_ALLOW_MOCK=1 (development only) — using the in-memory demo store.');
      globalForPrisma.__bbUseMock = true;
      return getMockPrisma();
    }
    console.error(`[db] ${DATABASE_REQUIRED_MESSAGE}`);
    return createUnavailablePrisma();
  }

  try {
    const client = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });
    if (mockAllowed()) {
      return createDevFallbackProxy(client);
    }
    return client;
  } catch (error) {
    if (mockAllowed()) {
      console.warn('[db] Prisma failed to initialise (development mock enabled) — using the in-memory demo store.');
      globalForPrisma.__bbUseMock = true;
      return getMockPrisma();
    }
    console.error('[db] Prisma Client failed to initialise.', error instanceof Error ? error.message : error);
    return createUnavailablePrisma();
  }
}

export const prisma = globalForPrisma.prisma ?? initPrisma();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
