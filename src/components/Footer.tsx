import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import { useSite } from '../context/SiteContext';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';
import { SchoolCrestSvg } from './SchoolCrestSvg';

export function Footer() {
  const { config, updateConfig } = useSite();

  return (
    <footer
      className="text-stone-100"
      style={{ backgroundColor: 'var(--pjssm-primary)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* School Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg overflow-hidden bg-white/10 shrink-0">
                <EditableImage
                  asset={config.identity.logo}
                  defaultAsset={DEFAULT_SITE_CONFIG.identity.logo}
                  uploadFolder="identity"
                  compactControls
                  onUpdate={(nextLogo) =>
                    updateConfig((prev) => ({
                      ...prev,
                      identity: { ...prev.identity, logo: nextLogo },
                    }))
                  }
                  className="w-full h-full"
                  containerClassName="w-full h-full"
                  renderFallback={() => <SchoolCrestSvg className="w-full h-full" />}
                />
              </div>
              <EditableText
                value={config.identity.schoolName}
                label="Footer School Name"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, schoolName: val },
                  }))
                }
                as="h2"
                className="text-lg font-editorial font-semibold text-white tracking-wide"
              />
            </div>

            <EditableText
              value={config.footer.tagline}
              label="Footer Tagline"
              multiline
              onSave={(val) =>
                updateConfig((prev) => ({
                  ...prev,
                  footer: { ...prev.footer, tagline: val },
                }))
              }
              as="p"
              className="text-sm text-stone-300 leading-relaxed max-w-md"
            />

            <p className="text-xs text-amber-300 font-mono-tabular">
              <EditableText
                value={config.identity.udiseBadge}
                label="Footer UDISE Line"
                onSave={(val) =>
                  updateConfig((prev) => ({
                    ...prev,
                    identity: { ...prev.identity, udiseBadge: val },
                  }))
                }
              />
            </p>
          </div>

          {/* Contact & Campus Details */}
          <div className="md:col-span-4 space-y-3 text-sm">
            <h3 className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
              Campus & Office
            </h3>
            <div className="space-y-2 text-stone-200">
              <p>
                <span className="text-stone-400">Address: </span>
                <EditableText
                  value={config.identity.address}
                  label="Footer Address"
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      identity: { ...prev.identity, address: val },
                    }))
                  }
                />
              </p>
              <p>
                <span className="text-stone-400">Phone: </span>
                <EditableText
                  value={config.identity.phone}
                  label="School Phone"
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      identity: { ...prev.identity, phone: val },
                    }))
                  }
                  className="font-mono-tabular"
                />
              </p>
              <p>
                <span className="text-stone-400">Email: </span>
                <EditableText
                  value={config.identity.email}
                  label="School Email"
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      identity: { ...prev.identity, email: val },
                    }))
                  }
                />
              </p>
              <p>
                <span className="text-stone-400">Hours: </span>
                <EditableText
                  value={config.identity.officeHours}
                  label="Office Hours"
                  onSave={(val) =>
                    updateConfig((prev) => ({
                      ...prev,
                      identity: { ...prev.identity, officeHours: val },
                    }))
                  }
                />
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3 text-sm">
            <h3 className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
              Quick Links
            </h3>
            <nav aria-label="Footer Navigation" className="flex flex-col space-y-2 text-stone-200">
              <a href="#home" className="hover:text-white hover:underline underline-offset-4 w-fit">
                Home
              </a>
              <a href="#about" className="hover:text-white hover:underline underline-offset-4 w-fit">
                About Us
              </a>
              <a
                href="#academics"
                className="hover:text-white hover:underline underline-offset-4 w-fit"
              >
                Academics (Classes 1–10)
              </a>
              <a
                href="#magazine"
                className="hover:text-white hover:underline underline-offset-4 w-fit"
              >
                Scholar's Voice
              </a>
              <a
                href="#life-at-pjssm"
                className="hover:text-white hover:underline underline-offset-4 w-fit"
              >
                Life at PJSSM
              </a>
              <a
                href="#notices"
                className="hover:text-white hover:underline underline-offset-4 w-fit"
              >
                Notices & Downloads
              </a>
            </nav>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-300">
          <EditableText
            value={config.footer.copyrightText}
            label="Footer Copyright"
            onSave={(val) =>
              updateConfig((prev) => ({
                ...prev,
                footer: { ...prev.footer, copyrightText: val },
              }))
            }
          />
          <span className="font-mono-tabular text-stone-400">
            UDISE {config.identity.udiseCode} · Classes {config.identity.classesLabel}
          </span>
        </div>
      </div>
    </footer>
  );
}
