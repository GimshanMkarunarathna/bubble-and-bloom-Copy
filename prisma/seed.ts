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
  tagline: 'Where Creativity Blooms',
  logoUrl: '',
  contactPhone: '+94 77 123 4567',
  whatsappNumber: '94771234567',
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
  seasonalEnabled: true,
  seasonalTheme: 'christmas',
  seasonalStart: '11-15',
  seasonalEnd: '01-06',
  seasonalGreeting: 'Christmas at Bubble & Bloom',
  seasonalMessage: 'Order by 18 December for delivery before Christmas',
  stockPolicy: 'on_confirm',
};

const categoryData = [
  { name: 'Birthday Gifts', slug: 'birthday-gifts', description: 'Joyful, thoughtful gifts for another year of wonderful.', image: img('balloons'), sortOrder: 1 },
  { name: 'Anniversary Gifts', slug: 'anniversary-gifts', description: 'Quietly romantic pieces for the moments worth marking.', image: img('necklace'), sortOrder: 2 },
  { name: "Valentine's Gifts", slug: 'valentines-gifts', description: 'Soft gestures and lasting keepsakes for the one you love.', image: img('red-roses'), sortOrder: 3 },
  { name: 'Wedding Gifts', slug: 'wedding-gifts', description: 'Elegant gifting for the beginning of a beautiful chapter.', image: img('wedding-aisle'), sortOrder: 4 },
  { name: 'Graduation Gifts', slug: 'graduation-gifts', description: 'Celebrate the milestone with something made to remember.', image: img('person-gift'), sortOrder: 5 },
  { name: 'Baby Shower Gifts', slug: 'baby-shower-gifts', description: 'Gentle, keepsake gifts for the smallest new arrival.', image: img('heart-flowers'), sortOrder: 6 },
  { name: 'Corporate Gifts', slug: 'corporate-gifts', description: 'Considered gifting that carries your brand beautifully.', image: img('banquet'), sortOrder: 7 },
  { name: 'Personalized Gifts', slug: 'personalized-gifts', description: 'Made personal, down to the last considered detail.', image: img('kraft-gift'), sortOrder: 8 },
  { name: 'Balloon Arrangements', slug: 'balloon-arrangements', description: 'Sculptural balloons for celebrations big and small.', image: img('balloons'), sortOrder: 9 },
  { name: 'Custom Gift Boxes', slug: 'custom-gift-boxes', description: 'Curated boxes, styled to your palette and your story.', image: img('pink-gift'), sortOrder: 10 },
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
  { name: 'Balloon palette', values: 'Blush,Ivory,Sage,Gold', required: true },
  { name: 'Personalisation', type: 'text' },
];
const personalisedOpts: OptionSeed[] = [
  { name: 'Personalisation', type: 'text', required: true },
  { name: 'Gift wrap', values: 'Classic,Signature,Luxe' },
];
const corporateOpts: OptionSeed[] = [
  { name: 'Branding', values: 'No branding,Subtle logo,Full branding', required: true },
  { name: 'Delivery window', values: 'Morning,Afternoon,Evening' },
];
const boxOpts: OptionSeed[] = [
  { name: 'Gift wrap', values: 'Signature,Luxe', required: true },
  { name: 'Ribbon colour', values: 'Blush,Gold,Ivory,Noir', required: true },
];
const weddingOpts: OptionSeed[] = [
  { name: 'Gift wrap', values: 'Signature,Luxe', required: true },
  { name: 'Card message', type: 'text' },
];
const babyOpts: OptionSeed[] = [
  { name: 'Gift wrap', values: 'Classic,Signature,Luxe' },
  { name: 'Personalisation', type: 'text' },
];

