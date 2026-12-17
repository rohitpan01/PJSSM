import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { AttachmentFile, NoticeCategory } from '../types/site';
import { EditableText } from './EditableText';
import { FileAttachments } from './FileAttachments';

interface NoticesSectionProps {
  onPreviewFile: (file: AttachmentFile) => void;
}

const CATEGORIES: Array<'All' | NoticeCategory> = [
  'All',
  'Circulars',
  'Exams',
  'Admissions',
  'Holidays',
];

export function NoticesSection({ onPreviewFile }: NoticesSectionProps) {
  const { config, updateConfig } = useSite();
  const [selectedCategory, setSelectedCategory] = useState<'All' | NoticeCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return config.noticesSection.items
      .filter((item) => {
        const matchesCategory =
          selectedCategory === 'All' || item.category === selectedCategory;
        if (!matchesCategory) return false;
        if (!query) return true;
        return (
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.attachments.some((a) => a.name.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [config.noticesSection.items, selectedCategory, searchQuery]);

  if (!config.visibility.notices) return null;

  return (
    <section
      id="notices"
      className="py-16 lg:py-20 border-b border-stone-200/80"
      style={{ backgroundColor: 'var(--pjssm-cream)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl space-y-2.5">
            <EditableText
              value={config.noticesSection.sectionKicker}
              label="Notices Section Kicker"
              onSave={(val) =>
                updateConfig((prev) => ({
                  ...prev,
                  noticesSection: { ...prev.noticesSection, sectionKicker: val },
                }))
              }
              as="p"
              className="text-xs uppercase tracking-widest text-amber-800 font-semibold"
            />
            <EditableText
              value={config.noticesSection.heading}
              label="Notices Section Heading"
              onSave={(val) =>
                updateConfig((prev) => ({
                  ...prev,
                  noticesSection: { ...prev.noticesSection, heading: val },
                }))
              }
              as="h2"
              className="text-3xl sm:text-4xl font-editorial font-semibold text-stone-950 text-balance"
            />
            <EditableText
              value={config.noticesSection.subtitle}
              label="Notices Section Subtitle"
              multiline
              onSave={(val) =>
                updateConfig((prev) => ({
                  ...prev,
                  noticesSection: { ...prev.noticesSection, subtitle: val },
                }))
              }
              as="p"
              className="text-base text-stone-600 leading-relaxed"
            />
          </div>

          {/* Search Input */}
          <div className="w-full lg:w-80">
            <label htmlFor="notice-search" className="sr-only">
              Search notices and documents
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="notice-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search circulars, exams, PDFs..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter notices by category"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-stone-200/70 rounded-lg mb-8"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-stone-950 shadow-sm'
                    : 'text-stone-700 hover:text-stone-950'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Notices List */}
        {filteredNotices.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-10 text-center">
            <p className="text-sm font-medium text-stone-700">
              No notices matched your current filter or search.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNotices.map((notice) => (
              <article
                key={notice.id}
                className="bg-white border border-stone-200 rounded-xl p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                  <span className="font-semibold text-amber-800">{notice.category}</span>
                  <span aria-hidden="true">·</span>
                  <EditableText
                    value={notice.date}
                    label="Notice Date"
                    onSave={(val) =>
                      updateConfig((prev) => ({
                        ...prev,
                        noticesSection: {
                          ...prev.noticesSection,
                          items: prev.noticesSection.items.map((n) =>
                            n.id === notice.id ? { ...n, date: val } : n
                          ),
                        },
                      }))
                    }
                    className="font-mono-tabular"
                  />
                  {notice.pinned && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-stone-800">Pinned Notice</span>
                    </>
                  )}
                </div>

                <EditableText
                  value={notice.title}
                  label="Notice Title"
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      noticesSection: {
                        ...prev.noticesSection,
                        items: prev.noticesSection.items.map((n) =>
                          n.id === notice.id ? { ...n, title: val } : n
                        ),
                      },
                    }))
                  }
                  as="h3"
                  className="text-xl font-editorial font-semibold text-stone-950"
                />

                <EditableText
                  value={notice.description}
                  label="Notice Description"
                  multiline
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      noticesSection: {
                        ...prev.noticesSection,
                        items: prev.noticesSection.items.map((n) =>
                          n.id === notice.id ? { ...n, description: val } : n
                        ),
                      },
                    }))
                  }
                  as="p"
                  className="text-sm sm:text-base text-stone-700 leading-relaxed max-w-4xl"
                />

                <FileAttachments
                  attachments={notice.attachments}
                  onPreview={onPreviewFile}
                  allowInlineUpload
                  uploadFolder="notices"
                  onAddFiles={(added) =>
                    updateConfig((prev) => ({
                      ...prev,
                      noticesSection: {
                        ...prev.noticesSection,
                        items: prev.noticesSection.items.map((n) =>
                          n.id === notice.id
                            ? { ...n, attachments: [...n.attachments, ...added] }
                            : n
                        ),
                      },
                    }))
                  }
                  onDeleteFile={(file) =>
                    updateConfig((prev) => ({
                      ...prev,
                      noticesSection: {
                        ...prev.noticesSection,
                        items: prev.noticesSection.items.map((n) =>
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
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
