export type CartOption = { name: string; value: string };

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  options: CartOption[];
  personalization?: string;
};

export type DeliveryDetails = {
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  customerWhatsapp?: string;
  recipientName: string;
  recipientPhone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  district?: string;
  postalCode?: string;
  deliveryDate?: string;
  giftMessage?: string;
  instructions?: string;
  paymentMethod: string;
  promoCode?: string;
};

export type InvoiceLineInput = {
  productId?: string;
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
};
