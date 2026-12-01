import fs from 'node:fs/promises';
import path from 'node:path';
import { INITIAL_CMS_STATE } from './cms-seed';
import type {
  Category,
  CmsState,
  Enquiry,
  GalleryItem,
  Product,
  PublicCmsState,
  SiteSettings,
} from './cms-types';

const DATA_DIR = path.join(process.cwd(), '.cms-data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

let writeQueue: Promise<void> = Promise.resolve();

async function ensureStoreFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(STORE_PATH);
  } catch {
    await fs.writeFile(
      STORE_PATH,
      JSON.stringify(INITIAL_CMS_STATE, null, 2),
      'utf8',
    );
  }
}

export async function readCmsState(): Promise<CmsState> {
  await ensureStoreFile();
  const raw = await fs.readFile(STORE_PATH, 'utf8');
  try {
    const parsed = JSON.parse(raw) as Partial<CmsState>;
    return {
      settings: { ...INITIAL_CMS_STATE.settings, ...(parsed.settings ?? {}) },
      categories: Array.isArray(parsed.categories)
        ? parsed.categories
        : INITIAL_CMS_STATE.categories,
      products: Array.isArray(parsed.products)
        ? parsed.products
        : INITIAL_CMS_STATE.products,
      gallery: Array.isArray(parsed.gallery)
        ? parsed.gallery
        : INITIAL_CMS_STATE.gallery,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
    };
  } catch {
    await fs.writeFile(
      STORE_PATH,
      JSON.stringify(INITIAL_CMS_STATE, null, 2),
      'utf8',
    );
    return structuredClone(INITIAL_CMS_STATE);
  }
}

export async function readPublicCmsState(): Promise<PublicCmsState> {
  const state = await readCmsState();
  return {
    settings: state.settings,
    categories: [...state.categories].sort((a, b) => a.sortOrder - b.sortOrder),
    products: state.products,
    gallery: state.gallery,
  };
}

export async function mutateCmsState<T>(
  mutator: (state: CmsState) => T | Promise<T>,
): Promise<T> {
  let result!: T;
  const run = async () => {
    const current = await readCmsState();
    result = await mutator(current);
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_PATH, JSON.stringify(current, null, 2), 'utf8');
  };
  writeQueue = writeQueue.then(run, run);
  await writeQueue;
  return result;
}

export async function updateSettings(
  patch: Partial<SiteSettings>,
): Promise<SiteSettings> {
  return mutateCmsState((state) => {
    state.settings = {
      ...state.settings,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return state.settings;
  });
}

export async function upsertCategory(category: Category): Promise<Category> {
  return mutateCmsState((state) => {
    const idx = state.categories.findIndex((c) => c.id === category.id);
    if (idx >= 0) {
      state.categories[idx] = category;
    } else {
      state.categories.push(category);
    }
    state.categories.sort((a, b) => a.sortOrder - b.sortOrder);
    return category;
  });
}

export async function removeCategory(id: string): Promise<boolean> {
  return mutateCmsState((state) => {
    const before = state.categories.length;
    state.categories = state.categories.filter((c) => c.id !== id);
    return state.categories.length < before;
  });
}

export async function upsertProduct(product: Product): Promise<Product> {
  return mutateCmsState((state) => {
    const idx = state.products.findIndex((p) => p.id === product.id);
    if (idx >= 0) {
      state.products[idx] = product;
    } else {
      state.products.unshift(product);
    }
    return product;
  });
}

export async function removeProduct(id: string): Promise<boolean> {
  return mutateCmsState((state) => {
    const before = state.products.length;
    state.products = state.products.filter((p) => p.id !== id);
    return state.products.length < before;
  });
}

export async function addGalleryItem(item: GalleryItem): Promise<GalleryItem> {
  return mutateCmsState((state) => {
    state.gallery.unshift(item);
    return item;
  });
}

export async function updateGalleryItem(
  id: string,
  patch: Partial<GalleryItem>,
): Promise<GalleryItem | null> {
  return mutateCmsState((state) => {
    const idx = state.gallery.findIndex((g) => g.id === id);
    if (idx < 0) return null;
    state.gallery[idx] = { ...state.gallery[idx], ...patch };
    return state.gallery[idx];
  });
}

export async function removeGalleryItem(id: string): Promise<boolean> {
  return mutateCmsState((state) => {
    const before = state.gallery.length;
    state.gallery = state.gallery.filter((g) => g.id !== id);
    return state.gallery.length < before;
  });
}

export async function addEnquiry(enquiry: Enquiry): Promise<Enquiry> {
  return mutateCmsState((state) => {
    state.enquiries.unshift(enquiry);
    return enquiry;
  });
}

export async function updateEnquiryStatus(
  id: string,
  status: 'New' | 'Contacted',
): Promise<Enquiry | null> {
  return mutateCmsState((state) => {
    const idx = state.enquiries.findIndex((e) => e.id === id);
    if (idx < 0) return null;
    state.enquiries[idx] = { ...state.enquiries[idx], status };
    return state.enquiries[idx];
  });
}
