export type WebsiteImageSection =
  | 'homepage'
  | 'shop'
  | 'categories'
  | 'products'
  | 'about'
  | 'contact'
  | 'promotions'
  | 'gallery'
  | 'footer'
  | 'other';

export const WEBSITE_IMAGE_SECTIONS: { key: WebsiteImageSection; label: string; description: string }[] = [
  { key: 'homepage', label: 'Homepage', description: 'Hero slider, featured collection spotlights, and testimonial portraits.' },
  { key: 'shop', label: 'Shop', description: 'Navigation spotlight, shop banner, and concierge sidebar visuals.' },
  { key: 'categories', label: 'Categories', description: 'Collection cover cards synced across homepage and shop filters.' },
  { key: 'products', label: 'Products', description: 'Primary product cards, gallery photos, and product page studio imagery.' },
  { key: 'about', label: 'About', description: 'Hero banner, story portrait, and craft showcase cards.' },
  { key: 'contact', label: 'Contact', description: 'Studio location and bespoke enquiry page imagery.' },
  { key: 'promotions', label: 'Promotions', description: 'Special offer and promotional campaign backdrops.' },
  { key: 'gallery', label: 'Gallery', description: 'Instagram & studio social gallery tiles on the storefront.' },
  { key: 'footer', label: 'Footer', description: 'Footer brand emblem seal and bottom-of-page brand mark.' },
  { key: 'other', label: 'Other Pages', description: 'Header brand emblem, customer sign-in, registration, and admin login visuals.' },
];

export type ImageSlotDefinition = {
  key: string;
  section: Exclude<WebsiteImageSection, 'categories'>;
  label: string;
  pageLabel: string;
  pageHref: string;
  componentSource: string;
  defaultUrl: string;
  defaultAlt: string;
  recommendedSize: string;
  aspectHint: string;
};

