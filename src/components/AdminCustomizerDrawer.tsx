import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_SITE_CONFIG, THEME_PRESETS } from '../data/defaultSiteConfig';
import { useSite } from '../context/SiteContext';
import { useMediaUrl } from '../hooks/useMediaUrl';
import {
  AcademicWing,
  EventProgram,
  GalleryPhoto,
  MediaAsset,
  NoticeCategory,
  NoticeItem,
  SectionVisibility,
} from '../types/site';
import { deleteFromPjssmMedia, generateRecordId } from '../utils/storageHelper';
import { DrawerAttachmentEditor } from './FileAttachments';
import { ConfirmModal } from './Modals';

type DrawerTab = 'appearance' | 'identity' | 'academics' | 'events' | 'notices';

function moveItem<T>(list: T[], fromIndex: number, direction: -1 | 1): T[] {
  const toIndex = fromIndex + direction;
  if (toIndex < 0 || toIndex >= list.length) return list;
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

function DrawerImagePicker({
  label,
  asset,
  defaultAsset,
  uploadFolder = 'images',
  onChange,
}: {
  label: string;
  asset: MediaAsset;
  defaultAsset?: MediaAsset;
  uploadFolder?: string;
  onChange: (next: MediaAsset) => void;
}) {
  const { uploadImageAsset, restoreDefaultImage, addToast } = useSite();
  const previewUrl = useMediaUrl(asset);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const next = await uploadImageAsset(file, asset, uploadFolder);
      onChange(next);
      addToast(`${label} uploaded to pjssm-media.`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : `Failed to upload ${label}.`;
      addToast(msg, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-stone-800">{label}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              onChange({ ...asset, fit: asset.fit === 'cover' ? 'contain' : 'cover' })
            }
            className="px-2 py-1 text-[11px] font-medium bg-white border border-stone-300 rounded text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            Fit: {asset.fit}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-60 rounded cursor-pointer"
          >
            <Upload className="w-3 h-3" />
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
          {defaultAsset && asset.source === 'supabase' && !uploading && (
            <button
              type="button"
              onClick={async () => {
                const restored = await restoreDefaultImage(asset, defaultAsset);
                onChange(restored);
                addToast(`${label} restored to default.`, 'info');
              }}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-100 rounded cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Restore
            </button>
          )}
        </div>
      </div>

      {previewUrl && (
        <div className="h-24 w-full rounded border border-stone-200 bg-white overflow-hidden">
          <img
            src={previewUrl}
            alt={asset.alt}
            referrerPolicy="no-referrer"
            className={`w-full h-full ${asset.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
          />
        </div>
      )}
    </div>
  );
}

export function AdminCustomizerDrawer() {
  const {
    config,
    showAdminChrome,
    customizerOpen,
    setCustomizerOpen,
    updateConfig,
    addToast,
  } = useSite();

  const [tab, setTab] = useState<DrawerTab>('appearance');
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    if (!customizerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmDelete) {
        setCustomizerOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [customizerOpen, confirmDelete, setCustomizerOpen]);

  if (!showAdminChrome || !customizerOpen) return null;

  const visibilityItems: Array<{ key: keyof SectionVisibility; label: string }> = [
    { key: 'about', label: 'About Us & Mission' },
    { key: 'academics', label: 'Academics (Classes 1–10)' },
    { key: 'magazine', label: "Scholar's Voice (Magazine)" },
    { key: 'events', label: 'Life at PJSSM (Programs & Events)' },
    { key: 'gallery', label: 'School Photo Gallery' },
    { key: 'notices', label: 'Notices, Circulars & Downloads' },
  ];

  const handleAddWing = () => {
    const nextNum = String(config.academics.wings.length + 1).padStart(2, '0');
    const newWing: AcademicWing = {
      id: generateRecordId('wing'),
      indexLabel: `${nextNum}.`,
      title: 'New Academic Program',
      classesRange: 'Classes 1 – 10',
      description: 'Describe curriculum goals, activities, and evaluation structure.',
      subjectsHighlight: 'Core Subjects · Co-Curriculars',
    };
    updateConfig(
      (prev) => ({
        ...prev,
        academics: { ...prev.academics, wings: [...prev.academics.wings, newWing] },
      }),
      'Added new academic wing card.'
    );
  };

  const handleAddEvent = () => {
    const newEvent: EventProgram = {
      id: generateRecordId('event'),
      title: 'New School Program',
      dateLabel: 'Academic Session 2026',
      category: 'Campus Life',
      summary: 'Brief overview of the school program or celebration.',
      fullStory: 'Write the full story and highlights for students and parents here.',
      image: { ...DEFAULT_SITE_CONFIG.hero.featuredImage, alt: 'New PJSSM Event' },
      attachments: [],
    };
    updateConfig(
      (prev) => ({
        ...prev,
        eventsSection: {
          ...prev.eventsSection,
          items: [newEvent, ...prev.eventsSection.items],
        },
      }),
      'Added new event card.'
    );
  };

  const handleAddGalleryPhoto = () => {
    const newPhoto: GalleryPhoto = {
      id: generateRecordId('gal'),
      title: 'New Campus Photograph',
      dateLabel: 'PJSSM Noamundi',
      image: { ...DEFAULT_SITE_CONFIG.about.campusImage, alt: 'PJSSM Gallery Photo' },
    };
    updateConfig(
      (prev) => ({
        ...prev,
        gallerySection: {
          ...prev.gallerySection,
          items: [newPhoto, ...prev.gallerySection.items],
        },
      }),
      'Added new gallery photo slot.'
    );
  };

  const handleAddNotice = () => {
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const newNotice: NoticeItem = {
      id: generateRecordId('notice'),
      title: 'New School Circular',
      category: 'Circulars',
      date: today,
      pinned: false,
      description: 'Enter notice instructions, dates, and guidelines for parents and students.',
      attachments: [],
    };
    updateConfig(
      (prev) => ({
        ...prev,
        noticesSection: {
          ...prev.noticesSection,
          items: [newNotice, ...prev.noticesSection.items],
        },
      }),
      'Added new notice.'
    );
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 backdrop-blur-[1px]"
        onClick={() => setCustomizerOpen(false)}
      >
        <aside
          className="w-full max-w-xl h-full bg-white shadow-2xl border-l border-stone-200 flex flex-col"
          onClick={(e) => e.stopPropagation()}
          aria-label="Site Customizer Drawer"
        >
          {/* Drawer Header */}
          <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between bg-[#FFFBF2]">
            <div>
              <h2 className="text-lg font-editorial font-semibold text-stone-950">
                PJSSM Site Customizer
              </h2>
              <p className="text-xs text-stone-500">
                All text, color, photo, and PDF changes save automatically.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCustomizerOpen(false)}
              className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg cursor-pointer"
              aria-label="Close customizer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Tabs */}
          <div className="px-4 py-2.5 border-b border-stone-200 flex items-center gap-1 overflow-x-auto bg-stone-50">
            {[
              { id: 'appearance', label: 'Appearance' },
              { id: 'identity', label: 'Identity & Hero' },
              { id: 'academics', label: 'Academics & Magazine' },
              { id: 'events', label: 'Events & Gallery' },
              { id: 'notices', label: 'Notices & PDFs' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as DrawerTab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                  tab === t.id
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-700 hover:bg-stone-200/70'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {tab === 'appearance' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-stone-900">Academic Theme Presets</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {THEME_PRESETS.map((preset) => {
                      const active = config.theme.presetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            updateConfig(
                              (prev) => ({
                                ...prev,
                                theme: {
                                  presetId: preset.id,
                                  primaryColor: preset.primaryColor,
                                  accentColor: preset.accentColor,
                                  creamColor: preset.creamColor,
                                },
                              }),
                              `Applied "${preset.name}" theme.`
                            )
                          }
                          className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-amber-600 bg-amber-50/50'
                              : 'border-stone-200 hover:border-stone-300 bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <span
                              className="w-4 h-4 rounded-full border border-black/10"
                              style={{ backgroundColor: preset.primaryColor }}
                            />
                            <span
                              className="w-4 h-4 rounded-full border border-black/10"
                              style={{ backgroundColor: preset.accentColor }}
                            />
                            <span
                              className="w-4 h-4 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.creamColor }}
                            />
                          </div>
                          <p className="text-xs font-medium text-stone-900">{preset.name}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-stone-200">
                  <h3 className="text-sm font-semibold text-stone-900">Custom Color Pickers</h3>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="block space-y-1 text-xs text-stone-700">
                      <span>Primary (Indigo)</span>
                      <input
                        type="color"
                        value={config.theme.primaryColor}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              presetId: 'custom',
                              primaryColor: e.target.value,
                            },
                          }))
                        }
                        className="w-full h-10 rounded border border-stone-300 cursor-pointer"
                      />
                    </label>

                    <label className="block space-y-1 text-xs text-stone-700">
                      <span>Accent (Saffron)</span>
                      <input
                        type="color"
                        value={config.theme.accentColor}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              presetId: 'custom',
                              accentColor: e.target.value,
                            },
                          }))
                        }
                        className="w-full h-10 rounded border border-stone-300 cursor-pointer"
                      />
                    </label>

                    <label className="block space-y-1 text-xs text-stone-700">
                      <span>Canvas (Cream)</span>
                      <input
                        type="color"
                        value={config.theme.creamColor}
                        onChange={(e) =>
                          updateConfig((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              presetId: 'custom',
                              creamColor: e.target.value,
                            },
                          }))
                        }
                        className="w-full h-10 rounded border border-stone-300 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-stone-200">
                  <h3 className="text-sm font-semibold text-stone-900">Section Visibility</h3>
                  <div className="space-y-2">
                    {visibilityItems.map((item) => (
                      <label
                        key={item.key}
                        className="flex items-center justify-between p-3 bg-stone-50 border border-stone-200 rounded-lg cursor-pointer"
                      >
                        <span className="text-xs font-medium text-stone-800">{item.label}</span>
                        <input
                          type="checkbox"
                          checked={config.visibility[item.key]}
                          onChange={(e) =>
                            updateConfig((prev) => ({
                              ...prev,
                              visibility: {
                                ...prev.visibility,
                                [item.key]: e.target.checked,
                              },
                            }))
                          }
                          className="w-4 h-4 accent-amber-600 cursor-pointer"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'identity' && (
              <div className="space-y-4">
                <DrawerImagePicker
                  label="School Logo / Crest"
                  uploadFolder="identity"
                  asset={config.identity.logo}
                  defaultAsset={DEFAULT_SITE_CONFIG.identity.logo}
                  onChange={(nextLogo) =>
                    updateConfig((prev) => ({
                      ...prev,
                      identity: { ...prev.identity, logo: nextLogo },
                    }))
                  }
                />

                <DrawerImagePicker
                  label="Hero Featured Photo (School Life)"
                  uploadFolder="hero"
                  asset={config.hero.featuredImage}
                  defaultAsset={DEFAULT_SITE_CONFIG.hero.featuredImage}
                  onChange={(nextImg) =>
                    updateConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, featuredImage: nextImg },
                    }))
                  }
                />

                <DrawerImagePicker
                  label="About Us Campus Photo"
                  uploadFolder="about"
                  asset={config.about.campusImage}
                  defaultAsset={DEFAULT_SITE_CONFIG.about.campusImage}
                  onChange={(nextImg) =>
                    updateConfig((prev) => ({
                      ...prev,
                      about: { ...prev.about, campusImage: nextImg },
                    }))
                  }
                />

                <div className="space-y-3 pt-2 border-t border-stone-200">
                  {[
                    {
                      label: 'Full Official School Name',
                      val: config.identity.schoolName,
                      onChange: (v: string) =>
                        updateConfig((p) => ({
                          ...p,
                          identity: { ...p.identity, schoolName: v },
                        })),
                    },
                    {
                      label: 'Navbar Short Name',
                      val: config.identity.shortName,
                      onChange: (v: string) =>
                        updateConfig((p) => ({
                          ...p,
                          identity: { ...p.identity, shortName: v },
                        })),
                    },
                    {
                      label: 'Campus Address',
                      val: config.identity.address,
                      onChange: (v: string) =>
                        updateConfig((p) => ({
                          ...p,
                          identity: { ...p.identity, address: v },
                        })),
                    },
                    {
                      label: 'Official Badge Text',
                      val: config.identity.udiseBadge,
                      onChange: (v: string) =>
                        updateConfig((p) => ({
                          ...p,
                          identity: { ...p.identity, udiseBadge: v },
                        })),
                    },
                    {
                      label: 'UDISE Code',
                      val: config.identity.udiseCode,
                      onChange: (v: string) =>
                        updateConfig((p) => ({
                          ...p,
                          identity: { ...p.identity, udiseCode: v },
                        })),
                    },
                    {
                      label: 'Classes Label',
                      val: config.identity.classesLabel,
                      onChange: (v: string) =>
                        updateConfig((p) => ({
                          ...p,
                          identity: { ...p.identity, classesLabel: v },
                        })),
                    },
                    {
                      label: 'Phone',
                      val: config.identity.phone,
                      onChange: (v: string) =>
                        updateConfig((p) => ({
                          ...p,
                          identity: { ...p.identity, phone: v },
                        })),
                    },
                    {
                      label: 'Email',
                      val: config.identity.email,
                      onChange: (v: string) =>
                        updateConfig((p) => ({
                          ...p,
                          identity: { ...p.identity, email: v },
                        })),
                    },
                    {
                      label: 'Office Hours',
                      val: config.identity.officeHours,
                      onChange: (v: string) =>
                        updateConfig((p) => ({
                          ...p,
                          identity: { ...p.identity, officeHours: v },
                        })),
                    },
                    {
                      label: 'Hero Headline',
                      val: config.hero.headline,
                      onChange: (v: string) =>
                        updateConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, headline: v },
                        })),
                    },
                  ].map((field) => (
                    <label key={field.label} className="block space-y-1">
                      <span className="text-xs font-medium text-stone-700">{field.label}</span>
                      <input
                        type="text"
                        value={field.val}
                        onChange={(e) => field.onChange(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md text-stone-900"
                      />
                    </label>
                  ))}

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-stone-700">Hero Intro Paragraph</span>
                    <textarea
                      rows={3}
                      value={config.hero.intro}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, intro: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md text-stone-900"
                    />
                  </label>
                </div>
              </div>
            )}

            {tab === 'academics' && (
              <div className="space-y-6">
                {/* Academic Wings */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-stone-900">Academic Wings</h3>
                    <button
                      type="button"
                      onClick={handleAddWing}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-md cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Wing
                    </button>
                  </div>

                  {config.academics.wings.map((wing, idx) => (
                    <div
                      key={wing.id}
                      className="p-3.5 bg-stone-50 border border-stone-200 rounded-lg space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-stone-800">
                          {wing.indexLabel} {wing.title}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              updateConfig((p) => ({
                                ...p,
                                academics: {
                                  ...p.academics,
                                  wings: moveItem(p.academics.wings, idx, -1),
                                },
                              }))
                            }
                            className="p-1 text-stone-600 hover:bg-stone-200 disabled:opacity-30 rounded cursor-pointer"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === config.academics.wings.length - 1}
                            onClick={() =>
                              updateConfig((p) => ({
                                ...p,
                                academics: {
                                  ...p.academics,
                                  wings: moveItem(p.academics.wings, idx, 1),
                                },
                              }))
                            }
                            className="p-1 text-stone-600 hover:bg-stone-200 disabled:opacity-30 rounded cursor-pointer"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                title: `Delete "${wing.title}"?`,
                                message: 'Remove this academic wing card from the Academics section?',
                                onConfirm: () => {
                                  updateConfig(
                                    (p) => ({
                                      ...p,
                                      academics: {
                                        ...p.academics,
                                        wings: p.academics.wings.filter((w) => w.id !== wing.id),
                                      },
                                    }),
                                    'Academic wing removed.'
                                  );
                                },
                              })
                            }
                            className="p-1 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                            title="Delete wing"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={wing.title}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              academics: {
                                ...p.academics,
                                wings: p.academics.wings.map((w) =>
                                  w.id === wing.id ? { ...w, title: e.target.value } : w
                                ),
                              },
                            }))
                          }
                          placeholder="Wing Title"
                          className="px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                        />
                        <input
                          type="text"
                          value={wing.classesRange}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              academics: {
                                ...p.academics,
                                wings: p.academics.wings.map((w) =>
                                  w.id === wing.id ? { ...w, classesRange: e.target.value } : w
                                ),
                              },
                            }))
                          }
                          placeholder="Classes Range"
                          className="px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={wing.description}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            academics: {
                              ...p.academics,
                              wings: p.academics.wings.map((w) =>
                                w.id === wing.id ? { ...w, description: e.target.value } : w
                              ),
                            },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                      />

                      <input
                        type="text"
                        value={wing.subjectsHighlight}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            academics: {
                              ...p.academics,
                              wings: p.academics.wings.map((w) =>
                                w.id === wing.id
                                  ? { ...w, subjectsHighlight: e.target.value }
                                  : w
                              ),
                            },
                          }))
                        }
                        placeholder="Subjects Highlight"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                      />
                    </div>
                  ))}
                </div>

                {/* Scholar's Voice Magazine */}
                <div className="space-y-3 pt-4 border-t border-stone-200">
                  <h3 className="text-sm font-semibold text-stone-900">
                    Scholar&apos;s Voice Magazine
                  </h3>

                  <DrawerImagePicker
                    label="Magazine Cover Image"
                    uploadFolder="magazine"
                    asset={config.magazine.coverImage}
                    defaultAsset={DEFAULT_SITE_CONFIG.magazine.coverImage}
                    onChange={(nextImg) =>
                      updateConfig((p) => ({
                        ...p,
                        magazine: { ...p.magazine, coverImage: nextImg },
                      }))
                    }
                  />

                  <input
                    type="text"
                    value={config.magazine.title}
                    onChange={(e) =>
                      updateConfig((p) => ({
                        ...p,
                        magazine: { ...p.magazine, title: e.target.value },
                      }))
                    }
                    placeholder="Issue Title"
                    className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md"
                  />

                  <input
                    type="text"
                    value={config.magazine.issueLabel}
                    onChange={(e) =>
                      updateConfig((p) => ({
                        ...p,
                        magazine: { ...p.magazine, issueLabel: e.target.value },
                      }))
                    }
                    placeholder="Issue Label"
                    className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md"
                  />

                  <textarea
                    rows={3}
                    value={config.magazine.summary}
                    onChange={(e) =>
                      updateConfig((p) => ({
                        ...p,
                        magazine: { ...p.magazine, summary: e.target.value },
                      }))
                    }
                    placeholder="Magazine Summary"
                    className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md"
                  />

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-stone-700">
                      Full Editorial Text (Read Issue Modal)
                    </span>
                    <textarea
                      rows={5}
                      value={config.magazine.fullEditorial}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          magazine: { ...p.magazine, fullEditorial: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md"
                    />
                  </label>

                  <DrawerAttachmentEditor
                    uploadFolder="magazine"
                    attachments={config.magazine.attachments}
                    onAddFiles={(added) =>
                      updateConfig((p) => ({
                        ...p,
                        magazine: {
                          ...p.magazine,
                          attachments: [...p.magazine.attachments, ...added],
                        },
                      }))
                    }
                    onDeleteFile={(file) =>
                      updateConfig((p) => ({
                        ...p,
                        magazine: {
                          ...p.magazine,
                          attachments: p.magazine.attachments.filter((a) => a.id !== file.id),
                        },
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {tab === 'events' && (
              <div className="space-y-6">
                {/* Life at PJSSM Events */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-stone-900">
                      Life at PJSSM (Events)
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddEvent}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-md cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Event
                    </button>
                  </div>

                  {config.eventsSection.items.map((eventItem, idx) => {
                    const defaultEvent = DEFAULT_SITE_CONFIG.eventsSection.items.find(
                      (d) => d.id === eventItem.id
                    );
                    return (
                      <div
                        key={eventItem.id}
                        className="p-3.5 bg-stone-50 border border-stone-200 rounded-lg space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-stone-900 truncate">
                            {eventItem.title}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                updateConfig((p) => ({
                                  ...p,
                                  eventsSection: {
                                    ...p.eventsSection,
                                    items: moveItem(p.eventsSection.items, idx, -1),
                                  },
                                }))
                              }
                              className="p-1 text-stone-600 hover:bg-stone-200 disabled:opacity-30 rounded cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === config.eventsSection.items.length - 1}
                              onClick={() =>
                                updateConfig((p) => ({
                                  ...p,
                                  eventsSection: {
                                    ...p.eventsSection,
                                    items: moveItem(p.eventsSection.items, idx, 1),
                                  },
                                }))
                              }
                              className="p-1 text-stone-600 hover:bg-stone-200 disabled:opacity-30 rounded cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  title: `Delete "${eventItem.title}"?`,
                                  message:
                                    'This will permanently remove this event and its attached documents.',
                                  onConfirm: async () => {
                                    if (
                                      eventItem.image.source === 'supabase' &&
                                      eventItem.image.storagePath
                                    ) {
                                      await deleteFromPjssmMedia(eventItem.image.storagePath);
                                    }
                                    for (const att of eventItem.attachments) {
                                      await deleteFromPjssmMedia(att.storagePath);
                                    }
                                    updateConfig(
                                      (p) => ({
                                        ...p,
                                        eventsSection: {
                                          ...p.eventsSection,
                                          items: p.eventsSection.items.filter(
                                            (i) => i.id !== eventItem.id
                                          ),
                                        },
                                      }),
                                      'Event deleted.'
                                    );
                                  },
                                })
                              }
                              className="p-1 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <DrawerImagePicker
                          label="Event Photo"
                          uploadFolder="events"
                          asset={eventItem.image}
                          defaultAsset={defaultEvent?.image}
                          onChange={(nextImg) =>
                            updateConfig((p) => ({
                              ...p,
                              eventsSection: {
                                ...p.eventsSection,
                                items: p.eventsSection.items.map((item) =>
                                  item.id === eventItem.id ? { ...item, image: nextImg } : item
                                ),
                              },
                            }))
                          }
                        />

                        <input
                          type="text"
                          value={eventItem.title}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              eventsSection: {
                                ...p.eventsSection,
                                items: p.eventsSection.items.map((item) =>
                                  item.id === eventItem.id
                                    ? { ...item, title: e.target.value }
                                    : item
                                ),
                              },
                            }))
                          }
                          placeholder="Event Title"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                        />

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={eventItem.category}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                eventsSection: {
                                  ...p.eventsSection,
                                  items: p.eventsSection.items.map((item) =>
                                    item.id === eventItem.id
                                      ? { ...item, category: e.target.value }
                                      : item
                                  ),
                                },
                              }))
                            }
                            placeholder="Category"
                            className="px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                          />
                          <input
                            type="text"
                            value={eventItem.dateLabel}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                eventsSection: {
                                  ...p.eventsSection,
                                  items: p.eventsSection.items.map((item) =>
                                    item.id === eventItem.id
                                      ? { ...item, dateLabel: e.target.value }
                                      : item
                                  ),
                                },
                              }))
                            }
                            placeholder="Date / Term"
                            className="px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                          />
                        </div>

                        <textarea
                          rows={2}
                          value={eventItem.summary}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              eventsSection: {
                                ...p.eventsSection,
                                items: p.eventsSection.items.map((item) =>
                                  item.id === eventItem.id
                                    ? { ...item, summary: e.target.value }
                                    : item
                                ),
                              },
                            }))
                          }
                          placeholder="Card Summary"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                        />

                        <textarea
                          rows={3}
                          value={eventItem.fullStory}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              eventsSection: {
                                ...p.eventsSection,
                                items: p.eventsSection.items.map((item) =>
                                  item.id === eventItem.id
                                    ? { ...item, fullStory: e.target.value }
                                    : item
                                ),
                              },
                            }))
                          }
                          placeholder="Full Event Details Modal Story"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                        />

                        <DrawerAttachmentEditor
                          uploadFolder="events"
                          attachments={eventItem.attachments}
                          onAddFiles={(added) =>
                            updateConfig((p) => ({
                              ...p,
                              eventsSection: {
                                ...p.eventsSection,
                                items: p.eventsSection.items.map((item) =>
                                  item.id === eventItem.id
                                    ? { ...item, attachments: [...item.attachments, ...added] }
                                    : item
                                ),
                              },
                            }))
                          }
                          onDeleteFile={(file) =>
                            updateConfig((p) => ({
                              ...p,
                              eventsSection: {
                                ...p.eventsSection,
                                items: p.eventsSection.items.map((item) =>
                                  item.id === eventItem.id
                                    ? {
                                        ...item,
                                        attachments: item.attachments.filter(
                                          (a) => a.id !== file.id
                                        ),
                                      }
                                    : item
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Gallery Photos */}
                <div className="space-y-3 pt-4 border-t border-stone-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-stone-900">School Gallery</h3>
                    <button
                      type="button"
                      onClick={handleAddGalleryPhoto}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-md cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Photo
                    </button>
                  </div>

                  {config.gallerySection.items.map((photo, idx) => {
                    const defaultPhoto = DEFAULT_SITE_CONFIG.gallerySection.items.find(
                      (d) => d.id === photo.id
                    );
                    return (
                      <div
                        key={photo.id}
                        className="p-3 bg-stone-50 border border-stone-200 rounded-lg space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-stone-800 truncate">
                            {photo.title}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                updateConfig((p) => ({
                                  ...p,
                                  gallerySection: {
                                    ...p.gallerySection,
                                    items: moveItem(p.gallerySection.items, idx, -1),
                                  },
                                }))
                              }
                              className="p-1 text-stone-600 hover:bg-stone-200 disabled:opacity-30 rounded cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === config.gallerySection.items.length - 1}
                              onClick={() =>
                                updateConfig((p) => ({
                                  ...p,
                                  gallerySection: {
                                    ...p.gallerySection,
                                    items: moveItem(p.gallerySection.items, idx, 1),
                                  },
                                }))
                              }
                              className="p-1 text-stone-600 hover:bg-stone-200 disabled:opacity-30 rounded cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  title: `Delete "${photo.title}"?`,
                                  message: 'Remove this photo from the School Gallery?',
                                  onConfirm: async () => {
                                    if (
                                      photo.image.source === 'supabase' &&
                                      photo.image.storagePath
                                    ) {
                                      await deleteFromPjssmMedia(photo.image.storagePath);
                                    }
                                    updateConfig(
                                      (p) => ({
                                        ...p,
                                        gallerySection: {
                                          ...p.gallerySection,
                                          items: p.gallerySection.items.filter(
                                            (g) => g.id !== photo.id
                                          ),
                                        },
                                      }),
                                      'Gallery photo removed.'
                                    );
                                  },
                                })
                              }
                              className="p-1 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <DrawerImagePicker
                          label="Gallery Image"
                          uploadFolder="gallery"
                          asset={photo.image}
                          defaultAsset={defaultPhoto?.image}
                          onChange={(nextImg) =>
                            updateConfig((p) => ({
                              ...p,
                              gallerySection: {
                                ...p.gallerySection,
                                items: p.gallerySection.items.map((g) =>
                                  g.id === photo.id ? { ...g, image: nextImg } : g
                                ),
                              },
                            }))
                          }
                        />

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={photo.title}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                gallerySection: {
                                  ...p.gallerySection,
                                  items: p.gallerySection.items.map((g) =>
                                    g.id === photo.id ? { ...g, title: e.target.value } : g
                                  ),
                                },
                              }))
                            }
                            placeholder="Photo Title"
                            className="px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                          />
                          <input
                            type="text"
                            value={photo.dateLabel}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                gallerySection: {
                                  ...p.gallerySection,
                                  items: p.gallerySection.items.map((g) =>
                                    g.id === photo.id ? { ...g, dateLabel: e.target.value } : g
                                  ),
                                },
                              }))
                            }
                            placeholder="Location / Date"
                            className="px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'notices' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-stone-900">
                    Notices, Circulars & Downloads
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddNotice}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Notice
                  </button>
                </div>

                {config.noticesSection.items.map((notice, idx) => (
                  <div
                    key={notice.id}
                    className="p-3.5 bg-stone-50 border border-stone-200 rounded-lg space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-stone-900 truncate">
                        {notice.title}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            updateConfig((p) => ({
                              ...p,
                              noticesSection: {
                                ...p.noticesSection,
                                items: moveItem(p.noticesSection.items, idx, -1),
                              },
                            }))
                          }
                          className="p-1 text-stone-600 hover:bg-stone-200 disabled:opacity-30 rounded cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === config.noticesSection.items.length - 1}
                          onClick={() =>
                            updateConfig((p) => ({
                              ...p,
                              noticesSection: {
                                ...p.noticesSection,
                                items: moveItem(p.noticesSection.items, idx, 1),
                              },
                            }))
                          }
                          className="p-1 text-stone-600 hover:bg-stone-200 disabled:opacity-30 rounded cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              title: `Delete "${notice.title}"?`,
                              message:
                                'This will delete this notice and all its attached PDFs/files.',
                              onConfirm: async () => {
                                for (const att of notice.attachments) {
                                  await deleteFromPjssmMedia(att.storagePath);
                                }
                                updateConfig(
                                  (p) => ({
                                    ...p,
                                    noticesSection: {
                                      ...p.noticesSection,
                                      items: p.noticesSection.items.filter(
                                        (n) => n.id !== notice.id
                                      ),
                                    },
                                  }),
                                  'Notice deleted.'
                                );
                              },
                            })
                          }
                          className="p-1 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={notice.title}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          noticesSection: {
                            ...p.noticesSection,
                            items: p.noticesSection.items.map((n) =>
                              n.id === notice.id ? { ...n, title: e.target.value } : n
                            ),
                          },
                        }))
                      }
                      placeholder="Notice Title"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                    />

                    <div className="grid grid-cols-3 gap-2 items-center">
                      <select
                        value={notice.category}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            noticesSection: {
                              ...p.noticesSection,
                              items: p.noticesSection.items.map((n) =>
                                n.id === notice.id
                                  ? { ...n, category: e.target.value as NoticeCategory }
                                  : n
                              ),
                            },
                          }))
                        }
                        className="px-2 py-1.5 text-xs bg-white border border-stone-300 rounded"
                      >
                        <option value="Circulars">Circulars</option>
                        <option value="Exams">Exams</option>
                        <option value="Admissions">Admissions</option>
                        <option value="Holidays">Holidays</option>
                      </select>

                      <input
                        type="text"
                        value={notice.date}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            noticesSection: {
                              ...p.noticesSection,
                              items: p.noticesSection.items.map((n) =>
                                n.id === notice.id ? { ...n, date: e.target.value } : n
                              ),
                            },
                          }))
                        }
                        placeholder="Date"
                        className="px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                      />

                      <label className="flex items-center gap-1.5 text-xs text-stone-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(notice.pinned)}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              noticesSection: {
                                ...p.noticesSection,
                                items: p.noticesSection.items.map((n) =>
                                  n.id === notice.id ? { ...n, pinned: e.target.checked } : n
                                ),
                              },
                            }))
                          }
                          className="accent-amber-600 cursor-pointer"
                        />
                        Pin Notice
                      </label>
                    </div>

                    <textarea
                      rows={3}
                      value={notice.description}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          noticesSection: {
                            ...p.noticesSection,
                            items: p.noticesSection.items.map((n) =>
                              n.id === notice.id ? { ...n, description: e.target.value } : n
                            ),
                          },
                        }))
                      }
                      placeholder="Notice Description"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded"
                    />

                    <DrawerAttachmentEditor
                      uploadFolder="notices"
                      attachments={notice.attachments}
                      onAddFiles={(added) =>
                        updateConfig((p) => ({
                          ...p,
                          noticesSection: {
                            ...p.noticesSection,
                            items: p.noticesSection.items.map((n) =>
                              n.id === notice.id
                                ? { ...n, attachments: [...n.attachments, ...added] }
                                : n
                            ),
                          },
                        }))
                      }
                      onDeleteFile={(file) =>
                        updateConfig((p) => ({
                          ...p,
                          noticesSection: {
                            ...p.noticesSection,
                            items: p.noticesSection.items.map((n) =>
                              n.id === notice.id
                                ? {
                                    ...n,
                                    attachments: n.attachments.filter((a) => a.id !== file.id),
                                  }
                                : n
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      <ConfirmModal
        open={Boolean(confirmDelete)}
        title={confirmDelete?.title ?? 'Confirm Delete'}
        message={confirmDelete?.message ?? ''}
        confirmLabel="Delete"
        onConfirm={() => confirmDelete?.onConfirm()}
        onCancel={() => setConfirmDelete(null)}
      />
    </>
  );
}