const productData = [
  {
    name: 'Blush Balloon Cloud', slug: 'blush-balloon-cloud', category: 'balloon-arrangements',
    price: 850000, cost: 420000, stock: 12, featured: true, isNew: false,
    short: 'A soft, sculptural balloon cloud finished with hand-tied florals.',
    description: 'A floating arrangement of blush, ivory and gold balloons, finished with delicate floral details and a hand-tied ribbon. Designed to make an entrance and photographed beautifully.',
    images: ['balloons'], options: balloonOpts,
  },
  {
    name: 'Petite Bloom Box', slug: 'petite-bloom-box', category: 'birthday-gifts',
    price: 690000, cost: 320000, stock: 18, featured: true, isNew: false,
    short: 'A petite hat box of everlasting blooms in a soft seasonal palette.',
    description: 'An elegant hat box filled with premium artificial blooms, arranged by hand and finished with a satin ribbon. A thoughtful gesture that stays beautiful long after the day.',
    images: ['story-bouquet', 'pink-gift', 'yellow-flowers'], options: flowerOpts,
  },
  {
    name: 'Golden Hour Gift Set', slug: 'golden-hour-gift-set', category: 'anniversary-gifts',
    price: 1450000, cost: 780000, stock: 8, featured: true, isNew: false,
    short: 'A golden-hour palette of keepsakes, wrapped in our signature box.',
    description: 'A curated anniversary set in warm gold and blush tones. Includes a keepsake jewellery piece, a hand-poured candle and a personalised card, presented in our signature gift box.',
    images: ['pink-gift', 'necklace', 'black-gifts'], options: wrap,
  },
  {
    name: 'Crimson Rose Arrangement', slug: 'crimson-rose-arrangement', category: 'valentines-gifts',
    price: 1120000, cost: 500000, stock: 15, featured: true, isNew: false,
    short: 'Deep crimson roses, arranged with quiet drama.',
    description: 'A rich arrangement of crimson roses and seasonal foliage, hand-tied and wrapped in ivory paper. Made for declarations, anniversaries and moments that deserve drama.',
    images: ['red-roses', 'story-bouquet'], options: wrap,
  },
  {
    name: 'Forever Yours Keepsake', slug: 'forever-yours-keepsake', category: 'valentines-gifts',
    price: 1890000, cost: 950000, stock: 6, featured: false, isNew: false,
    short: 'A keepsake gift box designed to be remembered.',
    description: 'A romantic keepsake box with a fine gold-tone necklace, a miniature floral arrangement and a hand-written note. A lasting gesture for the one who holds your heart.',
    images: ['heart-flowers', 'necklace'], options: wrap,
  },
  {
    name: 'The Wedding Atelier Box', slug: 'the-wedding-atelier-box', category: 'wedding-gifts',
    price: 2450000, cost: 1200000, stock: 4, featured: true, isNew: false,
    short: 'A considered wedding gift, styled for the occasion.',
    description: 'Our most generous wedding gift: a luxe keepsake box with artisan home pieces, a champagne accessory and a personalised card. Beautifully presented for the newlyweds.',
    images: ['wedding-aisle', 'wedding-table', 'wedding-rings'], options: weddingOpts,
  },
  {
    name: 'Bridal Morning Gift', slug: 'bridal-morning-gift', category: 'wedding-gifts',
    price: 1675000, cost: 800000, stock: 7, featured: false, isNew: false,
    short: 'A quiet luxury gift for the morning of the wedding.',
    description: 'A serene gift set for the bride or bridal party: silk accessories, a delicate floral keepsake and a handwritten note, wrapped in ivory and gold.',
    images: ['wedding-rings', 'story-bouquet'], options: weddingOpts,
  },
  {
    name: 'Milestone Graduate Set', slug: 'milestone-graduate-set', category: 'graduation-gifts',
    price: 1200000, cost: 600000, stock: 10, featured: false, isNew: true,
    short: 'A celebratory gift for the next chapter.',
    description: 'A personalised graduation set with a keepsake pen, a small floral arrangement and a card made for the milestone. Thoughtful, useful and beautifully presented.',
    images: ['person-gift', 'kraft-gift'], options: personalisedOpts,
  },
  {
    name: 'Little Wonder Baby Box', slug: 'little-wonder-baby-box', category: 'baby-shower-gifts',
    price: 975000, cost: 450000, stock: 9, featured: false, isNew: true,
    short: 'A gentle welcome for the smallest new arrival.',
    description: 'A soft baby gift box with a cotton keepsake, a plush companion and a hand-tied floral detail. Personalised with the baby\'s name on the gift card.',
    images: ['heart-flowers', 'kraft-gift', 'story-bouquet'], options: babyOpts,
  },
  {
    name: 'Corporate Concierge Hamper', slug: 'corporate-concierge-hamper', category: 'corporate-gifts',
    price: 3200000, cost: 1800000, stock: 5, featured: true, isNew: false,
    short: 'A generous corporate hamper with your brand, considered.',
    description: 'A premium hamper of artisan treats and desk keepsakes, presented in a noir gift box with gold detailing. Branding can be added to the box and card.',
    images: ['black-gifts', 'banquet'], options: corporateOpts,
  },
  {
    name: 'Executive Thank-You Crate', slug: 'executive-thank-you-crate', category: 'corporate-gifts',
    price: 2150000, cost: 1100000, stock: 8, featured: false, isNew: false,
    short: 'A refined thank-you for clients and colleagues.',
    description: 'A hand-finished crate of gourmet treats and a small desk object, wrapped in our signature palette. A graceful way to say thank you.',
    images: ['person-gift', 'black-gifts', 'kraft-gift'], options: corporateOpts,
  },
  {
    name: 'Monogram Keepsake Box', slug: 'monogram-keepsake-box', category: 'personalized-gifts',
    price: 1550000, cost: 700000, stock: 11, featured: true, isNew: false,
    short: 'A personalised keepsake box, monogrammed by hand.',
    description: 'A keepsake box monogrammed with your initials, filled with a candle, a small floral detail and a personalised note. Made to be kept.',
    images: ['kraft-gift', 'pink-gift'], options: personalisedOpts,
  },
  {
    name: 'Bespoke Name Gift', slug: 'bespoke-name-gift', category: 'personalized-gifts',
    price: 790000, cost: 300000, stock: 20, featured: false, isNew: true,
    short: 'Their name, beautifully styled in a small gift box.',
    description: 'A petite personalised gift with a name or short message styled in our studio. Choose the palette and we will make it feel entirely theirs.',
    images: ['pink-gift', 'person-gift'], options: personalisedOpts,
  },
  {
    name: 'Champagne Balloon Arch', slug: 'champagne-balloon-arch', category: 'balloon-arrangements',
    price: 1950000, cost: 900000, stock: 7, featured: true, isNew: false,
    short: 'A statement balloon arch for celebrations with presence.',
    description: 'A sculptural balloon arch in champagne, ivory and gold, styled on site for birthdays, engagements and brand moments. Installation available within Colombo.',
    images: ['balloons'], options: balloonOpts,
  },
  {
    name: 'Pastel Celebration Bundle', slug: 'pastel-celebration-bundle', category: 'birthday-gifts',
    price: 1390000, cost: 650000, stock: 13, featured: false, isNew: true,
    short: 'A soft pastel bundle of balloons, blooms and small delights.',
    description: 'A celebration in a box: pastel balloons, a petite bloom arrangement and a few small treats, styled to feel joyful without ever feeling loud.',
    images: ['balloons', 'pink-gift', 'yellow-flowers'], options: balloonOpts,
  },
  {
    name: 'Noir & Gold Gift Box', slug: 'noir-and-gold-gift-box', category: 'custom-gift-boxes',
    price: 2750000, cost: 1400000, stock: 3, featured: true, isNew: false,
    short: 'Our most dramatic box: noir, gold and quiet luxury.',
    description: 'A deep noir gift box with gold ribbon and a curated selection of keepsakes. Designed for milestone moments and clients who appreciate the exceptional.',
    images: ['black-gifts', 'necklace'], options: boxOpts,
  },
  {
    name: 'Sweet Serenity Hamper', slug: 'sweet-serenity-hamper', category: 'custom-gift-boxes',
    price: 1850000, cost: 900000, stock: 9, featured: false, isNew: false,
    short: 'A calming hamper of sweets, blooms and small comforts.',
    description: 'A gentle hamper of artisan sweets, a small floral arrangement and a candle, presented in a keepsake box. Made for slow mornings and thoughtful gestures.',
    images: ['white-sweets', 'kraft-gift', 'heart-flowers'], options: boxOpts,
  },
  {
    name: 'Everlasting Bloom Basket', slug: 'everlasting-bloom-basket', category: 'anniversary-gifts',
    price: 1090000, cost: 480000, stock: 14, featured: false, isNew: true,
    short: 'Everlasting blooms, gathered in a hand-finished basket.',
    description: 'A generous basket of premium artificial blooms in a warm, sunlit palette. Arranged by hand and made to stay beautiful for years.',
    images: ['yellow-flowers', 'story-bouquet'], options: flowerOpts,
  },
  {
    name: 'Golden Charm Keepsake', slug: 'golden-charm-keepsake', category: 'anniversary-gifts',
    price: 2250000, cost: 1100000, stock: 5, featured: false, isNew: true,
    short: 'A fine gold-tone charm, presented with a handwritten note.',
    description: 'A delicate gold-tone charm on a fine chain, presented in a soft jewellery box with a personalised note. A quiet, lasting gesture.',
    images: ['necklace', 'pink-gift'], options: wrap,
  },
  {
    name: 'Mini Surprise Box', slug: 'mini-surprise-box', category: 'birthday-gifts',
    price: 550000, cost: 220000, stock: 25, featured: false, isNew: true,
    short: 'A small surprise, thoughtfully put together.',
    description: 'A petite gift box with a candle, a sweet treat and a handwritten note. The perfect little something for a birthday, a thank-you or just because.',
    images: ['kraft-gift', 'pink-gift'], options: boxOpts,
  },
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
            url: img(image),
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
    { customer: 'guest', items: [{ slug: 'the-wedding-atelier-box', qty: 1 }], status: 'DELIVERED', payment: 'PAID', days: 120, method: 'Bank Transfer' },
    { customer: 'customer', items: [{ slug: 'blush-balloon-cloud', qty: 1 }], status: 'CANCELLED', payment: 'UNPAID', days: 90, method: 'Cash on Delivery', note: 'Customer rescheduled the celebration.' },
    { customer: 'guest', items: [{ slug: 'corporate-concierge-hamper', qty: 1 }], status: 'DELIVERED', payment: 'PAID', days: 60, method: 'Bank Transfer' },
    { customer: 'customer', items: [{ slug: 'everlasting-bloom-basket', qty: 2 }], status: 'DISPATCHED', payment: 'PARTIAL', days: 30, method: 'Bank Transfer' },
    { customer: 'guest', items: [{ slug: 'little-wonder-baby-box', qty: 1 }, { slug: 'mini-surprise-box', qty: 1 }], status: 'PREPARING', payment: 'UNPAID', days: 12, method: 'Cash on Delivery' },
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
