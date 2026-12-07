import { PrismaClient, type OrderStatus, type PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';

// Load .env when the seed is run directly through tsx (Prisma CLI loads it automatically).
try {
  process.loadEnvFile();
} catch {
  // .env is optional; defaults are used below.
}

const prisma = new PrismaClient();

const img = (name: string) => `/images/${name}.jpg`;
const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const token = () => randomBytes(24).toString('hex');

const settings = {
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

const categoryData = [
  { name: 'Balloon Bouquets', slug: 'balloon-bouquets', description: 'Floating helium bouquets, confetti bobo balloons, and sculptural clusters styled for unforgettable entrances.', image: '/images/studio/balloon-bouquets.jpg', sortOrder: 1 },
  { name: 'Premium Gift Boxes', slug: 'premium-gift-boxes', description: 'Velvet-ribbon hampers layered with artisan sweets, scented candles, and curated keepsakes.', image: '/images/studio/premium-gift-boxes.jpg', sortOrder: 2 },
  { name: 'Birthday Gifts', slug: 'birthday-gifts', description: 'Joyful birthday bundles combining balloons, blooms, and decadent treats made to celebrate another year.', image: '/images/studio/surprise-gifting.jpg', sortOrder: 3 },
  { name: 'Surprise Gifts', slug: 'surprise-gifts', description: 'Show-stopping reveal crates and thoughtful doorstep deliveries crafted to spark genuine delight.', image: '/images/pink-gift.jpg', sortOrder: 4 },
  { name: 'Personalized Gifts', slug: 'personalized-gifts', description: 'Custom names, gold-foil monograms, and handwritten wax-sealed notes tailored to one person alone.', image: '/images/studio/personalized-gifts.jpg', sortOrder: 5 },
  { name: 'Flower & Gift Combos', slug: 'flower-gift-combos', description: 'Hand-arranged rose hatboxes paired with luxury gift parcels and delicate ribbons.', image: '/images/studio/flower-gift-combos.jpg', sortOrder: 6 },
  { name: 'Cute Accessories', slug: 'cute-accessories', description: 'Fine gold-tone charms, velvet pouches, and dainty add-ons that complete any gift moment.', image: '/images/necklace.jpg', sortOrder: 7 },
  { name: 'Special Occasion Gifts', slug: 'special-occasion-gifts', description: 'Refined hampers for anniversaries, graduations, baby welcomes, and milestone thank-yous.', image: '/images/studio/hero-gift-balloon.jpg', sortOrder: 8 },
];

type OptionSeed = { name: string; type?: 'select' | 'text'; values?: string; required?: boolean };
const wrap: OptionSeed[] = [
  { name: 'Gift wrap', values: 'Classic,Signature,Luxe', required: true },
  { name: 'Personalisation', type: 'text' },
];
const flowerOpts: OptionSeed[] = [
  { name: 'Bloom size', values: 'Petite,Signature,Grand', required: true },
  { name: 'Gift wrap', values: 'Classic,Signature,Luxe' },
];
const balloonOpts: OptionSeed[] = [
  { name: 'Balloon palette', values: 'Blush,Ivory,Sage,Champagne Gold', required: true },
  { name: 'Custom balloon message', type: 'text' },
];
const personalisedOpts: OptionSeed[] = [
  { name: 'Name or initials', type: 'text', required: true },
  { name: 'Gift wrap', values: 'Signature,Luxe' },
];
const occasionOpts: OptionSeed[] = [
  { name: 'Occasion tag', values: 'Celebration,Thank You,Congratulations,Executive', required: true },
  { name: 'Gift wrap', values: 'Signature,Luxe' },
];
const boxOpts: OptionSeed[] = [
  { name: 'Gift wrap', values: 'Signature,Luxe', required: true },
  { name: 'Ribbon colour', values: 'Blush,Gold,Ivory,Noir', required: true },
];

const productData = [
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

async function main() {
  console.log('Resetting demo data…');
  await prisma.invoiceRevision.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.orderStatusHistory.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productOption.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.promotion.deleteMany();
  await prisma.counter.deleteMany();
  await prisma.siteSetting.deleteMany();

  await prisma.siteSetting.create({ data: { id: 1, data: settings } });

  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer@123';

  const admin = await prisma.user.create({
    data: {
      name: 'Bubble & Bloom Admin',
      email: process.env.ADMIN_EMAIL || 'admin@bubbleandbloom.lk',
      phone: '94770000000',
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: 'ADMIN',
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'Amara Perera',
      email: 'amara@example.com',
      phone: '94771234567',
      whatsapp: '94771234567',
      passwordHash: await bcrypt.hash(customerPassword, 12),
      role: 'CUSTOMER',
      notes: 'Prefers blush and gold palettes. Repeat anniversary client.',
    },
  });

  const guestCustomer = await prisma.user.create({
    data: {
      name: 'Nethmi Fernando',
      email: 'nethmi@example.com',
      phone: '94776543210',
      whatsapp: '94776543210',
      role: 'CUSTOMER',
      notes: 'Corporate gifting contact.',
    },
  });

  await prisma.address.createMany({
    data: [
      { userId: customer.id, label: 'Home', line1: '12 Rosmead Place', city: 'Colombo 07', district: 'Colombo', phone: '94771234567', isDefault: true },
      { userId: customer.id, label: 'Office', line1: 'Level 4, 88 Galle Road', line2: 'Kollupitiya', city: 'Colombo 03', district: 'Colombo', phone: '94771234567' },
      { userId: guestCustomer.id, label: 'Office', line1: '25 Park Street', city: 'Colombo 02', district: 'Colombo', phone: '94776543210', isDefault: true },
    ],
  });

  const categories = new Map<string, string>();
  for (const category of categoryData) {
    const created = await prisma.category.create({
      data: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        image: category.image,
        sortOrder: category.sortOrder,
      },
    });
    categories.set(category.slug, created.id);
  }

  const products = new Map<string, { id: string; name: string; price: number; cost: number }>();
  for (const [index, product] of productData.entries()) {
    const created = await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        sku: `BB-${String(index + 1).padStart(3, '0')}`,
        shortDescription: product.short,
        description: product.description,
        categoryId: categories.get(product.category)!,
        price: product.price,
        costPrice: product.cost,
        stock: product.stock,
        isFeatured: product.featured,
        isNewArrival: product.isNew,
        images: {
          create: product.images.map((image, imageIndex) => ({
            url: image.startsWith('/') ? image : img(image),
            alt: product.name,
            sortOrder: imageIndex,
          })),
        },
        options: {
          create: product.options.map((option, optionIndex) => ({
            name: option.name,
            type: option.type || 'select',
            values: option.values || null,
            required: option.required || false,
            sortOrder: optionIndex,
          })),
        },
      },
    });
    products.set(product.slug, { id: created.id, name: created.name, price: created.price, cost: created.costPrice || 0 });
  }

  await prisma.promotion.createMany({
    data: [
      { code: 'BLOOM10', type: 'PERCENT', value: 10, minSubtotal: 500000, isActive: true },
      { code: 'GIFT500', type: 'FIXED', value: 50000, minSubtotal: 1000000, isActive: true },
    ],
  });

  const orderSeeds: {
    customer: 'customer' | 'guest';
    items: { slug: string; qty: number }[];
    status: OrderStatus;
    payment: PaymentStatus;
    days: number;
    method: string;
    note?: string;
  }[] = [
    { customer: 'customer', items: [{ slug: 'golden-hour-gift-set', qty: 1 }, { slug: 'petite-bloom-box', qty: 1 }], status: 'DELIVERED', payment: 'PAID', days: 150, method: 'Card on Delivery' },
    { customer: 'guest', items: [{ slug: 'blush-rose-gift-combo', qty: 1 }], status: 'DELIVERED', payment: 'PAID', days: 120, method: 'Bank Transfer' },
    { customer: 'customer', items: [{ slug: 'blush-balloon-cloud', qty: 1 }], status: 'CANCELLED', payment: 'UNPAID', days: 90, method: 'Cash on Delivery', note: 'Customer rescheduled the celebration.' },
    { customer: 'guest', items: [{ slug: 'corporate-concierge-hamper', qty: 1 }], status: 'DELIVERED', payment: 'PAID', days: 60, method: 'Bank Transfer' },
    { customer: 'customer', items: [{ slug: 'everlasting-bloom-basket', qty: 2 }], status: 'DISPATCHED', payment: 'PARTIAL', days: 30, method: 'Bank Transfer' },
    { customer: 'guest', items: [{ slug: 'pastel-celebration-bundle', qty: 1 }, { slug: 'mini-surprise-box', qty: 1 }], status: 'PREPARING', payment: 'UNPAID', days: 12, method: 'Cash on Delivery' },
    { customer: 'customer', items: [{ slug: 'crimson-rose-arrangement', qty: 1 }], status: 'CONFIRMED', payment: 'UNPAID', days: 4, method: 'Cash on Delivery' },
    { customer: 'guest', items: [{ slug: 'monogram-keepsake-box', qty: 1 }], status: 'PENDING', payment: 'UNPAID', days: 1, method: 'Cash on Delivery' },
  ];

  const createdOrders: { id: string; orderNumber: string; total: number; customerName: string; phone: string; items: { name: string; quantity: number; unitPrice: number; lineTotal: number }[] }[] = [];
  const customerNames = { customer: customer.name, guest: guestCustomer.name };
  const customerPhones = { customer: customer.phone!, guest: guestCustomer.phone! };
  const userIds = { customer: customer.id, guest: guestCustomer.id };
  const statuses: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_DELIVERY', 'DISPATCHED', 'DELIVERED'];

  for (const [index, seed] of orderSeeds.entries()) {
    const items = seed.items.map((item) => {
      const product = products.get(item.slug)!;
      return {
        productId: product.id,
        name: product.name,
        unitPrice: product.price,
        costPrice: product.cost,
        quantity: item.qty,
        lineTotal: product.price * item.qty,
      };
    });
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const deliveryFee = subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
    const total = subtotal + deliveryFee;
    const createdAt = daysAgo(seed.days);
    const orderNumber = `BB-${new Date().getFullYear()}-${String(1001 + index)}`;
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: userIds[seed.customer],
        customerName: customerNames[seed.customer],
        customerEmail: seed.customer === 'customer' ? 'amara@example.com' : 'nethmi@example.com',
        customerPhone: customerPhones[seed.customer],
        customerWhatsapp: customerPhones[seed.customer],
        recipientName: customerNames[seed.customer],
        recipientPhone: customerPhones[seed.customer],
        addressLine1: seed.customer === 'customer' ? '12 Rosmead Place' : '25 Park Street',
        city: seed.customer === 'customer' ? 'Colombo 07' : 'Colombo 02',
        district: 'Colombo',
        deliveryDate: new Date(createdAt.getTime() + 3 * 24 * 60 * 60 * 1000),
        giftMessage: 'Wishing you a beautiful celebration. With love, Bubble & Bloom.',
        subtotal,
        deliveryFee,
        total,
        status: seed.status,
        paymentStatus: seed.payment,
        paymentMethod: seed.method,
        notes: seed.note || null,
        stockDeducted: seed.status !== 'PENDING' && seed.status !== 'CANCELLED',
        publicToken: token(),
        createdAt,
        items: {
          create: items.map((item) => ({
            ...item,
            options: [{ name: 'Gift wrap', value: 'Signature' }],
          })),
        },
        history: {
          create: (seed.status === 'CANCELLED' ? ['PENDING', 'CONFIRMED', 'CANCELLED'] : statuses.slice(0, statuses.indexOf(seed.status) + 1)).map(
            (status, statusIndex) => ({
              status: status as OrderStatus,
              note: status === 'PENDING' ? 'Order placed' : `Status changed to ${status.toLowerCase().replaceAll('_', ' ')}`,
              createdBy: 'Bubble & Bloom Admin',
              createdAt: new Date(createdAt.getTime() + statusIndex * 8 * 60 * 60 * 1000),
            }),
          ),
        },
      },
    });
    createdOrders.push({ id: order.id, orderNumber, total, customerName: order.customerName, phone: order.customerPhone, items });
  }

  const invoice1 = await prisma.invoice.create({
    data: {
      invoiceNumber: `BB-INV-${new Date().getFullYear()}-0001`,
      orderId: createdOrders[0].id,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone!,
      customerEmail: customer.email,
      customerAddress: '12 Rosmead Place, Colombo 07',
      subtotal: createdOrders[0].total,
      total: createdOrders[0].total,
      amountPaid: createdOrders[0].total,
      paymentStatus: 'PAID',
      paymentMethod: 'Card on Delivery',
      footerNote: settings.invoiceFooter,
      publicToken: token(),
      createdById: admin.id,
      issuedAt: daysAgo(148),
      items: {
        create: createdOrders[0].items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
        })),
      },
    },
  });

  await prisma.invoice.create({
    data: {
      invoiceNumber: `BB-INV-${new Date().getFullYear()}-0002`,
      orderId: createdOrders[4].id,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone!,
      customerEmail: customer.email,
      customerAddress: '12 Rosmead Place, Colombo 07',
      subtotal: createdOrders[4].total,
      total: createdOrders[4].total,
      amountPaid: Math.round(createdOrders[4].total * 0.4),
      paymentStatus: 'PARTIAL',
      paymentMethod: 'Bank Transfer',
      notes: 'Balance due on delivery.',
      footerNote: settings.invoiceFooter,
      publicToken: token(),
      createdById: admin.id,
      issuedAt: daysAgo(28),
      items: {
        create: createdOrders[4].items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
        })),
      },
    },
  });

  await prisma.invoice.create({
    data: {
      invoiceNumber: `BB-INV-${new Date().getFullYear()}-0003`,
      customerId: guestCustomer.id,
      customerName: guestCustomer.name,
      customerPhone: guestCustomer.phone!,
      customerEmail: guestCustomer.email,
      customerAddress: '25 Park Street, Colombo 02',
      subtotal: 1280000,
      discount: 80000,
      deliveryFee: 45000,
      total: 1245000,
      amountPaid: 0,
      paymentStatus: 'UNPAID',
      paymentMethod: 'Bank Transfer',
      notes: 'Custom corporate order — 12 desk hampers.',
      footerNote: settings.invoiceFooter,
      publicToken: token(),
      createdById: admin.id,
      issuedAt: daysAgo(9),
      items: {
        create: [
          { name: 'Custom desk hamper', description: 'Noir box, gold ribbon, branded card', quantity: 10, unitPrice: 110000, lineTotal: 1100000 },
          { name: 'Hand-tied bloom posy', description: 'Ivory and sage palette', quantity: 6, unitPrice: 30000, lineTotal: 180000 },
        ],
      },
    },
  });

  await prisma.invoiceRevision.create({
    data: {
      invoiceId: invoice1.id,
      snapshot: {
        invoiceNumber: invoice1.invoiceNumber,
        customerName: invoice1.customerName,
        total: invoice1.total - 45000,
        note: 'Original invoice before delivery adjustment',
        items: createdOrders[0].items,
      },
      editedById: admin.id,
      createdAt: daysAgo(147),
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: customer.id,
        orderId: createdOrders[0].id,
        type: 'ORDER_STATUS',
        title: 'Order delivered',
        message: `Order ${createdOrders[0].orderNumber} has been delivered. We hope it brought a little joy.`,
        isRead: true,
        createdAt: daysAgo(147),
      },
      {
        userId: customer.id,
        orderId: createdOrders[4].id,
        type: 'ORDER_STATUS',
        title: 'Order dispatched',
        message: `Order ${createdOrders[4].orderNumber} is on its way.`,
        createdAt: daysAgo(29),
      },
      {
        userId: customer.id,
        orderId: createdOrders[6].id,
        type: 'ORDER_CONFIRMATION',
        title: 'Order confirmed',
        message: `Order ${createdOrders[6].orderNumber} is confirmed and being prepared.`,
        createdAt: daysAgo(3),
      },
    ],
  });

  await prisma.counter.createMany({
    data: [
      { key: 'order', value: 1008 },
      { key: 'invoice', value: 3 },
    ],
  });

  console.log('Seed complete.');
  console.log(`Admin: ${process.env.ADMIN_EMAIL || 'admin@bubbleandbloom.lk'} / ${adminPassword}`);
  console.log(`Customer: amara@example.com / ${customerPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