export const WEBSITE_IMAGE_SLOTS: ImageSlotDefinition[] = [
  // Homepage
  {
    key: 'home.heroSlide1',
    section: 'homepage',
    label: 'Hero Slider — Slide 1 (Signature)',
    pageLabel: 'Homepage / Hero Slider',
    pageHref: '/',
    componentSource: 'src/components/site/HeroSlider.tsx',
    defaultUrl: '/images/studio/hero-gift-balloon.jpg',
    defaultAlt: 'Sculptural pastel balloon bouquet paired with ribbon-wrapped luxury gift boxes and peonies',
    recommendedSize: '1920 × 1080 px',
    aspectHint: 'Landscape 16:9',
  },
  {
    key: 'home.heroSlide2',
    section: 'homepage',
    label: 'Hero Slider — Slide 2 (Birthday Edit)',
    pageLabel: 'Homepage / Hero Slider',
    pageHref: '/',
    componentSource: 'src/components/site/HeroSlider.tsx',
    defaultUrl: '/images/studio/surprise-gifting.jpg',
    defaultAlt: 'Curated birthday gift boxes surrounded by pastel macarons, ribbon, and blooms',
    recommendedSize: '1920 × 1080 px',
    aspectHint: 'Landscape 16:9',
  },
  {
    key: 'home.heroSlide3',
    section: 'homepage',
    label: 'Hero Slider — Slide 3 (Surprise Combos)',
    pageLabel: 'Homepage / Hero Slider',
    pageHref: '/',
    componentSource: 'src/components/site/HeroSlider.tsx',
    defaultUrl: '/images/studio/flower-gift-combos.jpg',
    defaultAlt: 'Cream rose hatbox paired with ribboned luxury surprise gift parcel',
    recommendedSize: '1920 × 1080 px',
    aspectHint: 'Landscape 16:9',
  },
  {
    key: 'home.heroSlide4',
    section: 'homepage',
    label: 'Hero Slider — Slide 4 (Balloon Studio)',
    pageLabel: 'Homepage / Hero Slider',
    pageHref: '/',
    componentSource: 'src/components/site/HeroSlider.tsx',
    defaultUrl: '/images/studio/balloon-bouquets.jpg',
    defaultAlt: 'Floating blush, pearl ivory, and champagne gold confetti balloon bouquet',
    recommendedSize: '1920 × 1080 px',
    aspectHint: 'Landscape 16:9',
  },
  {
    key: 'home.heroSlide5',
    section: 'homepage',
    label: 'Hero Slider — Slide 5 (Personalized)',
    pageLabel: 'Homepage / Hero Slider',
    pageHref: '/',
    componentSource: 'src/components/site/HeroSlider.tsx',
    defaultUrl: '/images/studio/personalized-gifts.jpg',
    defaultAlt: 'Monogrammed gold-foil keepsake box tied with velvet ribbon and wax seal',
    recommendedSize: '1920 × 1080 px',
    aspectHint: 'Landscape 16:9',
  },
  {
    key: 'home.balloonSpotlight',
    section: 'homepage',
    label: 'Balloon Collection Spotlight',
    pageLabel: 'Homepage / The Balloon Collection',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '/images/studio/balloon-bouquets.jpg',
    defaultAlt: 'Sculptural pastel balloon bouquet with confetti bobo orb',
    recommendedSize: '1000 × 1250 px',
    aspectHint: 'Portrait 4:5',
  },
  {
    key: 'home.personalizedShowcase',
    section: 'homepage',
    label: 'Personalized Gift Showcase',
    pageLabel: 'Homepage / Personalized Gift Collection',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '/images/studio/personalized-gifts.jpg',
    defaultAlt: 'Monogrammed keepsake gift box with velvet ribbon and wax-sealed letter',
    recommendedSize: '1250 × 1000 px',
    aspectHint: 'Landscape 5:4',
  },
  {
    key: 'home.testimonialAvatar1',
    section: 'homepage',
    label: 'Testimonial 1 Photo (Shalini R.)',
    pageLabel: 'Homepage / Customer Testimonials',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '',
    defaultAlt: 'Shalini R.',
    recommendedSize: '240 × 240 px',
    aspectHint: 'Square 1:1 (optional; shows initials when empty)',
  },
  {
    key: 'home.testimonialAvatar2',
    section: 'homepage',
    label: 'Testimonial 2 Photo (Kavindi M.)',
    pageLabel: 'Homepage / Customer Testimonials',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '',
    defaultAlt: 'Kavindi M.',
    recommendedSize: '240 × 240 px',
    aspectHint: 'Square 1:1 (optional; shows initials when empty)',
  },
  {
    key: 'home.testimonialAvatar3',
    section: 'homepage',
    label: 'Testimonial 3 Photo (Rohan & Dilani)',
    pageLabel: 'Homepage / Customer Testimonials',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '',
    defaultAlt: 'Rohan & Dilani',
    recommendedSize: '240 × 240 px',
    aspectHint: 'Square 1:1 (optional; shows initials when empty)',
  },

  // Shop
  {
    key: 'shop.menuSpotlight',
    section: 'shop',
    label: 'Header Shop Mega-Menu Spotlight',
    pageLabel: 'Global Header / Shop Dropdown',
    pageHref: '/shop',
    componentSource: 'src/components/layout/SiteHeader.tsx',
    defaultUrl: '/images/studio/hero-gift-balloon.jpg',
    defaultAlt: 'Curated balloon bouquet and luxury gift boxes',
    recommendedSize: '690 × 630 px',
    aspectHint: 'Square / Portrait',
  },
  {
    key: 'shop.defaultBanner',
    section: 'shop',
    label: 'Shop Page Header Arched Feature',
    pageLabel: 'Shop Page / Top Header',
    pageHref: '/shop',
    componentSource: 'src/app/(site)/shop/page.tsx',
    defaultUrl: '/images/studio/hero-gift-balloon.jpg',
    defaultAlt: 'Curated luxury gift hampers and floating balloons',
    recommendedSize: '672 × 432 px',
    aspectHint: 'Arched frame (shown when All Gifts active)',
  },
  {
    key: 'shop.sidebarCardImage',
    section: 'shop',
    label: 'Shop Sidebar Concierge Card Image',
    pageLabel: 'Shop Page / Left Filter Sidebar',
    pageHref: '/shop',
    componentSource: 'src/app/(site)/shop/page.tsx',
    defaultUrl: '',
    defaultAlt: 'Bubble & Bloom gifting studio styling',
    recommendedSize: '600 × 360 px',
    aspectHint: 'Optional thumbnail in sidebar card',
  },

  // Products (non-SKU editorial image on Product Detail page)
  {
    key: 'product.studioNoteImage',
    section: 'products',
    label: 'Product Detail — Studio Note Photo',
    pageLabel: 'Product Detail / Studio Note Banner',
    pageHref: '/shop',
    componentSource: 'src/app/(site)/product/[slug]/page.tsx',
    defaultUrl: '/images/pink-gift.jpg',
    defaultAlt: 'A hand-wrapped Bubble & Bloom gift',
    recommendedSize: '768 × 512 px',
    aspectHint: 'Landscape 3:2',
  },

  // About
  {
    key: 'about.heroBackground',
    section: 'about',
    label: 'About Page — Hero Background',
    pageLabel: 'Our Story / Hero Banner',
    pageHref: '/about',
    componentSource: 'src/app/(site)/about/page.tsx',
    defaultUrl: '/images/studio/hero-gift-balloon.jpg',
    defaultAlt: 'Bubble & Bloom studio display',
    recommendedSize: '1920 × 900 px',
    aspectHint: 'Wide landscape backdrop',
  },
  {
    key: 'about.storyPortrait',
    section: 'about',
    label: 'About Page — How It Began Portrait',
    pageLabel: 'Our Story / Editorial Story Section',
    pageHref: '/about',
    componentSource: 'src/app/(site)/about/page.tsx',
    defaultUrl: '/images/studio/flower-gift-combos.jpg',
    defaultAlt: 'Hand-arranged rose hatbox and gift box at Bubble & Bloom',
    recommendedSize: '1000 × 1250 px',
    aspectHint: 'Portrait 4:5',
  },
  {
    key: 'about.showcase1',
    section: 'about',
    label: 'About Showcase 1 — Luxury Gift Boxes',
    pageLabel: 'Our Story / Craft Trio Card 1',
    pageHref: '/about',
    componentSource: 'src/app/(site)/about/page.tsx',
    defaultUrl: '/images/studio/premium-gift-boxes.jpg',
    defaultAlt: 'Luxury gift box filled with artisan treats and florals',
    recommendedSize: '800 × 1000 px',
    aspectHint: 'Portrait 4:5',
  },
  {
    key: 'about.showcase2',
    section: 'about',
    label: 'About Showcase 2 — Personalized Keepsakes',
    pageLabel: 'Our Story / Craft Trio Card 2',
    pageHref: '/about',
    componentSource: 'src/app/(site)/about/page.tsx',
    defaultUrl: '/images/studio/personalized-gifts.jpg',
    defaultAlt: 'Monogrammed keepsake gift box with velvet ribbon',
    recommendedSize: '800 × 1000 px',
    aspectHint: 'Portrait 4:5',
  },
  {
    key: 'about.showcase3',
    section: 'about',
    label: 'About Showcase 3 — Balloon Bouquets',
    pageLabel: 'Our Story / Craft Trio Card 3',
    pageHref: '/about',
    componentSource: 'src/app/(site)/about/page.tsx',
    defaultUrl: '/images/studio/balloon-bouquets.jpg',
    defaultAlt: 'Floating pastel balloon bouquet with confetti bobo',
    recommendedSize: '800 × 1000 px',
    aspectHint: 'Portrait 4:5',
  },

  // Contact
  {
    key: 'contact.studioImage',
    section: 'contact',
    label: 'Contact Page — Studio Preview Image',
    pageLabel: 'Contact Studio / Left Sidebar',
    pageHref: '/contact',
    componentSource: 'src/app/(site)/contact/page.tsx',
    defaultUrl: '/images/studio/hero-gift-balloon.jpg',
    defaultAlt: 'Bubble & Bloom Colombo gifting studio',
    recommendedSize: '960 × 640 px',
    aspectHint: 'Landscape 3:2',
  },

  // Promotions
  {
    key: 'promotions.homeBanner',
    section: 'promotions',
    label: 'Homepage — Special Offer Banner Backdrop',
    pageLabel: 'Homepage / Limited Studio Offer (BLOOM10)',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '/images/studio/premium-gift-boxes.jpg',
    defaultAlt: 'Curated Bubble & Bloom luxury gift hamper',
    recommendedSize: '1920 × 800 px',
    aspectHint: 'Wide banner backdrop',
  },

  // Gallery
  {
    key: 'gallery.post1',
    section: 'gallery',
    label: 'Studio Gallery 1 — Signature Styling',
    pageLabel: 'Homepage / Instagram & Studio Gallery',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '/images/studio/hero-gift-balloon.jpg',
    defaultAlt: 'Blush balloon bouquet and ribbon-tied gift boxes in morning light',
    recommendedSize: '800 × 800 px',
    aspectHint: 'Square 1:1',
  },
  {
    key: 'gallery.post2',
    section: 'gallery',
    label: 'Studio Gallery 2 — Balloon Bouquets',
    pageLabel: 'Homepage / Instagram & Studio Gallery',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '/images/studio/balloon-bouquets.jpg',
    defaultAlt: 'Floating blush, pearl, and gold confetti balloon bouquet',
    recommendedSize: '800 × 800 px',
    aspectHint: 'Square 1:1',
  },
  {
    key: 'gallery.post3',
    section: 'gallery',
    label: 'Studio Gallery 3 — Luxury Gift Boxes',
    pageLabel: 'Homepage / Instagram & Studio Gallery',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '/images/studio/premium-gift-boxes.jpg',
    defaultAlt: 'Open luxury gift hamper with soy candle, chocolates, and dried florals',
    recommendedSize: '800 × 800 px',
    aspectHint: 'Square 1:1',
  },
  {
    key: 'gallery.post4',
    section: 'gallery',
    label: 'Studio Gallery 4 — Flower & Gift Combos',
    pageLabel: 'Homepage / Instagram & Studio Gallery',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '/images/studio/flower-gift-combos.jpg',
    defaultAlt: 'Fresh pink rose hatbox beside a ribboned gift box',
    recommendedSize: '800 × 800 px',
    aspectHint: 'Square 1:1',
  },
  {
    key: 'gallery.post5',
    section: 'gallery',
    label: 'Studio Gallery 5 — Personalized Keepsakes',
    pageLabel: 'Homepage / Instagram & Studio Gallery',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '/images/studio/personalized-gifts.jpg',
    defaultAlt: 'Monogrammed gold-foil box with velvet ribbon and wax seal',
    recommendedSize: '800 × 800 px',
    aspectHint: 'Square 1:1',
  },
  {
    key: 'gallery.post6',
    section: 'gallery',
    label: 'Studio Gallery 6 — Birthday Surprises',
    pageLabel: 'Homepage / Instagram & Studio Gallery',
    pageHref: '/',
    componentSource: 'src/app/(site)/page.tsx',
    defaultUrl: '/images/studio/surprise-gifting.jpg',
    defaultAlt: 'Birthday surprise boxes surrounded by pastel macarons and blooms',
    recommendedSize: '800 × 800 px',
    aspectHint: 'Square 1:1',
  },

  // Footer
  {
    key: 'footer.brandSeal',
    section: 'footer',
    label: 'Footer Brand Emblem Override',
    pageLabel: 'Global Footer / Brand Seal',
    pageHref: '/',
    componentSource: 'src/components/layout/SiteFooter.tsx',
    defaultUrl: '/brand/bubble-and-bloom-emblem.png',
    defaultAlt: 'Bubble & Bloom footer emblem',
    recommendedSize: '512 × 512 px',
    aspectHint: 'Square 1:1 circular seal',
  },

  // Other Pages
  {
    key: 'brand.emblemLogo',
    section: 'other',
    label: 'Header & Studio Brand Emblem',
    pageLabel: 'Global Header, Admin & Invoices',
    pageHref: '/',
    componentSource: 'src/components/ui/Logo.tsx',
    defaultUrl: '/brand/bubble-and-bloom-emblem.png',
    defaultAlt: 'Bubble & Bloom emblem',
    recommendedSize: '512 × 512 px',
    aspectHint: 'Square 1:1 circular seal',
  },
  {
    key: 'other.loginShowcase',
    section: 'other',
    label: 'Customer Sign In — Showcase Image',
    pageLabel: 'Account Login (/account/login)',
    pageHref: '/account/login',
    componentSource: 'src/app/(site)/account/login/page.tsx',
    defaultUrl: '/images/story-bouquet.jpg',
    defaultAlt: 'Bubble & Bloom floral studio',
    recommendedSize: '1000 × 1200 px',
    aspectHint: 'Portrait split panel',
  },
  {
    key: 'other.registerShowcase',
    section: 'other',
    label: 'Create Account — Showcase Image',
    pageLabel: 'Account Register (/account/register)',
    pageHref: '/account/register',
    componentSource: 'src/app/(site)/account/register/page.tsx',
    defaultUrl: '/images/pink-gift.jpg',
    defaultAlt: 'A hand-wrapped Bubble & Bloom gift',
    recommendedSize: '1000 × 1200 px',
    aspectHint: 'Portrait split panel',
  },
  {
    key: 'other.adminLoginBackdrop',
    section: 'other',
    label: 'Admin Sign In — Studio Backdrop',
    pageLabel: 'Admin Login (/admin/login)',
    pageHref: '/admin/login',
    componentSource: 'src/app/admin/login/page.tsx',
    defaultUrl: '/images/black-gifts.jpg',
    defaultAlt: 'Bubble & Bloom gift boxes',
    recommendedSize: '1200 × 1500 px',
    aspectHint: 'Portrait full-height panel',
  },
];

export type StoredImageSlotValue = {
  url: string;
  alt: string;
  filename?: string | null;
  width?: number | null;
  height?: number | null;
  updatedAt?: string;
};

export type ResolvedSlotState = ImageSlotDefinition & {
  draft: StoredImageSlotValue & { filename: string; width: number | null; height: number | null };
  published: StoredImageSlotValue & { filename: string; width: number | null; height: number | null };
  hasDraftChanges: boolean;
  isCustomized: boolean;
};
