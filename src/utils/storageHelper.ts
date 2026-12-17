import { supabase, isSupabaseConfigured } from '../lib/supabase';

export const PJSSM_MEDIA_BUCKET = 'pjssm-media';
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_DOC_BYTES = 15 * 1024 * 1024; // 15 MB

export function generateRecordId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function sanitizeFileName(name: string): string {
  const base = name.trim().replace(/[^a-zA-Z0-9._-]/g, '_');
  return base || 'file';
}

export function validateUploadFile(file: File, kind: 'image' | 'document'): string | null {
  if (kind === 'image') {
    if (!file.type.startsWith('image/')) {
      return 'Please select a valid image file.';
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return `Image "${file.name}" exceeds the 5 MB limit (${formatFileSize(file.size)}).`;
    }
  } else {
    const isImg = file.type.startsWith('image/');
    const limit = isImg ? MAX_IMAGE_BYTES : MAX_DOC_BYTES;
    const limitLabel = isImg ? '5 MB' : '15 MB';
    if (file.size > limit) {
      return `File "${file.name}" exceeds the ${limitLabel} limit (${formatFileSize(file.size)}).`;
    }
  }
  return null;
}

export async function uploadToPjssmMedia(
  file: File,
  folder: string,
  kind: 'image' | 'document'
): Promise<{ url: string; path: string }> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  const validationError = validateUploadFile(file, kind);
  if (validationError) {
    throw new Error(validationError);
  }

  const rand = Math.random().toString(36).slice(2, 7);
  const path = `${folder}/${Date.now()}-${rand}-${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(PJSSM_MEDIA_BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Upload to pjssm-media failed.');
  }

  const { data } = supabase.storage.from(PJSSM_MEDIA_BUCKET).getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error('Could not resolve public URL for uploaded file.');
  }

  return { url: data.publicUrl, path };
}

export async function deleteFromPjssmMedia(path?: string | null): Promise<void> {
  if (!path || !isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.storage.from(PJSSM_MEDIA_BUCKET).remove([path]);
  if (error) {
    console.warn('Failed to remove old file from pjssm-media:', error.message);
  }
}

export function isSafeMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let value = bytes;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value >= 10 || idx === 0 ? Math.round(value) : value.toFixed(1)} ${units[idx]}`;
}

export function getFileTypeLabel(fileName: string, mimeType: string): string {
  const ext = fileName.split('.').pop()?.trim().toUpperCase();
  if (ext && ext.length <= 5) return ext;
  if (mimeType.includes('pdf')) return 'PDF';
  if (mimeType.includes('word')) return 'DOCX';
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'XLSX';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'PPTX';
  if (mimeType.startsWith('image/')) return 'IMAGE';
  return 'FILE';
}
