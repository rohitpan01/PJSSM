import { useState } from 'react';
import { LogIn, LogOut, Menu, X } from 'lucide-react';
import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import { useSite } from '../context/SiteContext';
import { EditableImage } from './EditableImage';
import { EditableText } from './EditableText';
import { SchoolCrestSvg } from './SchoolCrestSvg';

interface NavbarProps {
  onOpenLogin: () => void;
}

const NAV_ITEMS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About Us' },
  { href: '#academics', label: 'Academics' },
  { href: '#magazine', label: "Scholar's Voice" },
  { href: '#life-at-pjssm', label: 'Life at PJSSM' },
  { href: '#notices', label: 'Notices & Downloads' },
];

export function Navbar({ onOpenLogin }: NavbarProps) {
  const { config, role, previewAsVisitor, updateConfig, logout } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);

  const effectiveRole = previewAsVisitor ? 'visitor' : role;
  const isReadOnlyMember = effectiveRole === 'parent' || effectiveRole === 'student';

  return (
    <header className="sticky top-0 z-40 bg-[#FFFBF2]/95 backdrop-blur-md border-b border-stone-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Customizable Logo + School Wordmark & Address Subtitle */}
        <a
          href="#home"
          className="flex items-center gap-3 min-w-0 shrink-0 max-w-[260px] sm:max-w-[320px]"
        >
          <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-lg overflow-hidden">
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
          <div className="min-w-0">
            <EditableText
              value={config.identity.shortName}
              label="Navbar School Name"
              onSave={(val) =>
                updateConfig((prev) => ({
                  ...prev,
                  identity: { ...prev.identity, shortName: val },
                }))
              }
              as="span"
              className="block text-base sm:text-lg font-editorial font-bold tracking-tight text-stone-900 truncate"
            />
            <EditableText
              value={config.identity.address}
              label="School Address Subtitle"
              onSave={(val) =>
                updateConfig((prev) => ({
                  ...prev,
                  identity: { ...prev.identity, address: val },
                }))
              }
              as="span"
              className="hidden sm:block text-[11px] text-stone-500 truncate"
            />
          </div>
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-stone-700"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 hover:text-stone-950 underline-offset-4 hover:underline transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Login / Role Action */}
        <div className="flex items-center gap-3 shrink-0">
          {effectiveRole === 'visitor' && (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--pjssm-primary)' }}
            >
              <LogIn className="w-3.5 h-3.5" />
              Portal Login
            </button>
          )}

          {isReadOnlyMember && (
            <div className="hidden sm:flex items-center gap-3">
              <span className="text-xs font-medium text-stone-600 whitespace-nowrap">
                {effectiveRole === 'parent' ? 'Parent View (Read-Only)' : 'Student View (Read-Only)'}
              </span>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-800 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          )}

          {effectiveRole === 'admin' && (
            <span className="hidden sm:inline text-xs font-medium text-amber-800 whitespace-nowrap">
              Administrator
            </span>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 text-stone-700 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 rounded-lg"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {isReadOnlyMember && (
            <div className="pt-3 border-t border-stone-200 flex items-center justify-between px-3">
              <span className="text-xs font-medium text-stone-600">
                {effectiveRole === 'parent' ? 'Parent View (Read-Only)' : 'Student View (Read-Only)'}
              </span>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-800 bg-stone-100 rounded-md cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
