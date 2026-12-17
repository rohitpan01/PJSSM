import { useState } from 'react';
import { ArrowUpRight, Paperclip } from 'lucide-react';
import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import { useSite } from '../context/SiteContext';
import { useMediaUrl } from '../hooks/useMediaUrl';
import { AttachmentFile, EventProgram, GalleryPhoto } from '../types/site';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';
import { FileAttachments } from './FileAttachments';
import { AccessibleModal } from './Modals';

interface EventsAndGallerySectionProps {
  onPreviewFile: (file: AttachmentFile) => void;
}

export function EventsAndGallerySection({ onPreviewFile }: EventsAndGallerySectionProps) {
  const { config, updateConfig } = useSite();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedGalleryId, setSelectedGalleryId] = useState<string | null>(null);

  const selectedEvent: EventProgram | undefined = config.eventsSection.items.find(
    (e) => e.id === selectedEventId
  );
  const selectedGallery: GalleryPhoto | undefined = config.gallerySection.items.find(
    (g) => g.id === selectedGalleryId
  );

  return (
    <>
      {config.visibility.events && (
        <section
          id="life-at-pjssm"
          className="py-16 lg:py-20 border-b border-stone-200/80"
          style={{ backgroundColor: 'var(--pjssm-cream)' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl space-y-2.5 mb-10">
              <EditableText
                value={config.eventsSection.sectionKicker}
                label="Events Section Kicker"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    eventsSection: { ...prev.eventsSection, sectionKicker: val },
                  }))
                }
                as="p"
                className="text-xs uppercase tracking-widest text-amber-800 font-semibold"
              />
              <EditableText
                value={config.eventsSection.heading}
                label="Events Section Heading"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    eventsSection: { ...prev.eventsSection, heading: val },
                  }))
                }
                as="h2"
                className="text-3xl sm:text-4xl font-editorial font-semibold text-stone-950 text-balance"
              />
              <EditableText
                value={config.eventsSection.subtitle}
                label="Events Section Subtitle"
                multiline
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    eventsSection: { ...prev.eventsSection, subtitle: val },
                  }))
                }
                as="p"
                className="text-base text-stone-600 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {config.eventsSection.items.map((eventItem, idx) => {
                const defaultEvent = DEFAULT_SITE_CONFIG.eventsSection.items.find(
                  (d) => d.id === eventItem.id
                );
                return (
                  <article
                    key={eventItem.id}
                    className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full bg-stone-100 border-b border-stone-200">
                        <EditableImage
                          asset={eventItem.image}
                          defaultAsset={defaultEvent?.image}
                          uploadFolder="events"
                          onUpdate={(nextImg) =>
                            updateConfig((prev) => ({
                              ...prev,
                              eventsSection: {
                                ...prev.eventsSection,
                                items: prev.eventsSection.items.map((item, i) =>
                                  i === idx ? { ...item, image: nextImg } : item
                                ),
                              },
                            }))
                          }
                          className="w-full h-full"
                          containerClassName="w-full h-full"
                        />
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
                          <EditableText
                            value={eventItem.category}
                            label="Event Category"
                            onSave={(val) =>
                              updateConfig((prev) => ({
                                ...prev,
                                eventsSection: {
                                  ...prev.eventsSection,
                                  items: prev.eventsSection.items.map((item, i) =>
                                    i === idx ? { ...item, category: val } : item
                                  ),
                                },
                              }))
                            }
                            className="font-medium text-amber-800"
                          />
                          <span aria-hidden="true">·</span>
                          <EditableText
                            value={eventItem.dateLabel}
                            label="Event Date / Term"
                            onSave={(val) =>
                              updateConfig((prev) => ({
                                ...prev,
                                eventsSection: {
                                  ...prev.eventsSection,
                                  items: prev.eventsSection.items.map((item, i) =>
                                    i === idx ? { ...item, dateLabel: val } : item
                                  ),
                                },
                              }))
                            }
                          />
                        </div>

                        <EditableText
                          value={eventItem.title}
                          label="Event Title"
                          onSave={(val) =>
                            updateConfig((prev) => ({
                              ...prev,
                              eventsSection: {
                                ...prev.eventsSection,
                                items: prev.eventsSection.items.map((item, i) =>
                                  i === idx ? { ...item, title: val } : item
                                ),
                              },
                            }))
                          }
                          as="h3"
                          className="text-xl font-editorial font-semibold text-stone-950 leading-snug"
                        />

                        <EditableText
                          value={eventItem.summary}
                          label="Event Summary"
                          multiline
                          onSave={(val) =>
                            updateConfig((prev) => ({
                              ...prev,
                              eventsSection: {
                                ...prev.eventsSection,
                                items: prev.eventsSection.items.map((item, i) =>
                                  i === idx ? { ...item, summary: val } : item
                                ),
                              },
                            }))
                          }
                          as="p"
                          className="text-sm text-stone-600 leading-relaxed"
                        />
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-stone-100 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedEventId(eventItem.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900 hover:text-amber-800 transition-colors cursor-pointer"
                        >
                          Read Program Details
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>

                        {eventItem.attachments.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-xs text-stone-500 font-mono-tabular">
                            <Paperclip className="w-3 h-3" />
                            {eventItem.attachments.length}{' '}
                            {eventItem.attachments.length === 1 ? 'file' : 'files'}
                          </span>
                        )}
                      </div>

                      <FileAttachments
                        compact
                        attachments={eventItem.attachments}
                        onPreview={onPreviewFile}
                        allowInlineUpload
                        uploadFolder="events"
                        onAddFiles={(added) =>
                          updateConfig((prev) => ({
                            ...prev,
                            eventsSection: {
                              ...prev.eventsSection,
                              items: prev.eventsSection.items.map((item, i) =>
                                i === idx
                                  ? { ...item, attachments: [...item.attachments, ...added] }
                                  : item
                              ),
                            },
                          }))
                        }
                        onDeleteFile={(file) =>
                          updateConfig((prev) => ({
                            ...prev,
                            eventsSection: {
                              ...prev.eventsSection,
                              items: prev.eventsSection.items.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      attachments: item.attachments.filter((a) => a.id !== file.id),
                                    }
                                  : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Photo Gallery Section */}
      {config.visibility.gallery && (
        <section id="gallery" className="py-16 lg:py-20 bg-white border-b border-stone-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl space-y-2.5 mb-10">
              <EditableText
                value={config.gallerySection.sectionKicker}
                label="Gallery Section Kicker"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    gallerySection: { ...prev.gallerySection, sectionKicker: val },
                  }))
                }
                as="p"
                className="text-xs uppercase tracking-widest text-amber-800 font-semibold"
              />
              <EditableText
                value={config.gallerySection.heading}
                label="Gallery Section Heading"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    gallerySection: { ...prev.gallerySection, heading: val },
                  }))
                }
                as="h2"
                className="text-3xl sm:text-4xl font-editorial font-semibold text-stone-950 text-balance"
              />
              <EditableText
                value={config.gallerySection.subtitle}
                label="Gallery Section Subtitle"
                multiline
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    gallerySection: { ...prev.gallerySection, subtitle: val },
                  }))
                }
                as="p"
                className="text-base text-stone-600 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {config.gallerySection.items.map((photo, idx) => {
                const defaultPhoto = DEFAULT_SITE_CONFIG.gallerySection.items.find(
                  (d) => d.id === photo.id
                );
                return (
                  <div
                    key={photo.id}
                    className="group bg-[#FFFBF2] border border-stone-200 rounded-xl overflow-hidden flex flex-col"
                  >
                    <div
                      onClick={() => setSelectedGalleryId(photo.id)}
                      className="aspect-[4/3] w-full bg-stone-100 cursor-pointer"
                    >
                      <EditableImage
                        asset={photo.image}
                        defaultAsset={defaultPhoto?.image}
                        uploadFolder="gallery"
                        onUpdate={(nextImg) =>
                          updateConfig((prev) => ({
                            ...prev,
                            gallerySection: {
                              ...prev.gallerySection,
                              items: prev.gallerySection.items.map((g, i) =>
                                i === idx ? { ...g, image: nextImg } : g
                              ),
                            },
                          }))
                        }
                        className="w-full h-full"
                        containerClassName="w-full h-full"
                      />
                    </div>
                    <div className="p-4 border-t border-stone-200/80 space-y-1">
                      <EditableText
                        value={photo.title}
                        label="Gallery Photo Title"
                        onSave={(val) =>
                          updateConfig((prev) => ({
                            ...prev,
                            gallerySection: {
                              ...prev.gallerySection,
                              items: prev.gallerySection.items.map((g, i) =>
                                i === idx ? { ...g, title: val } : g
                              ),
                            },
                          }))
                        }
                        as="h3"
                        className="text-base font-editorial font-semibold text-stone-900"
                      />
                      <EditableText
                        value={photo.dateLabel}
                        label="Gallery Photo Context"
                        onSave={(val) =>
                          updateConfig((prev) => ({
                            ...prev,
                            gallerySection: {
                              ...prev.gallerySection,
                              items: prev.gallerySection.items.map((g, i) =>
                                i === idx ? { ...g, dateLabel: val } : g
                              ),
                            },
                          }))
                        }
                        as="p"
                        className="text-xs text-stone-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Event Detail Modal */}
      <EventDetailModal
        eventItem={selectedEvent ?? null}
        onClose={() => setSelectedEventId(null)}
        onPreviewFile={onPreviewFile}
      />

      {/* Gallery Lightbox Modal */}
      <GalleryLightboxModal
        photo={selectedGallery ?? null}
        onClose={() => setSelectedGalleryId(null)}
      />
    </>
  );
}

