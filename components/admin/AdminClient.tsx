'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  Layers,
  Lock,
  LogOut,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCms } from '../CmsProvider';
import { EditorialImage } from '../EditorialImage';
import { MediaUploader } from './MediaUploader';
import {
  AVAILABILITY_OPTIONS,
  formatInrPrice,
  GALLERY_CATEGORIES,
} from '@/lib/cms-logic';
import type {
  AvailabilityStatus,
  Category,
  Enquiry,
  GalleryCategory,
  GalleryMediaType,
  Product,
  SiteSettings,
} from '@/lib/cms-types';

type StudioTab = 'products' | 'categories' | 'gallery' | 'settings' | 'enquiries';

interface ProductDraft {
  id?: string;
  name: string;
  categoryId: string;
  description: string;
  price: string;
  sizesText: string;
  colorsText: string;
  fabric: string;
  featuresText: string;
  careInstructions: string;
  availability: AvailabilityStatus;
  images: string[];
  videoUrl: string;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
}

function emptyProductDraft(defaultCategoryId: string): ProductDraft {
  return {
    name: '',
    categoryId: defaultCategoryId,
    description: '',
    price: '',
    sizesText: '',
    colorsText: '',
    fabric: '',
    featuresText: '',
    careInstructions: '',
    availability: 'In Stock',
    images: [],
    videoUrl: '',
    isNewArrival: true,
    isBestSeller: false,
    isFeatured: false,
  };
}

