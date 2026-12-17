import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import { useSite } from '../context/SiteContext';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';

export function AboutAndAcademicsSection() {
  const { config, updateConfig } = useSite();

  return (
    <>
      {config.visibility.about && (
        <section id="about" className="py-16 lg:py-20 bg-white border-b border-stone-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Campus Photo */}
              <div className="lg:col-span-6 flex flex-col">
                <div className="flex-1 min-h-[280px] rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
                  <EditableImage
                    asset={config.about.campusImage}
                    defaultAsset={DEFAULT_SITE_CONFIG.about.campusImage}
                    uploadFolder="about"
                    showCaption
                    onUpdate={(nextImg) =>
                      updateConfig((prev) => ({
                        ...prev,
                        about: { ...prev.about, campusImage: nextImg },
                      }))
                    }
                    className="w-full h-full"
                    containerClassName="w-full h-full flex flex-col"
                    captionClassName="px-4 py-2.5 text-xs font-editorial italic text-stone-600 bg-stone-50 border-t border-stone-200"
                  />
                </div>
              </div>

              {/* Mission Narrative */}
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <div className="space-y-3">
                  <EditableText
                    value={config.about.sectionKicker}
                    label="About Section Kicker"
                    onSave={(val) =>
                      updateConfig((prev) => ({
                        ...prev,
                        about: { ...prev.about, sectionKicker: val },
                      }))
                    }
                    as="p"
                    className="text-xs uppercase tracking-widest text-amber-800 font-semibold"
                  />
                  <EditableText
                    value={config.about.heading}
                    label="About Heading"
                    onSave={(val) =>
                      updateConfig((prev) => ({
                        ...prev,
                        about: { ...prev.about, heading: val },
                      }))
                    }
                    as="h2"
                    className="text-3xl sm:text-4xl font-editorial font-semibold text-stone-950 leading-tight text-balance"
                  />
                </div>

                <div className="space-y-4 text-base text-stone-700 leading-relaxed max-w-2xl">
                  <EditableText
                    value={config.about.missionParagraphOne}
                    label="Mission Paragraph 1"
                    multiline
                    onSave={(val) =>
                      updateConfig((prev) => ({
                        ...prev,
                        about: { ...prev.about, missionParagraphOne: val },
                      }))
                    }
                    as="p"
                  />
                  <EditableText
                    value={config.about.missionParagraphTwo}
                    label="Mission Paragraph 2"
                    multiline
                    onSave={(val) =>
                      updateConfig((prev) => ({
                        ...prev,
                        about: { ...prev.about, missionParagraphTwo: val },
                      }))
                    }
                    as="p"
                  />
                </div>

                <div className="py-5 border-y border-stone-200 space-y-2">
                  <EditableText
                    value={config.about.pullQuote}
                    label="Editorial Pull Quote"
                    multiline
                    onSave={(val) =>
                      updateConfig((prev) => ({
                        ...prev,
                        about: { ...prev.about, pullQuote: val },
                      }))
                    }
                    as="blockquote"
                    className="text-xl sm:text-2xl font-editorial italic text-stone-900 leading-snug"
                  />
                  <EditableText
                    value={config.identity.principalMessageAttribution}
                    label="Quote Attribution"
                    onSave={(val) =>
                      updateConfig((prev) => ({
                        ...prev,
                        identity: { ...prev.identity, principalMessageAttribution: val },
                      }))
                    }
                    as="p"
                    className="text-xs text-stone-500 uppercase tracking-widest"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {config.visibility.academics && (
        <section
          id="academics"
          className="py-16 lg:py-20 border-b border-stone-200/80"
          style={{ backgroundColor: 'var(--pjssm-cream)' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl space-y-2.5 mb-10">
              <EditableText
                value={config.academics.sectionKicker}
                label="Academics Section Kicker"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    academics: { ...prev.academics, sectionKicker: val },
                  }))
                }
                as="p"
                className="text-xs uppercase tracking-widest text-amber-800 font-semibold"
              />
              <EditableText
                value={config.academics.heading}
                label="Academics Heading"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    academics: { ...prev.academics, heading: val },
                  }))
                }
                as="h2"
                className="text-3xl sm:text-4xl font-editorial font-semibold text-stone-950 text-balance"
              />
              <EditableText
                value={config.academics.subtitle}
                label="Academics Subtitle"
                multiline
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    academics: { ...prev.academics, subtitle: val },
                  }))
                }
                as="p"
                className="text-base text-stone-600 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {config.academics.wings.map((wing, idx) => (
                <article
                  key={wing.id}
                  className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between gap-2 text-xs text-stone-500">
                      <EditableText
                        value={wing.indexLabel}
                        label="Wing Index"
                        onSave={(val) =>
                          updateConfig((prev) => ({
                            ...prev,
                            academics: {
                              ...prev.academics,
                              wings: prev.academics.wings.map((w, i) =>
                                i === idx ? { ...w, indexLabel: val } : w
                              ),
                            },
                          }))
                        }
                        className="font-mono-tabular font-semibold text-amber-800"
                      />
                      <EditableText
                        value={wing.classesRange}
                        label="Classes Range"
                        onSave={(val) =>
                          updateConfig((prev) => ({
                            ...prev,
                            academics: {
                              ...prev.academics,
                              wings: prev.academics.wings.map((w, i) =>
                                i === idx ? { ...w, classesRange: val } : w
                              ),
                            },
                          }))
                        }
                        className="uppercase tracking-widest font-medium text-stone-600"
                      />
                    </div>

                    <EditableText
                      value={wing.title}
                      label="Wing Title"
                      onSave={(val) =>
                        updateConfig((prev) => ({
                          ...prev,
                          academics: {
                            ...prev.academics,
                            wings: prev.academics.wings.map((w, i) =>
                              i === idx ? { ...w, title: val } : w
                            ),
                          },
                        }))
                      }
                      as="h3"
                      className="text-2xl font-editorial font-semibold text-stone-950"
                    />

                    <EditableText
                      value={wing.description}
                      label="Wing Description"
                      multiline
                      onSave={(val) =>
                        updateConfig((prev) => ({
                          ...prev,
                          academics: {
                            ...prev.academics,
                            wings: prev.academics.wings.map((w, i) =>
                              i === idx ? { ...w, description: val } : w
                            ),
                          },
                        }))
                      }
                      as="p"
                      className="text-sm text-stone-700 leading-relaxed"
                    />
                  </div>

                  <div className="pt-4 border-t border-stone-200/80 text-xs text-stone-600">
                    <EditableText
                      value={wing.subjectsHighlight}
                      label="Subjects Highlight"
                      onSave={(val) =>
                        updateConfig((prev) => ({
                          ...prev,
                          academics: {
                            ...prev.academics,
                            wings: prev.academics.wings.map((w, i) =>
                              i === idx ? { ...w, subjectsHighlight: val } : w
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
