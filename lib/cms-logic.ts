import type {
  AvailabilityStatus,
  Category,
  Enquiry,
  GalleryCategory,
  GalleryItem,
  Product,
  SiteSettings,
} from './cms-types';

export const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'In Stock',
  'Limited Run',
  'Made to Order',
  'Sold Out',
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Interior',
  'Exterior',
  'Displays',
  'Collections',
  'Customer Looks',
  'Behind the Scenes',
  'Events',
];

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function sanitizeId(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function formatInrPrice(price: number | null | undefined): string | null {
  if (price === null || price === undefined || Number.isNaN(price) || price <= 0) {
    return null;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

export function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildWhatsAppPhone(
  contactNumber: string,
  countryCode = '91',
): string {
  const digits = sanitizePhoneDigits(contactNumber);
  const cc = sanitizePhoneDigits(countryCode) || '91';
  if (!digits) return `${cc}9588283808`;
  if (digits.length === 10) return `${cc}${digits}`;
  if (digits.startsWith(cc) && digits.length >= 12) return digits;
  return `${cc}${digits}`;
}

export function buildProductWhatsAppMessage(options: {
  businessName?: string;
  productName: string;
  selectedSize?: string;
  selectedColor?: string;
}): string {
  const business = options.businessName?.trim() || 'Gabru LifeStyle';
  const details: string[] = [];
  if (options.selectedSize) details.push(`Size: ${options.selectedSize}`);
  if (options.selectedColor) details.push(`Color: ${options.selectedColor}`);
  const suffix = details.length > 0 ? ` (${details.join(', ')})` : '';
  return `Hello ${business}, I am interested in ${options.productName}${suffix}. Please share more details about availability, sizes, and price.`;
}

export function buildWhatsAppUrl(options: {
  contactNumber: string;
  countryCode?: string;
  message?: string;
}): string {
  const phone = buildWhatsAppPhone(
    options.contactNumber,
    options.countryCode ?? '91',
  );
  const text =
    options.message?.trim() ||
    'Hello Gabru LifeStyle, I would like to know more about your clothing collections and store in Jobner.';
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildGoogleMapsFallbackUrl(settings: Pick<SiteSettings, 'googleMapsUrl' | 'streetAddress' | 'locationLabel' | 'businessName'>): string {
  if (settings.googleMapsUrl && settings.googleMapsUrl.trim().startsWith('http')) {
    return settings.googleMapsUrl.trim();
  }
  const queryParts = [
    settings.businessName,
    settings.streetAddress,
    settings.locationLabel || 'Jobner, Rajasthan, India',
  ]
    .map((p) => p.trim())
    .filter(Boolean);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryParts.join(', '))}`;
}

export interface ProductFilterCriteria {
  categorySlug?: string;
  collectionTag?: 'all' | 'new-arrivals' | 'best-sellers' | 'featured';
  searchQuery?: string;
}

export function filterProducts(
  products: Product[],
  categories: Category[],
  criteria: ProductFilterCriteria,
): Product[] {
  const visibleCategoryIds = new Set(
    categories.filter((c) => c.visible).map((c) => c.id),
  );
  const categoryBySlug = new Map(
    categories.map((c) => [c.slug.toLowerCase(), c.id]),
  );

  const normalizedQuery = criteria.searchQuery?.trim().toLowerCase() ?? '';
  const targetCategoryId =
    criteria.categorySlug && criteria.categorySlug !== 'all'
      ? categoryBySlug.get(criteria.categorySlug.toLowerCase())
      : undefined;

  return products.filter((product) => {
    // If product belongs to a hidden category and no specific category is requested, still respect visibility
    if (
      product.categoryId &&
      categories.some((c) => c.id === product.categoryId) &&
      !visibleCategoryIds.has(product.categoryId)
    ) {
      return false;
    }

    if (criteria.categorySlug && criteria.categorySlug !== 'all') {
      if (!targetCategoryId || product.categoryId !== targetCategoryId) {
        return false;
      }
    }

    if (criteria.collectionTag === 'new-arrivals' && !product.isNewArrival) {
      return false;
    }
    if (criteria.collectionTag === 'best-sellers' && !product.isBestSeller) {
      return false;
    }
    if (criteria.collectionTag === 'featured' && !product.isFeatured) {
      return false;
    }

    if (normalizedQuery) {
      const catName =
        categories.find((c) => c.id === product.categoryId)?.name ?? '';
      const haystack = [
        product.name,
        product.description,
        product.fabric,
        catName,
        ...product.colors,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function getRelatedProducts(
  currentProduct: Product,
  allProducts: Product[],
  limit = 4,
): Product[] {
  const others = allProducts.filter((p) => p.id !== currentProduct.id);
  const sameCategory = others.filter(
    (p) => p.categoryId === currentProduct.categoryId,
  );
  const differentCategory = others.filter(
    (p) => p.categoryId !== currentProduct.categoryId,
  );
  return [...sameCategory, ...differentCategory].slice(0, limit);
}

export function validateProductInput(
  input: Partial<Product>,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!input.name || input.name.trim().length < 2) {
    errors.push('Product name must be at least 2 characters.');
  }
  if (!input.categoryId || input.categoryId.trim().length === 0) {
    errors.push('Please select a category.');
  }
  if (
    input.price !== null &&
    input.price !== undefined &&
    (typeof input.price !== 'number' || Number.isNaN(input.price) || input.price < 0)
  ) {
    errors.push('Price must be a valid positive number or left blank.');
  }
  if (
    input.availability &&
    !AVAILABILITY_OPTIONS.includes(input.availability)
  ) {
    errors.push('Invalid availability status.');
  }
  return { valid: errors.length === 0, errors };
}

export function validateEnquiryInput(
  input: Partial<Enquiry>,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!input.name || input.name.trim().length < 2) {
    errors.push('Please enter your full name.');
  }
  const phoneDigits = sanitizePhoneDigits(input.phone ?? '');
  if (phoneDigits.length < 10) {
    errors.push('Please provide a valid 10-digit phone or WhatsApp number.');
  }
  if (input.email && input.email.trim().length > 0) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(input.email.trim())) {
      errors.push('Please enter a valid email address.');
    }
  }
  if (!input.message || input.message.trim().length < 5) {
    errors.push('Please include a brief message about your enquiry.');
  }
  return { valid: errors.length === 0, errors };
}

export function filterGalleryItems(
  items: GalleryItem[],
  category: string,
  mediaType: 'all' | 'image' | 'video',
): GalleryItem[] {
  return items.filter((item) => {
    if (category !== 'All' && item.category !== category) {
      return false;
    }
    if (mediaType !== 'all' && item.mediaType !== mediaType) {
      return false;
    }
    return true;
  });
}

export function isValidHttpOrLocalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
