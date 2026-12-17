import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Maximize2, RotateCcw, Upload, Check, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useMediaUrl } from '../hooks/useMediaUrl';
import { MediaAsset } from '../types/site';

interface EditableImageProps {
  asset: MediaAsset;
  defaultAsset?: MediaAsset;
  uploadFolder?: string;
  onUpdate: (nextAsset: MediaAsset) => void;
  className?: string;
  containerClassName?: string;
  showCaption?: boolean;
  captionClassName?: string;
  renderFallback?: () => React.ReactNode;
  compactControls?: boolean;
}

export function EditableImage({
  asset,
  defaultAsset,
  uploadFolder = 'images',
  onUpdate,
  className = 'w-full h-full',
  containerClassName = '',
  showCaption = false,
  captionClassName = 'text-xs font-serif text-stone-500 italic mt-2',
  renderFallback,
  compactControls = false,
}: EditableImageProps) {
  const { isEditingActive, uploadImageAsset, restoreDefaultImage, addToast } = useSite();
  const resolvedUrl = useMediaUrl(asset);
  const [imgError, setImgError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingMeta, setEditingMeta] = useState(false);
  const [altDraft, setAltDraft] = useState(asset.alt);
  const [captionDraft, setCaptionDraft] = useState(asset.caption ?? '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const next = await uploadImageAsset(file, asset, uploadFolder);
      setImgError(false);
      onUpdate(next);
      addToast('Image uploaded to pjssm-media and saved.', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload image.';
      addToast(message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleToggleFit = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextFit = asset.fit === 'cover' ? 'contain' : 'cover';
    onUpdate({ ...asset, fit: nextFit });
    addToast(`Image fit set to ${nextFit}.`, 'info');
  };

  const handleRestore = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!defaultAsset) return;
    const restored = await restoreDefaultImage(asset, defaultAsset);
    setImgError(false);
    onUpdate(restored);
    addToast('Restored default image.', 'info');
  };

  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onUpdate({
      ...asset,
      alt: altDraft.trim() || asset.alt,
      caption: captionDraft.trim(),
    });
    setEditingMeta(false);
    addToast('Image details updated.', 'success');
  };

  const fitClass = asset.fit === 'contain' ? 'object-contain' : 'object-cover';
  const showImage = Boolean(resolvedUrl) && !imgError;

  return (
    <figure className={`relative ${containerClassName}`}>
      <div className="relative w-full h-full overflow-hidden">
        {showImage ? (
          <img
            src={resolvedUrl ?? undefined}
            alt={asset.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`${className} ${fitClass}`}
          />
        ) : renderFallback ? (
          renderFallback()
        ) : (
          <div className="w-full h-full min-h-[140px] bg-stone-100 border border-stone-200 flex flex-col items-center justify-center p-6 text-center text-stone-500">
            <ImageIcon className="w-8 h-8 mb-2 text-stone-400" />
            <span className="text-xs font-medium text-stone-600">{asset.alt}</span>
          </div>
        )}

        {isEditingActive && (
          <div
            className={`absolute inset-0 bg-stone-950/55 transition-opacity flex flex-col items-center justify-center gap-2 p-3 z-10 ${
              uploading ? 'opacity-100' : 'opacity-0 hover:opacity-100 focus-within:opacity-100'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                disabled={uploading}
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-60 rounded-md shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : compactControls ? 'Upload' : 'Replace Photo'}
              </button>

              {!compactControls && !uploading && (
                <>
                  <button
                    type="button"
                    onClick={handleToggleFit}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-900 bg-white hover:bg-stone-100 rounded-md shadow-sm cursor-pointer whitespace-nowrap"
                    title="Toggle Cover / Contain"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Fit: {asset.fit}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAltDraft(asset.alt);
                      setCaptionDraft(asset.caption ?? '');
                      setEditingMeta(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-900 bg-white hover:bg-stone-100 rounded-md shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    Caption
                  </button>
                </>
              )}

              {defaultAsset && asset.source === 'supabase' && !uploading && (
                <button
                  type="button"
                  onClick={handleRestore}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-stone-800 hover:bg-stone-900 rounded-md shadow-sm cursor-pointer whitespace-nowrap"
                  title="Restore default image"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {compactControls ? 'Reset' : 'Restore'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {showCaption && asset.caption && (
        <figcaption className={`select-text ${captionClassName}`}>{asset.caption}</figcaption>
      )}

      {isEditingActive && editingMeta && (
        <form
          onSubmit={handleSaveMeta}
          onClick={(e) => e.stopPropagation()}
          className="mt-2 p-3 bg-white border border-amber-400 rounded-lg shadow-md space-y-2 text-left z-20 relative"
        >
          <div>
            <label className="block text-[11px] font-medium text-stone-600 mb-1">
              Alt Description
            </label>
            <input
              type="text"
              value={altDraft}
              onChange={(e) => setAltDraft(e.target.value)}
              className="w-full text-xs border border-stone-300 rounded px-2.5 py-1.5 text-stone-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-stone-600 mb-1">
              Caption (optional)
            </label>
            <input
              type="text"
              value={captionDraft}
              onChange={(e) => setCaptionDraft(e.target.value)}
              className="w-full text-xs border border-stone-300 rounded px-2.5 py-1.5 text-stone-900"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingMeta(false)}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-stone-600 bg-stone-100 rounded cursor-pointer"
            >
              <X className="w-3 h-3" /> Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-white bg-amber-600 rounded cursor-pointer"
            >
              <Check className="w-3 h-3" /> Save
            </button>
          </div>
        </form>
      )}
    </figure>
  );
}
