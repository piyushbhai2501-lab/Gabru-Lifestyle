import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleMapsFallbackUrl,
  buildProductWhatsAppMessage,
  buildWhatsAppPhone,
  buildWhatsAppUrl,
  filterGalleryItems,
  filterProducts,
  formatInrPrice,
  getRelatedProducts,
  isValidHttpOrLocalUrl,
  slugify,
  validateEnquiryInput,
  validateProductInput,
} from './cms-logic';
import type { Category, GalleryItem, Product } from './cms-types';

const sampleCategories: Category[] = [
  {
    id: 'cat-men',
    name: "Men's Wear",
    slug: 'mens-wear',
    description: 'Tailored menswear',
    bannerImage: '/images/mens-tailoring.jpg',
    sortOrder: 1,
    visible: true,
  },
  {
    id: 'cat-women',
    name: "Women's Wear",
    slug: 'womens-wear',
    description: 'Curated womenswear',
    bannerImage: '/images/womens-ethnic.jpg',
    sortOrder: 2,
    visible: true,
  },
  {
    id: 'cat-hidden',
    name: 'Archive',
    slug: 'archive',
    description: 'Hidden archive',
    bannerImage: '',
    sortOrder: 3,
    visible: false,
  },
];

const sampleProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Charcoal Raw Silk Bandhgala',
    slug: 'charcoal-raw-silk-bandhgala',
    categoryId: 'cat-men',
    description: 'Structured festive jacket',
    price: 8990,
    sizes: ['38', '40', '42'],
    colors: ['Deep Charcoal'],
    fabric: 'Raw Silk',
    features: ['Hand-finished collar'],
    careInstructions: 'Dry clean only',
    availability: 'In Stock',
    images: ['/images/festive-sherwani.jpg'],
    videoUrl: '',
    isNewArrival: true,
    isBestSeller: true,
    isFeatured: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'prod-2',
    name: 'Ivory Chanderi Kurta Set',
    slug: 'ivory-chanderi-kurta-set',
    categoryId: 'cat-women',
    description: 'Handloom Chanderi ensemble',
    price: null,
    sizes: ['S', 'M', 'L'],
    colors: ['Warm Ivory'],
    fabric: 'Chanderi Silk',
    features: ['Tonal zari border'],
    careInstructions: 'Dry clean recommended',
    availability: 'Limited Run',
    images: ['/images/womens-ethnic.jpg'],
    videoUrl: '',
    isNewArrival: true,
    isBestSeller: false,
    isFeatured: true,
    createdAt: '2026-01-02T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
  },
  {
    id: 'prod-3',
    name: 'Hidden Archive Piece',
    slug: 'hidden-archive-piece',
    categoryId: 'cat-hidden',
    description: 'Not visible',
    price: 1990,
    sizes: ['M'],
    colors: ['Sand'],
    fabric: 'Cotton',
    features: [],
    careInstructions: '',
    availability: 'Sold Out',
    images: [],
    videoUrl: '',
    isNewArrival: false,
    isBestSeller: false,
    isFeatured: false,
    createdAt: '2026-01-03T00:00:00.000Z',
    updatedAt: '2026-01-03T00:00:00.000Z',
  },
];

test('WhatsApp phone and product enquiry link formatting with Indian country code', () => {
  assert.equal(buildWhatsAppPhone('9588283808', '91'), '919588283808');
  assert.equal(buildWhatsAppPhone('+91 95882 83808', '91'), '919588283808');

  const msg = buildProductWhatsAppMessage({
    businessName: 'Gabru LifeStyle',
    productName: 'Charcoal Raw Silk Bandhgala',
    selectedSize: '40',
    selectedColor: 'Deep Charcoal',
  });
  assert.match(msg, /Gabru LifeStyle/);
  assert.match(msg, /Charcoal Raw Silk Bandhgala/);
  assert.match(msg, /Size: 40/);

  const url = buildWhatsAppUrl({
    contactNumber: '9588283808',
    countryCode: '91',
    message: msg,
  });
  assert.ok(url.startsWith('https://wa.me/919588283808?text='));
  assert.ok(url.includes(encodeURIComponent('Charcoal Raw Silk Bandhgala')));
});

test('INR price formatting handles null, zero, and valid amounts', () => {
  assert.equal(formatInrPrice(null), null);
  assert.equal(formatInrPrice(0), null);
  assert.equal(formatInrPrice(8990), '₹8,990');
});

test('Product filtering respects visible categories, collection tags, and search query', () => {
  const visibleAll = filterProducts(sampleProducts, sampleCategories, {});
  assert.equal(visibleAll.length, 2);

  const mensOnly = filterProducts(sampleProducts, sampleCategories, {
    categorySlug: 'mens-wear',
  });
  assert.equal(mensOnly.length, 1);
  assert.equal(mensOnly[0].id, 'prod-1');

  const bestSellers = filterProducts(sampleProducts, sampleCategories, {
    collectionTag: 'best-sellers',
  });
  assert.equal(bestSellers.length, 1);
  assert.equal(bestSellers[0].id, 'prod-1');

  const search = filterProducts(sampleProducts, sampleCategories, {
    searchQuery: 'chanderi',
  });
  assert.equal(search.length, 1);
  assert.equal(search[0].id, 'prod-2');
});

test('Related products excludes current product', () => {
  const related = getRelatedProducts(sampleProducts[0], sampleProducts, 3);
  assert.ok(related.every((p) => p.id !== 'prod-1'));
});

test('Product and enquiry validation rejects missing required fields', () => {
  assert.equal(validateProductInput({ name: 'A', categoryId: '' }).valid, false);
  assert.equal(
    validateProductInput({
      name: 'Linen Kurta',
      categoryId: 'cat-men',
      price: 2490,
      availability: 'In Stock',
    }).valid,
    true,
  );

  assert.equal(
    validateEnquiryInput({ name: 'R', phone: '123', message: 'Hi' }).valid,
    false,
  );
  assert.equal(
    validateEnquiryInput({
      name: 'Rohan Sharma',
      phone: '9876543210',
      email: 'rohan@example.com',
      message: 'Looking for wedding sherwani fittings.',
    }).valid,
    true,
  );
});

test('Gallery filtering and URL helpers behave deterministically', () => {
  const gallery: GalleryItem[] = [
    {
      id: 'g1',
      title: 'Showroom Arch',
      category: 'Interior',
      mediaType: 'image',
      url: '/images/store-showroom.jpg',
      caption: 'Main floor',
      featuredOnHome: true,
      createdAt: '2026-01-01',
    },
    {
      id: 'g2',
      title: 'Runway Reel',
      category: 'Collections',
      mediaType: 'video',
      url: '/uploads/reel.mp4',
      caption: 'Festive preview',
      featuredOnHome: false,
      createdAt: '2026-01-02',
    },
  ];
  assert.equal(filterGalleryItems(gallery, 'Interior', 'all').length, 1);
  assert.equal(filterGalleryItems(gallery, 'All', 'video').length, 1);
  assert.equal(slugify("Men's Ethnic & Festive!"), 'mens-ethnic-festive');
  assert.equal(isValidHttpOrLocalUrl('/images/hero.jpg'), true);
  assert.equal(isValidHttpOrLocalUrl('javascript:alert(1)'), false);
  assert.match(
    buildGoogleMapsFallbackUrl({
      businessName: 'Gabru LifeStyle',
      streetAddress: '',
      locationLabel: 'Jobner, Rajasthan, India',
      googleMapsUrl: '',
    }),
    /Jobner/,
  );
});
