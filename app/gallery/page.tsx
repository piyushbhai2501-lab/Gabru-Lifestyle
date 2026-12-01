import React from 'react';
import type { Metadata } from 'next';
import { GalleryClient } from '@/components/GalleryClient';

export const metadata: Metadata = {
  title: 'Store Gallery',
  description:
    'Explore showroom photography, garment displays, collections, and behind-the-scenes videos from Gabru LifeStyle in Jobner, Rajasthan.',
};

export default function GalleryPage() {
  return <GalleryClient />;
}
