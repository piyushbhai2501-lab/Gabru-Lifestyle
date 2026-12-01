import React from 'react';
import type { Metadata } from 'next';
import { AboutClient } from '@/components/AboutClient';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about Gabru LifeStyle, founded by Akshay in Jobner, Rajasthan—our fashion philosophy, curated fabrics, and personal showroom experience.',
};

export default function AboutPage() {
  return <AboutClient />;
}
