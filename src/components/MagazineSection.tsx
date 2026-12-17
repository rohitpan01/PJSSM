import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import { useSite } from '../context/SiteContext';
import { AttachmentFile } from '../types/site';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';
import { FileAttachments } from './FileAttachments';
import { AccessibleModal } from './Modals';

interface MagazineSectionProps {
  onPreviewFile: (file: AttachmentFile) => void;
}

export function MagazineSection({ onPreviewFile }: MagazineSectionProps) {
  const { config, updateConfig } = useSite();
  const [readOpen, setReadOpen] = useState(false);

  if (!config.visibility.magazine) return null;

  const { magazine } = config;
  const paragraphs = magazine.fullEditorial
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section id="magazine" className="py-16 lg:py-20 bg-white border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Magazine Cover */}
          <div className="lg:col-span-4 flex flex-col">
            <div className="flex-1 min-h-[320px] max-w-sm mx-auto lg:max-w-none w-full rounded-xl overflow-hidden border border-stone-200 bg-stone-100 shadow-sm">
              <EditableImage
                asset={magazine.coverImage}
                defaultAsset={DEFAULT_SITE_CONFIG.magazine.coverImage}
                uploadFolder="magazine"
                showCaption
                onUpdate={(nextImg) =>
                  updateConfig((prev) => ({
                    ...prev,
                    magazine: { ...prev.magazine, coverImage: nextImg },
                  }))
                }
                className="w-full h-full"
                containerClassName="w-full h-full flex flex-col"
                captionClassName="px-4 py-2.5 text-xs font-editorial italic text-stone-600 bg-stone-50 border-t border-stone-200"
              />
            </div>
          </div>

          {/* Magazine Editorial Summary */}
          <div className="lg:col-span-8 flex flex-col justify-center space-y-5">
            <div className="space-y-2.5">
              <EditableText
                value={magazine.kicker}
                label="Magazine Kicker"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    magazine: { ...prev.magazine, kicker: val },
                  }))
                }
                as="p"
                className="text-xs uppercase tracking-widest text-amber-800 font-semibold"
              />

              <EditableText
                value={magazine.title}
                label="Magazine Issue Title"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    magazine: { ...prev.magazine, title: val },
                  }))
                }
                as="h2"
                className="text-3xl sm:text-4xl font-editorial font-semibold text-stone-950 text-balance"
              />

              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                <EditableText
                  value={magazine.issueLabel}
                  label="Issue Label"
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      magazine: { ...prev.magazine, issueLabel: val },
                    }))
                  }
                />
                <span aria-hidden="true">·</span>
                <EditableText
                  value={magazine.editorNote}
                  label="Editorial Credit"
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      magazine: { ...prev.magazine, editorNote: val },
                    }))
                  }
                />
              </div>
            </div>

            <EditableText
              value={magazine.summary}
              label="Magazine Summary"
              multiline
              onSave={(val) =>
                updateConfig((prev) => ({
                  ...prev,
                  magazine: { ...prev.magazine, summary: val },
                }))
              }
              as="p"
              className="text-base text-stone-700 leading-relaxed max-w-2xl"
            />

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setReadOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: 'var(--pjssm-primary)' }}
              >
                <BookOpen className="w-4 h-4" />
                Read Issue
              </button>
            </div>

            <div className="pt-2">
              <FileAttachments
                attachments={magazine.attachments}
                onPreview={onPreviewFile}
                allowInlineUpload
                uploadFolder="magazine"
                onAddFiles={(added) =>
                  updateConfig((prev) => ({
                    ...prev,
                    magazine: {
                      ...prev.magazine,
                      attachments: [...prev.magazine.attachments, ...added],
                    },
                  }))
                }
                onDeleteFile={(file) =>
                  updateConfig((prev) => ({
                    ...prev,
                    magazine: {
                      ...prev.magazine,
                      attachments: prev.magazine.attachments.filter((a) => a.id !== file.id),
                    },
                  }))
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Read Issue Modal */}
      <AccessibleModal
        open={readOpen}
        onClose={() => setReadOpen(false)}
        title={magazine.title}
        subtitle={`${magazine.issueLabel} · ${magazine.editorNote}`}
        maxWidthClass="max-w-3xl"
      >
        <article className="space-y-6">
          <div className="pb-4 border-b border-stone-200">
            <p className="text-xs uppercase tracking-widest text-amber-800 font-semibold">
              {magazine.kicker}
            </p>
            <h3 className="text-2xl sm:text-3xl font-editorial font-semibold text-stone-950 mt-1 select-text">
              {magazine.title}
            </h3>
          </div>

          <div className="max-w-prose space-y-4 text-base text-stone-800 leading-relaxed">
            {paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={`select-text ${
                  idx === 0
                    ? 'first-letter:text-5xl first-letter:font-editorial first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-amber-800'
                    : ''
                }`}
              >
                {para}
              </p>
            ))}
          </div>

          {magazine.attachments.length > 0 && (
            <div className="pt-4 border-t border-stone-200">
              <h4 className="text-xs uppercase tracking-widest text-stone-500 font-semibold mb-2">
                Attached Magazine Editions & Supplements
              </h4>
              <FileAttachments
                attachments={magazine.attachments}
                onPreview={(file) => {
                  setReadOpen(false);
                  onPreviewFile(file);
                }}
              />
            </div>
          )}
        </article>
      </AccessibleModal>
    </section>
  );
}
