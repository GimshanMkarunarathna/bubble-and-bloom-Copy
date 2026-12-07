import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.'),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  password: z.string().min(8, 'Use at least 8 characters.').max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
  remember: z.boolean().optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  whatsapp: z.string().trim().max(30).optional().or(z.literal('')),
  currentPassword: z.string().optional().or(z.literal('')),
  newPassword: z.string().min(8).max(100).optional().or(z.literal('')),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  line1: z.string().trim().min(3).max(160),
  line2: z.string().trim().max(160).optional().or(z.literal('')),
  city: z.string().trim().min(2).max(80),
  district: z.string().trim().max(80).optional().or(z.literal('')),
  postalCode: z.string().trim().max(20).optional().or(z.literal('')),
  phone: z.string().trim().min(9).max(30),
  isDefault: z.boolean().optional(),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your name.').max(80),
  customerEmail: z.string().trim().toLowerCase().email('Enter a valid email address.').optional().or(z.literal('')),
  customerPhone: z.string().trim().min(9, 'Enter a valid phone number.').max(30),
  customerWhatsapp: z.string().trim().max(30).optional().or(z.literal('')),
  recipientName: z.string().trim().min(2, 'Please enter the recipient name.').max(80),
  recipientPhone: z.string().trim().max(30).optional().or(z.literal('')),
  addressLine1: z.string().trim().min(3, 'Please enter the delivery address.').max(160),
  addressLine2: z.string().trim().max(160).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'Please enter the city.').max(80),
  district: z.string().trim().max(80).optional().or(z.literal('')),
  postalCode: z.string().trim().max(20).optional().or(z.literal('')),
  deliveryDate: z.string().trim().optional().or(z.literal('')),
  giftMessage: z.string().trim().max(500).optional().or(z.literal('')),
  instructions: z.string().trim().max(500).optional().or(z.literal('')),
  paymentMethod: z.string().trim().min(1, 'Choose a payment method.'),
  promoCode: z.string().trim().max(40).optional().or(z.literal('')),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
        options: z.array(z.object({ name: z.string(), value: z.string() })).default([]),
        personalization: z.string().trim().max(300).optional().or(z.literal('')),
      }),
    )
    .min(1, 'Your cart is empty.'),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(90).optional().or(z.literal('')),
  sku: z.string().trim().max(40).optional().or(z.literal('')),
  shortDescription: z.string().trim().max(240).optional().or(z.literal('')),
  description: z.string().trim().min(10).max(4000),
  categoryId: z.string().min(1),
  price: z.number().int().min(0),
  costPrice: z.number().int().min(0).optional().nullable(),
  stock: z.number().int().min(0),
  lowStockAt: z.number().int().min(0).optional().nullable(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  images: z.array(z.object({ url: z.string().min(1), alt: z.string().optional().or(z.literal('')) })).default([]),
  options: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        type: z.enum(['select', 'text']).default('select'),
        values: z.string().trim().max(300).optional().or(z.literal('')),
        required: z.boolean().default(false),
      }),
    )
    .default([]),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(90).optional().or(z.literal('')),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  image: z.string().trim().max(500).optional().or(z.literal('')),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const orderUpdateSchema = z.object({
  status: z
    .enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY_FOR_DELIVERY', 'DISPATCHED', 'DELIVERED', 'CANCELLED'])
    .optional(),
  paymentStatus: z.enum(['UNPAID', 'PARTIAL', 'PAID', 'REFUNDED']).optional(),
  paymentMethod: z.string().trim().max(60).optional(),
  note: z.string().trim().max(500).optional(),
  customerNotes: z.string().trim().max(2000).optional(),
});

export const invoiceItemSchema = z.object({
  productId: z.string().optional().or(z.literal('')),
  name: z.string().trim().min(1, 'Item name is required.').max(160),
  description: z.string().trim().max(240).optional().or(z.literal('')),
  quantity: z.number().int().min(1).max(999),
  unitPrice: z.number().int().min(0),
});