export function AdminClient() {
  const { cms, refreshCms } = useCms();
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<StudioTab>('products');
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Product form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [productDraft, setProductDraft] = useState<ProductDraft>(() =>
    emptyProductDraft(cms.categories[0]?.id ?? ''),
  );
  const [newImageUrl, setNewImageUrl] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);

  // Category form state
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null,
  );
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catBanner, setCatBanner] = useState('');
  const [catVisible, setCatVisible] = useState(true);

  // Gallery form state
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] = useState<GalleryCategory>('Interior');
  const [galType, setGalType] = useState<GalleryMediaType>('image');
  const [galUrl, setGalUrl] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galFeatured, setGalFeatured] = useState(true);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(
    cms.settings,
  );
  const [savingSettings, setSavingSettings] = useState(false);

  // Enquiries state
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  const showToast = (msg: string) => {
    setErrorMsg(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const loadEnquiries = useCallback(async () => {
    try {
      const res = await fetch('/api/enquiries', { cache: 'no-store' });
      if (res.ok) {
        const list = (await res.json()) as Enquiry[];
        setEnquiries(list);
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/auth', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as {
            needsSetup: boolean;
            authenticated: boolean;
          };
          setNeedsSetup(data.needsSetup);
          setAuthenticated(data.authenticated);
          if (data.authenticated) {
            await loadEnquiries();
          }
        }
      } finally {
        setAuthLoading(false);
      }
    })();
  }, [loadEnquiries]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || 'Unable to sign in.');
      } else {
        setAuthenticated(true);
        setNeedsSetup(false);
        setPasscode('');
        await loadEnquiries();
      }
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    setAuthenticated(false);
  };

  // --- Product Handlers ---
  const openCreateProduct = () => {
    setProductDraft(emptyProductDraft(cms.categories[0]?.id ?? ''));
    setNewImageUrl('');
    setShowProductForm(true);
  };

  const openEditProduct = (product: Product) => {
    setProductDraft({
      id: product.id,
      name: product.name,
      categoryId: product.categoryId,
      description: product.description,
      price: product.price ? String(product.price) : '',
      sizesText: product.sizes.join(', '),
      colorsText: product.colors.join(', '),
      fabric: product.fabric,
      featuresText: product.features.join('\n'),
      careInstructions: product.careInstructions,
      availability: product.availability,
      images: [...product.images],
      videoUrl: product.videoUrl,
      isNewArrival: product.isNewArrival,
      isBestSeller: product.isBestSeller,
      isFeatured: product.isFeatured,
    });
    setNewImageUrl('');
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavingProduct(true);
    try {
      const payload = {
        name: productDraft.name,
        categoryId: productDraft.categoryId,
        description: productDraft.description,
        price: productDraft.price.trim() ? Number(productDraft.price) : null,
        sizes: productDraft.sizesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        colors: productDraft.colorsText
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
        fabric: productDraft.fabric,
        features: productDraft.featuresText
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean),
        careInstructions: productDraft.careInstructions,
        availability: productDraft.availability,
        images: productDraft.images,
        videoUrl: productDraft.videoUrl,
        isNewArrival: productDraft.isNewArrival,
        isBestSeller: productDraft.isBestSeller,
        isFeatured: productDraft.isFeatured,
      };

      const isEdit = Boolean(productDraft.id);
      const res = await fetch(
        isEdit
          ? `/api/cms/products/${productDraft.id}`
          : '/api/cms/products',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not save product.');
      } else {
        await refreshCms();
        setShowProductForm(false);
        showToast(isEdit ? 'Product updated.' : 'New product added to catalog.');
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    const res = await fetch(`/api/cms/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshCms();
      showToast(`Removed "${name}".`);
    } else {
      setErrorMsg('Failed to delete product.');
    }
  };

  // --- Category Handlers ---
  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCatName('');
    setCatDesc('');
    setCatBanner('');
    setCatVisible(true);
  };

  const startEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.name);
    setCatDesc(cat.description);
    setCatBanner(cat.bannerImage);
    setCatVisible(cat.visible);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const isEdit = Boolean(editingCategoryId);
    const res = await fetch(
      isEdit
        ? `/api/cms/categories/${editingCategoryId}`
        : '/api/cms/categories',
      {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: catName,
          description: catDesc,
          bannerImage: catBanner,
          visible: catVisible,
        }),
      },
    );
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErrorMsg(data.error || 'Failed to save collection.');
    } else {
      await refreshCms();
      resetCategoryForm();
      showToast(isEdit ? 'Collection updated.' : 'Collection created.');
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    const res = await fetch(`/api/cms/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshCms();
      showToast(`Deleted collection "${name}".`);
    } else {
      setErrorMsg('Could not delete collection.');
    }
  };

  // --- Gallery Handlers ---
  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await fetch('/api/cms/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: galTitle,
        category: galCategory,
        mediaType: galType,
        url: galUrl,
        caption: galCaption,
        featuredOnHome: galFeatured,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErrorMsg(data.error || 'Failed to add gallery item.');
    } else {
      await refreshCms();
      setGalTitle('');
      setGalUrl('');
      setGalCaption('');
      showToast('Added media to Store Gallery.');
    }
  };

  const handleToggleGalleryFeatured = async (
    id: string,
    featuredOnHome: boolean,
  ) => {
    const res = await fetch(`/api/cms/gallery/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ featuredOnHome: !featuredOnHome }),
    });
    if (res.ok) {
      await refreshCms();
      showToast('Updated homepage gallery visibility.');
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    const res = await fetch(`/api/cms/gallery/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshCms();
      showToast('Removed gallery item.');
    }
  };

  // --- Settings Handler ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/cms/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsDraft),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to update settings.');
      } else {
        await refreshCms();
        showToast('Store settings and homepage content updated.');
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleMarkEnquiry = async (id: string, status: 'New' | 'Contacted') => {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadEnquiries();
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F7F4EF] text-sm text-[#77736D]">
        Loading Owner Studio...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#F7F4EF] px-5 py-16">
        <div className="w-full max-w-md bg-white border border-[#E8DED1] p-8 sm:p-10 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 mx-auto rounded-full bg-[#171717] text-[#B99A65] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#B99A65] pt-2">
              {cms.settings.businessName}
            </p>
            <h1 className="font-display text-3xl font-medium text-[#171717]">
              {needsSetup ? 'Set Up Owner Studio' : 'Owner Studio Sign In'}
            </h1>
            <p className="text-xs leading-relaxed text-[#77736D]">
              {needsSetup
                ? 'Create an owner passcode (minimum 6 characters) to unlock product, gallery, and store management.'
                : 'Enter your owner passcode to manage collections, products, gallery media, and store details.'}
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3 text-xs bg-[#171717] text-[#F7F4EF] border-l-2 border-[#B99A65]"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="owner-passcode"
                className="block text-xs font-medium uppercase tracking-wider text-[#252525]"
              >
                {needsSetup ? 'Create Passcode' : 'Owner Passcode'}
              </label>
              <input
                id="owner-passcode"
                type="password"
                required
                minLength={6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-4 py-3 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm focus:outline-none focus:border-[#171717]"
              />
            </div>
            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-3.5 text-sm font-medium bg-[#171717] text-[#F7F4EF] hover:bg-[#2A2A2A] transition-colors rounded-sm disabled:opacity-60"
            >
              {authSubmitting
                ? 'Unlocking...'
                : needsSetup
                  ? 'Save Passcode & Open Studio'
                  : 'Sign In to Owner Studio'}
            </button>
          </form>

          <div className="text-center pt-2">
            <Link
              href="/"
              className="text-xs text-[#77736D] hover:text-[#171717] underline underline-offset-4"
            >
              Return to Public Showroom
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const categoryMap = new Map(cms.categories.map((c) => [c.id, c.name]));

  return (
    <div className="bg-[#F7F4EF] min-h-screen pb-24">
      {/* Studio Header */}
      <div className="bg-[#171717] text-[#F7F4EF] border-b border-[#2A2A2A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#B99A65]">
              Content Management System
            </p>
            <h1 className="font-display text-3xl font-medium">
              {cms.settings.businessName} · Owner Studio
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#E8DED1]/30 text-[#F7F4EF] hover:border-[#B99A65] rounded-sm"
            >
              <span>View Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#252525] text-[#E8DED1] hover:bg-[#333] rounded-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-wrap gap-2 pb-4">
          {(
            [
              {
                id: 'products',
                label: `Products (${cms.products.length})`,
                icon: ShoppingBag,
              },
              {
                id: 'categories',
                label: `Collections (${cms.categories.length})`,
                icon: Layers,
              },
              {
                id: 'gallery',
                label: `Store Gallery (${cms.gallery.length})`,
                icon: ImageIcon,
              },
              {
                id: 'settings',
                label: 'Homepage, Banners & Social',
                icon: Settings,
              },
              {
                id: 'enquiries',
                label: `Enquiries (${enquiries.length})`,
                icon: Inbox,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-sm transition-colors ${
                  active
                    ? 'bg-[#B99A65] text-[#171717]'
                    : 'bg-[#252525] text-[#E8DED1] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Banners */}
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-6 space-y-3">
        {notice && (
          <div className="p-3.5 bg-white border border-[#B99A65] text-xs font-medium text-[#171717] flex items-center gap-2">
            <Check className="w-4 h-4 text-[#B99A65]" />
            <span>{notice}</span>
          </div>
        )}
        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 bg-[#171717] text-[#F7F4EF] border-l-2 border-red-400 text-xs"
          >
            {errorMsg}
          </div>
        )}
      </div>

      {/* Main Workspace */}
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-6">
        {/* TAB 1: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#171717]">
                  Clothing Catalog
                </h2>
                <p className="text-xs text-[#77736D]">
                  Add, edit, or remove garments, photos, videos, sizes, colors,
                  and availability.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateProduct}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#171717] text-[#F7F4EF] hover:bg-[#2A2A2A] rounded-sm self-start"
              >
                <Plus className="w-4 h-4 text-[#B99A65]" />
                <span>Add New Product</span>
              </button>
            </div>

            {showProductForm && (
              <form
                onSubmit={handleSaveProduct}
                className="bg-white border border-[#E8DED1] p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-center justify-between border-b border-[#E8DED1] pb-4">
                  <h3 className="font-display text-2xl font-medium text-[#171717]">
                    {productDraft.id ? 'Edit Product' : 'Add New Product'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="text-xs text-[#77736D] hover:text-[#171717]"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-name"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      Product Name *
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      required
                      value={productDraft.name}
                      onChange={(e) =>
                        setProductDraft((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="e.g., Ivory Linen Bandhgala"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-cat"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      Collection / Category *
                    </label>
                    <select
                      id="prod-cat"
                      required
                      value={productDraft.categoryId}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          categoryId: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                    >
                      {cms.categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-price"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      Price in INR (Optional)
                    </label>
                    <input
                      id="prod-price"
                      type="number"
                      min="0"
                      value={productDraft.price}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          price: e.target.value,
                        }))
                      }
                      placeholder="Leave blank for enquiry-based pricing"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-avail"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      Availability
                    </label>
                    <select
                      id="prod-avail"
                      value={productDraft.availability}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          availability: e.target.value as AvailabilityStatus,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                    >
                      {AVAILABILITY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-sizes"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      Sizes (comma-separated)
                    </label>
                    <input
                      id="prod-sizes"
                      type="text"
                      value={productDraft.sizesText}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          sizesText: e.target.value,
                        }))
                      }
                      placeholder="S, M, L, XL or 38, 40, 42"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-colors"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      Colors (comma-separated)
                    </label>
                    <input
                      id="prod-colors"
                      type="text"
                      value={productDraft.colorsText}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          colorsText: e.target.value,
                        }))
                      }
                      placeholder="Warm Ivory, Charcoal"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-desc"
                    className="block text-xs font-medium uppercase tracking-wider"
                  >
                    Description
                  </label>
                  <textarea
                    id="prod-desc"
                    rows={3}
                    value={productDraft.description}
                    onChange={(e) =>
                      setProductDraft((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-fabric"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      Fabric Information
                    </label>
                    <input
                      id="prod-fabric"
                      type="text"
                      value={productDraft.fabric}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          fabric: e.target.value,
                        }))
                      }
                      placeholder="e.g., Chanderi silk-cotton"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-features"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      Features (one per line)
                    </label>
                    <textarea
                      id="prod-features"
                      rows={2}
                      value={productDraft.featuresText}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          featuresText: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-care"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      Care Instructions
                    </label>
                    <input
                      id="prod-care"
                      type="text"
                      value={productDraft.careInstructions}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          careInstructions: e.target.value,
                        }))
                      }
                      placeholder="e.g., Dry clean only"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                    />
                  </div>
                </div>

                {/* Multiple Product Photos */}
                <div className="space-y-3 border-t border-[#E8DED1] pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-medium uppercase tracking-wider">
                      Product Photos ({productDraft.images.length})
                    </span>
                    <MediaUploader
                      accept="image"
                      label="Upload Product Photo"
                      onUploaded={(url) =>
                        setProductDraft((p) => ({
                          ...p,
                          images: [...p.images, url],
                        }))
                      }
                    />
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Or paste image URL (e.g., /images/mens-tailoring.jpg)"
                      className="flex-1 px-3.5 py-2 text-xs bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newImageUrl.trim()) {
                          setProductDraft((p) => ({
                            ...p,
                            images: [...p.images, newImageUrl.trim()],
                          }));
                          setNewImageUrl('');
                        }
                      }}
                      className="px-4 py-2 text-xs font-medium border border-[#171717] rounded-sm"
                    >
                      Add URL
                    </button>
                  </div>

                  {productDraft.images.length > 0 && (
                    <div className="flex flex-wrap gap-3">
                      {productDraft.images.map((img, i) => (
                        <div
                          key={`${img}-${i}`}
                          className="relative w-20 h-24 border border-[#E8DED1] bg-[#F7F4EF]"
                        >
                          <EditorialImage
                            src={img}
                            alt={`Product photo ${i + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            aria-label={`Remove photo ${i + 1}`}
                            onClick={() =>
                              setProductDraft((p) => ({
                                ...p,
                                images: p.images.filter((_, idx) => idx !== i),
                              }))
                            }
                            className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#171717] text-white text-[10px] flex items-center justify-center"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Product Video */}
                <div className="space-y-2 border-t border-[#E8DED1] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label
                      htmlFor="prod-video"
                      className="text-xs font-medium uppercase tracking-wider"
                    >
                      Product Video (Optional)
                    </label>
                    <MediaUploader
                      accept="video"
                      label="Upload Product Video"
                      onUploaded={(url) =>
                        setProductDraft((p) => ({ ...p, videoUrl: url }))
                      }
                    />
                  </div>
                  <input
                    id="prod-video"
                    type="text"
                    value={productDraft.videoUrl}
                    onChange={(e) =>
                      setProductDraft((p) => ({
                        ...p,
                        videoUrl: e.target.value,
                      }))
                    }
                    placeholder="Video URL (MP4 / WebM)"
                    className="w-full px-3.5 py-2 text-xs bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>

                {/* Merchandising Flags */}
                <div className="flex flex-wrap gap-6 pt-2 text-xs font-medium">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productDraft.isNewArrival}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          isNewArrival: e.target.checked,
                        }))
                      }
                    />
                    <span>Show in New Arrivals</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productDraft.isBestSeller}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          isBestSeller: e.target.checked,
                        }))
                      }
                    />
                    <span>Show in Best Sellers</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productDraft.isFeatured}
                      onChange={(e) =>
                        setProductDraft((p) => ({
                          ...p,
                          isFeatured: e.target.checked,
                        }))
                      }
                    />
                    <span>Featured Garment</span>
                  </label>
                </div>

                <div className="pt-4 border-t border-[#E8DED1] flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="px-5 py-2.5 text-xs font-medium border border-[#E8DED1] rounded-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="px-6 py-2.5 text-xs font-medium bg-[#171717] text-[#F7F4EF] rounded-sm disabled:opacity-50"
                  >
                    {savingProduct ? 'Saving...' : 'Save Product'}
                  </button>
                </div>
              </form>
            )}

            {/* Product List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {cms.products.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white border border-[#E8DED1] p-4 flex gap-4"
                >
                  <div className="w-20 h-28 shrink-0 bg-[#E8DED1]/40 overflow-hidden">
                    <EditorialImage
                      src={prod.images[0]}
                      alt={prod.name}
                      fallbackLabel={prod.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] text-[#77736D] truncate">
                        {categoryMap.get(prod.categoryId) ?? 'Uncategorized'} ·{' '}
                        {prod.availability}
                      </p>
                      <h3 className="font-display text-lg font-medium text-[#171717] truncate">
                        {prod.name}
                      </h3>
                      <p className="text-xs text-[#252525] tabular-nums">
                        {formatInrPrice(prod.price) ?? 'Price on enquiry'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => openEditProduct(prod)}
                        aria-label={`Edit ${prod.name}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#E8DED1] hover:border-[#171717] rounded-sm"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod.id, prod.name)}
                        aria-label={`Delete ${prod.name}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#E8DED1] text-red-700 hover:border-red-700 rounded-sm"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: COLLECTIONS / CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveCategory}
              className="lg:col-span-5 bg-white border border-[#E8DED1] p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-medium text-[#171717]">
                {editingCategoryId ? 'Edit Collection' : 'Add New Collection'}
              </h2>
              <div className="space-y-1.5">
                <label
                  htmlFor="cat-name"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  Collection Name *
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g., Wedding Sherwanis"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="cat-desc"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  Short Description
                </label>
                <textarea
                  id="cat-desc"
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="cat-banner"
                    className="text-xs font-medium uppercase tracking-wider"
                  >
                    Banner Image
                  </label>
                  <MediaUploader
                    accept="image"
                    label="Upload Banner"
                    onUploaded={(url) => setCatBanner(url)}
                  />
                </div>
                <input
                  id="cat-banner"
                  type="text"
                  value={catBanner}
                  onChange={(e) => setCatBanner(e.target.value)}
                  placeholder="/images/..."
                  className="w-full px-3.5 py-2 text-xs bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={catVisible}
                  onChange={(e) => setCatVisible(e.target.checked)}
                />
                <span>Visible on public storefront</span>
              </label>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-medium bg-[#171717] text-[#F7F4EF] rounded-sm"
                >
                  {editingCategoryId ? 'Update Collection' : 'Create Collection'}
                </button>
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={resetCategoryForm}
                    className="px-4 py-2.5 text-xs border border-[#E8DED1] rounded-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {cms.categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white border border-[#E8DED1] p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 shrink-0 bg-[#E8DED1]/40 overflow-hidden">
                      <EditorialImage
                        src={cat.bannerImage}
                        alt={cat.name}
                        fallbackLabel={cat.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-xl font-medium text-[#171717] truncate">
                        {cat.name}
                      </p>
                      <p className="text-xs text-[#77736D] truncate">
                        {cat.visible ? 'Visible in Store' : 'Hidden'} · /shop?category=
                        {cat.slug}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditCategory(cat)}
                      aria-label={`Edit ${cat.name}`}
                      className="px-3 py-1.5 text-xs border border-[#E8DED1] rounded-sm"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id, cat.name)}
                      aria-label={`Delete ${cat.name}`}
                      className="px-3 py-1.5 text-xs border border-[#E8DED1] text-red-700 rounded-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: STORE GALLERY */}
        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleAddGalleryItem}
              className="lg:col-span-5 bg-white border border-[#E8DED1] p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-medium text-[#171717]">
                Add Store Photo or Video
              </h2>
              <div className="space-y-1.5">
                <label
                  htmlFor="gal-title"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  Title *
                </label>
                <input
                  id="gal-title"
                  type="text"
                  required
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  placeholder="e.g., Festive Window Display"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="gal-cat"
                    className="block text-xs font-medium uppercase tracking-wider"
                  >
                    Category
                  </label>
                  <select
                    id="gal-cat"
                    value={galCategory}
                    onChange={(e) =>
                      setGalCategory(e.target.value as GalleryCategory)
                    }
                    className="w-full px-3 py-2.5 text-xs bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="gal-type"
                    className="block text-xs font-medium uppercase tracking-wider"
                  >
                    Media Type
                  </label>
                  <select
                    id="gal-type"
                    value={galType}
                    onChange={(e) =>
                      setGalType(e.target.value as GalleryMediaType)
                    }
                    className="w-full px-3 py-2.5 text-xs bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  >
                    <option value="image">Photo</option>
                    <option value="video">Video</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="gal-url"
                    className="text-xs font-medium uppercase tracking-wider"
                  >
                    Media File or URL *
                  </label>
                  <MediaUploader
                    accept="both"
                    label="Upload Photo/Video"
                    onUploaded={(url, type) => {
                      setGalUrl(url);
                      setGalType(type);
                    }}
                  />
                </div>
                <input
                  id="gal-url"
                  type="text"
                  required
                  value={galUrl}
                  onChange={(e) => setGalUrl(e.target.value)}
                  placeholder="/uploads/... or URL"
                  className="w-full px-3.5 py-2 text-xs bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="gal-caption"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  Caption
                </label>
                <textarea
                  id="gal-caption"
                  rows={2}
                  value={galCaption}
                  onChange={(e) => setGalCaption(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={galFeatured}
                  onChange={(e) => setGalFeatured(e.target.checked)}
                />
                <span>Feature in Homepage Gallery Preview</span>
              </label>

              <button
                type="submit"
                className="w-full py-2.5 text-xs font-medium bg-[#171717] text-[#F7F4EF] rounded-sm"
              >
                Add to Store Gallery
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {cms.gallery.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#E8DED1] overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#E8DED1]/40 overflow-hidden">
                    {item.mediaType === 'video' ? (
                      <video
                        src={item.url}
                        controls
                        className="w-full h-full object-cover bg-black"
                      />
                    ) : (
                      <EditorialImage
                        src={item.url}
                        alt={item.title}
                        fallbackLabel={item.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-[#B99A65]">
                        {item.category} · {item.mediaType}
                      </p>
                      <h3 className="font-display text-lg font-medium text-[#171717]">
                        {item.title}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8DED1]">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleGalleryFeatured(
                            item.id,
                            item.featuredOnHome,
                          )
                        }
                        className="text-xs text-[#252525] underline"
                      >
                        {item.featuredOnHome ? 'On Homepage' : 'Add to Home'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGalleryItem(item.id)}
                        className="text-xs text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SETTINGS, BANNERS & SOCIAL */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-[#E8DED1] p-6 sm:p-8 space-y-8"
          >
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-medium text-[#171717] border-b border-[#E8DED1] pb-3">
                Business & Location Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.businessName}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        businessName: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Owner Name
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.ownerName}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        ownerName: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Contact / WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.contactNumber}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        contactNumber: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Location Label
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.locationLabel}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        locationLabel: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Street Address (Optional — only shown if provided)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.streetAddress}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        streetAddress: e.target.value,
                      }))
                    }
                    placeholder="Enter shop number or landmark when ready"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Store Hours
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.storeHours}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        storeHours: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Google Maps Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.googleMapsUrl}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        googleMapsUrl: e.target.value,
                      }))
                    }
                    placeholder="https://maps.google.com/..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Google Maps Embed URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.googleMapsEmbedUrl}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        googleMapsEmbedUrl: e.target.value,
                      }))
                    }
                    placeholder="https://www.google.com/maps/embed?..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-2xl font-medium text-[#171717] border-b border-[#E8DED1] pb-3">
                Social Media Profiles
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Instagram Profile URL
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.instagramUrl}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        instagramUrl: e.target.value,
                      }))
                    }
                    placeholder="https://instagram.com/your_profile"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Facebook Page URL
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.facebookUrl}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        facebookUrl: e.target.value,
                      }))
                    }
                    placeholder="https://facebook.com/your_page"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-2xl font-medium text-[#171717] border-b border-[#E8DED1] pb-3">
                Announcement Bar & Homepage Banners
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.announcementEnabled}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({
                      ...s,
                      announcementEnabled: e.target.checked,
                    }))
                  }
                />
                <span>Show top announcement bar</span>
              </label>
              <input
                type="text"
                value={settingsDraft.announcementText}
                onChange={(e) =>
                  setSettingsDraft((s) => ({
                    ...s,
                    announcementText: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium uppercase tracking-wider">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.heroHeadline}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        heroHeadline: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium uppercase tracking-wider">
                      Hero Banner Image
                    </label>
                    <MediaUploader
                      accept="image"
                      label="Upload Hero Photo"
                      onUploaded={(url) =>
                        setSettingsDraft((s) => ({ ...s, heroImage: url }))
                      }
                    />
                  </div>
                  <input
                    type="text"
                    value={settingsDraft.heroImage}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        heroImage: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 text-xs bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider">
                  Hero Introduction
                </label>
                <textarea
                  rows={2}
                  value={settingsDraft.heroIntro}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({
                      ...s,
                      heroIntro: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium uppercase tracking-wider">
                      Brand Story Image
                    </label>
                    <MediaUploader
                      accept="image"
                      label="Upload Story Photo"
                      onUploaded={(url) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          brandStoryImage: url,
                        }))
                      }
                    />
                  </div>
                  <input
                    type="text"
                    value={settingsDraft.brandStoryImage}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        brandStoryImage: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 text-xs bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium uppercase tracking-wider">
                      Showroom Experience Image
                    </label>
                    <MediaUploader
                      accept="image"
                      label="Upload Showroom Photo"
                      onUploaded={(url) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          storeExperienceImage: url,
                        }))
                      }
                    />
                  </div>
                  <input
                    type="text"
                    value={settingsDraft.storeExperienceImage}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        storeExperienceImage: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 text-xs bg-[#F7F4EF] border border-[#E8DED1] rounded-sm"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8DED1] flex justify-end">
              <button
                type="submit"
                disabled={savingSettings}
                className="px-7 py-3 text-xs font-medium bg-[#171717] text-[#F7F4EF] rounded-sm disabled:opacity-50"
              >
                {savingSettings ? 'Saving Settings...' : 'Save Store Settings'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 5: CUSTOMER ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-medium text-[#171717]">
              Customer Enquiries
            </h2>
            {enquiries.length === 0 ? (
              <div className="bg-white border border-[#E8DED1] p-10 text-center text-sm text-[#77736D]">
                No customer enquiries submitted yet.
              </div>
            ) : (
              <div className="space-y-3">
                {enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="bg-white border border-[#E8DED1] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[#77736D]">
                        <span className="font-semibold text-[#171717]">
                          {enq.name}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{enq.phone}</span>
                        {enq.email && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{enq.email}</span>
                          </>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[#B99A65]">
                        {enq.subject}
                      </p>
                      <p className="text-sm text-[#252525]">{enq.message}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleMarkEnquiry(
                            enq.id,
                            enq.status === 'New' ? 'Contacted' : 'New',
                          )
                        }
                        className={`px-3.5 py-2 text-xs font-medium rounded-sm border ${
                          enq.status === 'Contacted'
                            ? 'bg-[#E8DED1] text-[#171717] border-[#E8DED1]'
                            : 'bg-[#171717] text-[#F7F4EF] border-[#171717]'
                        }`}
                      >
                        {enq.status === 'Contacted'
                          ? 'Contacted'
                          : 'Mark Contacted'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
