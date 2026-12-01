'use client';

import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';

interface MediaUploaderProps {
  accept: 'image' | 'video' | 'both';
  label: string;
  onUploaded: (url: string, mediaType: 'image' | 'video') => void;
}

export function MediaUploader({
  accept,
  label,
  onUploaded,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const acceptMime =
    accept === 'image'
      ? 'image/jpeg,image/png,image/webp,image/avif'
      : accept === 'video'
        ? 'video/mp4,video/webm,video/quicktime'
        : 'image/*,video/mp4,video/webm';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as {
        url?: string;
        mediaType?: 'image' | 'video';
        error?: string;
      };
      if (!res.ok || !data.url) {
        setError(data.error || 'Upload failed.');
      } else {
        onUploaded(data.url, data.mediaType ?? 'image');
      }
    } catch {
      setError('Upload failed due to a network error.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <input
        ref={inputRef}
        type="file"
        accept={acceptMime}
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#171717] text-[#171717] bg-white hover:bg-[#171717] hover:text-[#F7F4EF] transition-colors rounded-sm disabled:opacity-50"
      >
        <Upload className="w-3.5 h-3.5" />
        <span>{uploading ? 'Uploading...' : label}</span>
      </button>
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
