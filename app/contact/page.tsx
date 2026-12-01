import React from 'react';
import type { Metadata } from 'next';
import { ContactClient } from '@/components/ContactClient';

export const metadata: Metadata = {
  title: 'Contact & Visit Us',
  description:
    'Visit Gabru LifeStyle in Jobner, Rajasthan or contact owner Akshay directly at +91 9588283808 via WhatsApp or enquiry form.',
};

export default function ContactPage() {
  return <ContactClient />;
}
