import { ArrowRight, Share2 } from 'lucide-react';
import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import { useSite } from '../context/SiteContext';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';

export function HeroSection() {
  const { config, updateConfig, addToast } = useSite();

  const handleShare = async () => {
    const shareTitle = config.identity.schoolName;
    const shareText = `${config.identity.schoolName} — ${config.hero.headline}. ${config.identity.address} (${config.identity.udiseBadge}).`;
    const shareUrl = window.location.href;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        addToast('Shared PJSSM page link.', 'success');
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareTitle}\n${shareText}\n${shareUrl}`);
      addToast('School link & details copied to clipboard.', 'success');
    } catch {
      addToast('Unable to copy link automatically. Copy URL from browser address bar.', 'info');
    }
  };

  return (
    <section
      id="home"
      className="border-b border-stone-200/80"
      style={{ backgroundColor: 'var(--pjssm-cream)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="text-xs font-medium tracking-widest uppercase text-stone-600">
                <EditableText
                  value={config.identity.udiseBadge}
                  label="Official UDISE & Heritage Line"
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      identity: { ...prev.identity, udiseBadge: val },
                    }))
                  }
                />
              </div>

              <EditableText
                value={config.identity.schoolName}
                label="Full Official School Name"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, schoolName: val },
                  }))
                }
                as="p"
                className="text-sm sm:text-base font-semibold tracking-wide text-amber-800"
              />

              <EditableText
                value={config.hero.headline}
                label="Hero Headline"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, headline: val },
                  }))
                }
                as="h1"
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-editorial font-semibold tracking-tight text-stone-950 leading-[1.1] text-balance"
              />

              <EditableText
                value={config.hero.intro}
                label="Hero Introduction"
                multiline
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, intro: val },
                  }))
                }
                as="p"
                className="text-base sm:text-lg text-stone-700 leading-relaxed max-w-2xl"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white rounded-lg shadow-sm transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: 'var(--pjssm-accent)' }}
              >
                <Share2 className="w-4 h-4" />
                Share PJSSM
              </button>

              <a
                href="#notices"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-stone-900 hover:text-amber-800 transition-colors whitespace-nowrap"
              >
                Admissions & Circulars
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Featured School Life Photo Card */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex-1 flex flex-col bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm">
              <div className="relative flex-1 min-h-[260px] lg:min-h-[340px]">
                <EditableImage
                  asset={config.hero.featuredImage}
                  defaultAsset={DEFAULT_SITE_CONFIG.hero.featuredImage}
                  uploadFolder="hero"
                  onUpdate={(nextImg) =>
                    updateConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, featuredImage: nextImg },
                    }))
                  }
                  className="w-full h-full"
                  containerClassName="w-full h-full"
                />
              </div>
              <div className="p-5 border-t border-stone-200 bg-white space-y-1">
                <EditableText
                  value={config.hero.featuredCardTitle}
                  label="School Life Card Title"
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, featuredCardTitle: val },
                    }))
                  }
                  as="h2"
                  className="text-lg font-editorial font-semibold text-stone-900"
                />
                <EditableText
                  value={config.hero.featuredCardSubtitle}
                  label="School Life Card Subtitle"
                  multiline
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, featuredCardSubtitle: val },
                    }))
                  }
                  as="p"
                  className="text-sm text-stone-600 leading-relaxed"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Institutional Summary Strip */}
        <dl className="mt-10 pt-8 border-t border-stone-200/90 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <dt className="text-xs uppercase tracking-widest text-stone-500">Established</dt>
            <dd className="mt-1 text-lg font-editorial font-semibold text-stone-950 font-mono-tabular">
              <EditableText
                value={config.identity.establishedYear}
                label="Established Year"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, establishedYear: val },
                  }))
                }
              />
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-stone-500">Academic Scope</dt>
            <dd className="mt-1 text-lg font-editorial font-semibold text-stone-950">
              <EditableText
                value={config.identity.classesLabel}
                label="Classes Range"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, classesLabel: val },
                  }))
                }
              />
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-stone-500">UDISE Code</dt>
            <dd className="mt-1 text-lg font-editorial font-semibold text-stone-950 font-mono-tabular">
              <EditableText
                value={config.identity.udiseCode}
                label="UDISE Code"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, udiseCode: val },
                  }))
                }
              />
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-stone-500">Campus Location</dt>
            <dd className="mt-1 text-base font-editorial font-semibold text-stone-950">
              <EditableText
                value={config.identity.address}
                label="Campus Address"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, address: val },
                  }))
                }
              />
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