export const invoiceSchema = z.object({
  customerId: z.string().optional().or(z.literal('')),
  orderId: z.string().optional().or(z.literal('')),
  customerName: z.string().trim().min(2, 'Customer name is required.').max(120),
  customerPhone: z.string().trim().min(9, 'Customer phone is required.').max(30),
  customerEmail: z.string().trim().email().optional().or(z.literal('')),
  customerAddress: z.string().trim().max(500).optional().or(z.literal('')),
  items: z.array(invoiceItemSchema).min(1, 'Add at least one item.'),
  discount: z.number().int().min(0).default(0),
  deliveryFee: z.number().int().min(0).default(0),
  amountPaid: z.number().int().min(0).default(0),
  paymentMethod: z.string().trim().max(60).optional().or(z.literal('')),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
  footerNote: z.string().trim().max(500).optional().or(z.literal('')),
  dueDate: z.string().trim().optional().or(z.literal('')),
  issuedAt: z.string().trim().optional().or(z.literal('')),
});

export const settingsSchema = z.object({
  brandName: z.string().trim().min(1).max(80),
  tagline: z.string().trim().max(120),
  logoUrl: z.string().trim().max(500),
  contactPhone: z.string().trim().max(40),
  whatsappNumber: z.string().trim().max(40),
  email: z.string().trim().max(120),
  address: z.string().trim().max(300),
  instagram: z.string().trim().max(200),
  tiktok: z.string().trim().max(200),
  facebook: z.string().trim().max(200),
  currency: z.string().trim().max(10),
  deliveryFee: z.number().int().min(0),
  freeDeliveryThreshold: z.number().int().min(0),
  taxRate: z.number().min(0).max(100),
  paymentMethods: z.array(z.string().trim().min(1)).min(1),
  invoiceFooter: z.string().trim().max(1000),
  bankDetails: z.string().trim().max(1000),
  lowStockThreshold: z.number().int().min(0),
  stockPolicy: z.enum(['on_order', 'on_confirm']),
  seasonalEnabled: z.boolean().default(true),
  seasonalTheme: z.enum(['christmas', 'none']).default('christmas'),
  seasonalStart: z
    .string()
    .trim()
    .regex(/^\d{2}-\d{2}$/, 'Use MM-DD format.')
    .default('11-15'),
  seasonalEnd: z
    .string()
    .trim()
    .regex(/^\d{2}-\d{2}$/, 'Use MM-DD format.')
    .default('01-06'),
  seasonalGreeting: z.string().trim().max(120).default('Christmas at Bubble & Bloom'),
  seasonalMessage: z.string().trim().max(200).default('Order by 18 December for delivery before Christmas'),
});

export const promotionSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(2, 'Enter a promo code.')
      .max(40)
      .transform((value) => value.toUpperCase()),
    type: z.enum(['PERCENT', 'FIXED']),
    value: z.number().int().min(1, 'Enter a discount value.'),
    minSubtotal: z.number().int().min(0).default(0),
    isActive: z.boolean().default(true),
    expiresAt: z.string().trim().optional().or(z.literal('')),
  })
  .superRefine((input, ctx) => {
    if (input.type === 'PERCENT' && input.value > 100) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['value'], message: 'A percentage discount cannot exceed 100%.' });
    }
  });

export const stockAdjustSchema = z.object({
  productId: z.string().min(1),
  delta: z.number().int().refine((v) => v !== 0, 'Enter a non-zero adjustment.'),
  note: z.string().trim().max(200).optional().or(z.literal('')),
});

export const couponSchema = z.object({
  code: z.string().trim().min(2).max(40),
  subtotal: z.number().int().min(0),
});

export const adminCustomerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter a name.').max(80),
  email: z.string().trim().toLowerCase().email('Please enter a valid email.').optional().or(z.literal('')),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  whatsapp: z.string().trim().max(30).optional().or(z.literal('')),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
  password: z.string().min(8).max(100).optional().or(z.literal('')),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.'),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  occasion: z.string().trim().max(80).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please tell us a little about what you have in mind.').max(2000),
});
