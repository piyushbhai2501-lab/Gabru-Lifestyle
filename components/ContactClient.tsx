'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ExternalLink,
  Facebook,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { useCms } from './CmsProvider';
import {
  buildGoogleMapsFallbackUrl,
  buildWhatsAppUrl,
} from '@/lib/cms-logic';

export function ContactClient() {
  const { cms } = useCms();
  const { settings } = cms;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Store Visit / Collection Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const whatsappUrl = buildWhatsAppUrl({
    contactNumber: settings.contactNumber,
    countryCode: settings.whatsappCountryCode,
    message: `Hello ${settings.businessName}, I would like to connect regarding your showroom in ${settings.locationLabel}.`,
  });

  const mapsUrl = buildGoogleMapsFallbackUrl(settings);
  const hasEmbedUrl =
    Boolean(settings.googleMapsEmbedUrl?.trim()) &&
    settings.googleMapsEmbedUrl.trim().startsWith('https://www.google.com/maps/embed');
  const hasInstagram = Boolean(settings.instagramUrl?.trim());
  const hasFacebook = Boolean(settings.facebookUrl?.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, subject, message }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Unable to submit enquiry.');
      } else {
        setSubmitted(true);
        setName('');
        setPhone('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setError('Network error while sending enquiry. Please try WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F7F4EF] min-h-screen pb-24">
      {/* Header */}
      <section className="bg-[#171717] text-[#F7F4EF] border-b border-[#2A2A2A] py-16 px-5 sm:px-8">
        <div className="max-w-[1280px] mx-auto space-y-4">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#B99A65]">
            Visit & Connect
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#F7F4EF]">
            Contact & Visit {settings.businessName}
          </h1>
          <p className="text-sm sm:text-base text-[#E8DED1]/80 max-w-2xl leading-relaxed">
            Reach out directly for availability, sizing questions, or to plan
            your visit to our physical showroom in {settings.locationLabel}.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Store Details, Maps & Social */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white border border-[#E8DED1] p-6 sm:p-8 space-y-6">
            <div className="space-y-1 border-b border-[#E8DED1] pb-4">
              <p className="text-xs font-medium uppercase tracking-wider text-[#B99A65]">
                Store Information
              </p>
              <h2 className="font-display text-3xl font-medium text-[#171717]">
                {settings.businessName}
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <User className="w-4 h-4 text-[#B99A65] mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-[#77736D]">Owner</span>
                  <span className="font-medium text-[#171717]">
                    {settings.ownerName}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#B99A65] mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-[#77736D]">
                    Phone & WhatsApp
                  </span>
                  <a
                    href={`tel:+91${settings.contactNumber.replace(/\D/g, '')}`}
                    className="font-medium text-[#171717] tabular-nums hover:text-[#B99A65]"
                  >
                    +91 {settings.contactNumber}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#B99A65] mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-[#77736D]">Location</span>
                  {settings.streetAddress && (
                    <span className="block text-[#171717]">
                      {settings.streetAddress}
                    </span>
                  )}
                  <span className="font-medium text-[#171717]">
                    {settings.locationLabel}
                  </span>
                  {settings.storeHours && (
                    <span className="block text-xs text-[#77736D] mt-1">
                      {settings.storeHours}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium bg-[#171717] text-[#F7F4EF] hover:bg-[#2B2B2B] transition-colors rounded-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#B99A65]" />
                <span>Chat on WhatsApp</span>
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-medium border border-[#E8DED1] bg-[#F7F4EF] text-[#171717] hover:border-[#171717] transition-colors rounded-sm"
              >
                <MapPin className="w-3.5 h-3.5 text-[#B99A65]" />
                <span>Open Jobner in Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Google Maps Location Card / Optional Embed */}
          <div className="bg-white border border-[#E8DED1] overflow-hidden">
            {hasEmbedUrl ? (
              <iframe
                title={`${settings.businessName} Google Maps Location`}
                src={settings.googleMapsEmbedUrl}
                className="w-full h-64 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="p-6 space-y-3 bg-[#E8DED1]/25">
                <p className="text-xs font-medium uppercase tracking-wider text-[#B99A65]">
                  Google Maps Location
                </p>
                <h3 className="font-display text-2xl font-medium text-[#171717]">
                  {settings.locationLabel}
                </h3>
                <p className="text-xs leading-relaxed text-[#77736D]">
                  {settings.streetAddress
                    ? `${settings.streetAddress}, ${settings.locationLabel}`
                    : 'Only verified store address details are displayed here. Use the button above to locate Jobner on Google Maps, or add your exact Google Maps pin URL in Owner Studio.'}
                </p>
              </div>
            )}
          </div>

          {/* Social Media Integration */}
          <div
            id="social-profiles"
            className="bg-white border border-[#E8DED1] p-6 sm:p-8 space-y-4"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-[#B99A65]">
              Social Media
            </p>
            <h3 className="font-display text-2xl font-medium text-[#171717]">
              Follow {settings.businessName}
            </h3>

            <div className="space-y-3 pt-1">
              {hasInstagram ? (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 border border-[#E8DED1] hover:border-[#171717] transition-colors rounded-sm"
                >
                  <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#171717]">
                    <Instagram className="w-4 h-4 text-[#B99A65]" />
                    <span>Instagram Profile</span>
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#77736D]" />
                </a>
              ) : (
                <div className="p-3.5 border border-[#E8DED1] bg-[#F7F4EF] text-xs text-[#77736D] space-y-1">
                  <span className="inline-flex items-center gap-2 font-medium text-[#252525]">
                    <Instagram className="w-4 h-4 text-[#B99A65]" />
                    <span>Instagram URL not added yet</span>
                  </span>
                  <p>
                    Add your official Instagram profile link in{' '}
                    <Link
                      href="/admin"
                      className="underline text-[#171717] font-medium"
                    >
                      Owner Studio
                    </Link>
                    . Live Instagram feed embedding requires Meta Graph API
                    authentication.
                  </p>
                </div>
              )}

              {hasFacebook ? (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 border border-[#E8DED1] hover:border-[#171717] transition-colors rounded-sm"
                >
                  <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#171717]">
                    <Facebook className="w-4 h-4 text-[#B99A65]" />
                    <span>Facebook Page</span>
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#77736D]" />
                </a>
              ) : (
                <div className="p-3.5 border border-[#E8DED1] bg-[#F7F4EF] text-xs text-[#77736D] space-y-1">
                  <span className="inline-flex items-center gap-2 font-medium text-[#252525]">
                    <Facebook className="w-4 h-4 text-[#B99A65]" />
                    <span>Facebook URL not added yet</span>
                  </span>
                  <p>
                    Connect your Facebook Page URL in{' '}
                    <Link
                      href="/admin"
                      className="underline text-[#171717] font-medium"
                    >
                      Owner Studio
                    </Link>{' '}
                    when ready.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Business Enquiry Form */}
        <div className="lg:col-span-7 bg-white border border-[#E8DED1] p-6 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-[#E8DED1] pb-5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#B99A65]">
              Direct Store Enquiry
            </p>
            <h2 className="font-display text-3xl font-medium text-[#171717]">
              Send an Enquiry to {settings.ownerName}
            </h2>
            <p className="text-sm text-[#77736D]">
              Ask about garment availability, sizes, occasion styling, or store
              timings before visiting us in {settings.locationLabel}.
            </p>
          </div>

          {submitted ? (
            <div className="py-10 px-6 bg-[#F7F4EF] border border-[#E8DED1] space-y-4 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#B99A65] mx-auto" />
              <h3 className="font-display text-2xl font-medium text-[#171717]">
                Enquiry Received
              </h3>
              <p className="text-sm text-[#77736D] max-w-md mx-auto">
                Thank you for reaching out to {settings.businessName}. Your
                message has been saved for {settings.ownerName}. For an
                immediate response, you can also message us on WhatsApp.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#171717] text-[#F7F4EF] rounded-sm"
                >
                  <MessageCircle className="w-4 h-4 text-[#B99A65]" />
                  <span>Continue on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 text-xs font-medium border border-[#E8DED1] bg-white text-[#171717] rounded-sm"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {error && (
                <div
                  role="alert"
                  className="p-3.5 text-xs bg-[#171717] text-[#F7F4EF] border-l-2 border-[#B99A65]"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-name"
                    className="block text-xs font-medium uppercase tracking-wider text-[#252525]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-3 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-phone"
                    className="block text-xs font-medium uppercase tracking-wider text-[#252525]"
                  >
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="enquiry-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-4 py-3 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-email"
                    className="block text-xs font-medium uppercase tracking-wider text-[#252525]"
                  >
                    Email (Optional)
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-subject"
                    className="block text-xs font-medium uppercase tracking-wider text-[#252525]"
                  >
                    Enquiry Topic
                  </label>
                  <select
                    id="enquiry-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm focus:outline-none focus:border-[#171717]"
                  >
                    <option value="Store Visit / Collection Enquiry">
                      Store Visit / Collection Enquiry
                    </option>
                    <option value="Product Availability & Sizing">
                      Product Availability & Sizing
                    </option>
                    <option value="Festive & Wedding Outfits">
                      Festive & Wedding Outfits
                    </option>
                    <option value="General Store Question">
                      General Store Question
                    </option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="enquiry-message"
                  className="block text-xs font-medium uppercase tracking-wider text-[#252525]"
                >
                  Message *
                </label>
                <textarea
                  id="enquiry-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share the garments, sizes, or occasion you are looking for..."
                  className="w-full px-4 py-3 text-sm bg-[#F7F4EF] border border-[#E8DED1] rounded-sm focus:outline-none focus:border-[#171717]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-medium bg-[#171717] text-[#F7F4EF] hover:bg-[#2A2A2A] disabled:opacity-60 transition-colors rounded-sm"
              >
                <Send className="w-4 h-4 text-[#B99A65]" />
                <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
