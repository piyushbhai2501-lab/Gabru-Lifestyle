export type AvailabilityStatus =
  | 'In Stock'
  | 'Limited Run'
  | 'Made to Order'
  | 'Sold Out';

export type GalleryMediaType = 'image' | 'video';

export type GalleryCategory =
  | 'Interior'
  | 'Exterior'
  | 'Displays'
  | 'Collections'
  | 'Customer Looks'
  | 'Behind the Scenes'
  | 'Events';

export interface SiteSettings {
  businessName: string;
  ownerName: string;
  contactNumber: string;
  whatsappCountryCode: string;
  locationLabel: string;
  streetAddress: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  storeHours: string;
  announcementEnabled: boolean;
  announcementText: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroIntro: string;
  heroImage: string;
  brandStoryHeadline: string;
  brandStoryBody: string;
  brandStoryImage: string;
  storeExperienceHeadline: string;
  storeExperienceBody: string;
  storeExperienceImage: string;
  instagramUrl: string;
  facebookUrl: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  bannerImage: string;
  sortOrder: number;
  visible: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  price: number | null;
  sizes: string[];
  colors: string[];
  fabric: string;
  features: string[];
  careInstructions: string;
  availability: AvailabilityStatus;
  images: string[];
  videoUrl: string;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  mediaType: GalleryMediaType;
  url: string;
  caption: string;
  featuredOnHome: boolean;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'New' | 'Contacted';
  createdAt: string;
}

export interface CmsState {
  settings: SiteSettings;
  categories: Category[];
  products: Product[];
  gallery: GalleryItem[];
  enquiries: Enquiry[];
}

export interface PublicCmsState {
  settings: SiteSettings;
  categories: Category[];
  products: Product[];
  gallery: GalleryItem[];
}