function EventDetailModal({
  eventItem,
  onClose,
  onPreviewFile,
}: {
  eventItem: EventProgram | null;
  onClose: () => void;
  onPreviewFile: (file: AttachmentFile) => void;
}) {
  const imageUrl = useMediaUrl(eventItem?.image);

  if (!eventItem) return null;

  const paragraphs = eventItem.fullStory
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <AccessibleModal
      open={Boolean(eventItem)}
      onClose={onClose}
      title={eventItem.title}
      subtitle={`${eventItem.category} · ${eventItem.dateLabel}`}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-6">
        {imageUrl && (
          <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-100 max-h-[380px]">
            <img
              src={imageUrl}
              alt={eventItem.image.alt}
              referrerPolicy="no-referrer"
              className={`w-full max-h-[380px] ${
                eventItem.image.fit === 'contain' ? 'object-contain' : 'object-cover'
              }`}
            />
          </div>
        )}

        <div className="max-w-prose space-y-4 text-base text-stone-800 leading-relaxed">
          {paragraphs.map((p, idx) => (
            <p key={idx} className="select-text">
              {p}
            </p>
          ))}
        </div>

        {eventItem.attachments.length > 0 && (
          <div className="pt-4 border-t border-stone-200">
            <h4 className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-2">
              Program Documents & Brochures
            </h4>
            <FileAttachments
              attachments={eventItem.attachments}
              onPreview={(file) => {
                onClose();
                onPreviewFile(file);
              }}
            />
          </div>
        )}
      </div>
    </AccessibleModal>
  );
}

function GalleryLightboxModal({
  photo,
  onClose,
}: {
  photo: GalleryPhoto | null;
  onClose: () => void;
}) {
  const url = useMediaUrl(photo?.image);

  if (!photo) return null;

  return (
    <AccessibleModal
      open={Boolean(photo)}
      onClose={onClose}
      title={photo.title}
      subtitle={photo.dateLabel}
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-3">
        {url && (
          <div className="rounded-lg overflow-hidden border border-stone-200 bg-stone-100 flex items-center justify-center">
            <img
              src={url}
              alt={photo.image.alt}
              referrerPolicy="no-referrer"
              className="max-h-[70vh] w-auto object-contain"
            />
          </div>
        )}
        {photo.image.caption && (
          <p className="text-sm font-editorial italic text-stone-600 select-text">
            {photo.image.caption}
          </p>
        )}
      </div>
    </AccessibleModal>
  );
}
