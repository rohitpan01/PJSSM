import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  AttachmentFile,
  MediaAsset,
  SiteConfig,
  ToastMessage,
  UserRole,
} from '../types/site';
import {
  deleteFromPjssmMedia,
  generateRecordId,
  isSafeMediaUrl,
  uploadToPjssmMedia,
} from '../utils/storageHelper';
import {
  fetchLiveSiteConfig,
  persistMagazineToSupabase,
  persistSiteConfigRow,
  syncEventsToSupabase,
  syncNoticesToSupabase,
} from '../utils/supabaseDb';

interface SiteContextValue {
  config: SiteConfig;
  isLoadingLive: boolean;
  isSupabaseReady: boolean;
  role: UserRole;
  adminEmail: string | null;
  isAdmin: boolean;
  editMode: boolean;
  previewAsVisitor: boolean;
  isEditingActive: boolean;
  showAdminChrome: boolean;
  customizerOpen: boolean;
  toasts: ToastMessage[];
  setEditMode: (value: boolean) => void;
  setPreviewAsVisitor: (value: boolean) => void;
  setCustomizerOpen: (value: boolean) => void;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  enterReadOnlyView: (memberRole: 'parent' | 'student') => void;
  logout: () => Promise<void>;
  updateConfig: (updater: (prev: SiteConfig) => SiteConfig, toastMsg?: string) => void;
  uploadImageAsset: (
    file: File,
    prevAsset?: MediaAsset,
    folder?: string,
    overrides?: Partial<Pick<MediaAsset, 'alt' | 'caption' | 'fit'>>
  ) => Promise<MediaAsset>;
  restoreDefaultImage: (
    prevAsset: MediaAsset | undefined,
    defaultAsset: MediaAsset
  ) => Promise<MediaAsset>;
  uploadAttachments: (files: FileList | File[], folder?: string) => Promise<AttachmentFile[]>;
  removeAttachment: (attachment: AttachmentFile) => Promise<void>;
  downloadAttachment: (attachment: AttachmentFile) => Promise<void>;
  exportBackup: () => void;
  importBackup: (file: File) => Promise<void>;
  resetToDefaults: () => Promise<void>;
  addToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

async function verifyAdminEmail(email: string | undefined | null): Promise<boolean> {
  if (!email || !isSupabaseConfigured || !supabase) return false;
  const { data, error } = await supabase
    .from('admin_users')
    .select('email')
    .ilike('email', email.trim())
    .maybeSingle();
  if (error) return false;
  return Boolean(data?.email);
}

function collectSupabasePaths(cfg: SiteConfig): string[] {
  const paths: string[] = [];
  const pushAsset = (asset?: MediaAsset) => {
    if (asset?.source === 'supabase' && asset.storagePath) {
      paths.push(asset.storagePath);
    }
  };
  const pushAtts = (atts?: AttachmentFile[]) => {
    for (const att of atts ?? []) {
      if (att.storagePath) paths.push(att.storagePath);
    }
  };

  pushAsset(cfg.identity.logo);
  pushAsset(cfg.hero.featuredImage);
  pushAsset(cfg.about.campusImage);
  pushAsset(cfg.magazine.coverImage);
  pushAtts(cfg.magazine.attachments);

  for (const ev of cfg.eventsSection.items) {
    pushAsset(ev.image);
    pushAtts(ev.attachments);
  }
  for (const gal of cfg.gallerySection.items) {
    pushAsset(gal.image);
  }
  for (const n of cfg.noticesSection.items) {
    pushAtts(n.attachments);
  }
  return Array.from(new Set(paths));
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(isSupabaseConfigured);
  const [role, setRole] = useState<UserRole>('visitor');
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [editMode, setEditModeState] = useState<boolean>(false);
  const [previewAsVisitor, setPreviewAsVisitorState] = useState<boolean>(false);
  const [customizerOpen, setCustomizerOpenState] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const flagsRef = useRef({ eventsInitialized: false, noticesInitialized: false });
  const prevEventIdsRef = useRef<string[]>(DEFAULT_SITE_CONFIG.eventsSection.items.map((i) => i.id));
  const prevNoticeIdsRef = useRef<string[]>(
    DEFAULT_SITE_CONFIG.noticesSection.items.map((i) => i.id)
  );
  const syncTimerRef = useRef<number | null>(null);

  const isAdmin = role === 'admin';
  const showAdminChrome = isAdmin && !previewAsVisitor;
  const isEditingActive = isAdmin && editMode && !previewAsVisitor;

  const addToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Apply dynamic theme CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--pjssm-primary', config.theme.primaryColor);
    root.style.setProperty('--pjssm-accent', config.theme.accentColor);
    root.style.setProperty('--pjssm-cream', config.theme.creamColor);
  }, [config.theme]);

  // Live fetch from Supabase on initial mount
  const loadLiveSite = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsLoadingLive(false);
      return;
    }
    setIsLoadingLive(true);
    try {
      const live = await fetchLiveSiteConfig();
      flagsRef.current = {
        eventsInitialized: live.eventsInitialized,
        noticesInitialized: live.noticesInitialized,
      };
      prevEventIdsRef.current = live.config.eventsSection.items.map((i) => i.id);
      prevNoticeIdsRef.current = live.config.noticesSection.items.map((i) => i.id);
      setConfig(live.config);
    } catch {
      addToast('Unable to reach live database. Showing default school view.', 'info');
    } finally {
      setIsLoadingLive(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadLiveSite();
  }, [loadLiveSite]);

  // Listen to Supabase Auth session and enforce admin_users verification
  useEffect(() => {
    const client = supabase;
    if (!isSupabaseConfigured || !client) return;

    let mounted = true;

    const handleSession = async (email: string | undefined | null) => {
      if (!email) {
        if (!mounted) return;
        setRole((prev) => (prev === 'admin' ? 'visitor' : prev));
        setAdminEmail(null);
        setEditModeState(false);
        setPreviewAsVisitorState(false);
        setCustomizerOpenState(false);
        return;
      }

      const allowed = await verifyAdminEmail(email);
      if (!mounted) return;

      if (allowed) {
        setRole('admin');
        setAdminEmail(email);
        setEditModeState(true);
      } else {
        await client.auth.signOut();
        setRole('visitor');
        setAdminEmail(null);
        setEditModeState(false);
        addToast('Signed-in account is not listed in PJSSM admin_users.', 'error');
      }
    };

    client.auth.getSession().then(({ data }) => {
      if (data.session?.user?.email) {
        handleSession(data.session.user.email);
      }
    });

    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      handleSession(session?.user?.email ?? null);
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [addToast]);

  const setEditMode = useCallback(
    (value: boolean) => {
      if (!isAdmin) return;
      setEditModeState(value);
    },
    [isAdmin]
  );

  const setPreviewAsVisitor = useCallback(
    (value: boolean) => {
      if (!isAdmin) return;
      setPreviewAsVisitorState(value);
      if (value) {
        setCustomizerOpenState(false);
      }
    },
    [isAdmin]
  );

  const setCustomizerOpen = useCallback(
    (value: boolean) => {
      if (!isAdmin || previewAsVisitor) return;
      setCustomizerOpenState(value);
    },
    [isAdmin, previewAsVisitor]
  );

  const loginAdmin = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (!isSupabaseConfigured || !supabase) {
        return {
          ok: false,
          error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
        };
      }

      const cleanEmail = email.trim();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.user?.email) {
        return {
          ok: false,
          error: error?.message || 'Invalid email or password.',
        };
      }

      const allowed = await verifyAdminEmail(data.user.email);
      if (!allowed) {
        await supabase.auth.signOut();
        return {
          ok: false,
          error: 'This email is not authorized in the admin_users allowlist.',
        };
      }

      setRole('admin');
      setAdminEmail(data.user.email);
      setEditModeState(true);
      setPreviewAsVisitorState(false);
      addToast(`Signed in as Administrator (${data.user.email}).`, 'success');
      return { ok: true };
    },
    [addToast]
  );

  const enterReadOnlyView = useCallback(
    (memberRole: 'parent' | 'student') => {
      if (isAdmin) return;
      setRole(memberRole);
      setEditModeState(false);
      setPreviewAsVisitorState(false);
      setCustomizerOpenState(false);
      addToast(
        memberRole === 'parent'
          ? 'Parent View (Read-Only) active.'
          : 'Student View (Read-Only) active.',
        'info'
      );
    },
    [isAdmin, addToast]
  );

  const logout = useCallback(async () => {
    if (isAdmin && isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setRole('visitor');
    setAdminEmail(null);
    setEditModeState(false);
    setPreviewAsVisitorState(false);
    setCustomizerOpenState(false);
    addToast('Signed out to Public Visitor view.', 'info');
  }, [isAdmin, addToast]);

  const flushSyncToSupabase = useCallback(
    async (
      prev: SiteConfig,
      next: SiteConfig
    ) => {
      if (!isSupabaseConfigured || !supabase || !isAdmin) return;

      const eventsChanged = prev.eventsSection.items !== next.eventsSection.items;
      const noticesChanged = prev.noticesSection.items !== next.noticesSection.items;
      const magazineChanged = prev.magazine !== next.magazine;

      if (eventsChanged) {
        flagsRef.current.eventsInitialized = true;
      }
      if (noticesChanged) {
        flagsRef.current.noticesInitialized = true;
      }

      const siteRowChanged =
        prev.theme !== next.theme ||
        prev.visibility !== next.visibility ||
        prev.identity !== next.identity ||
        prev.hero !== next.hero ||
        prev.about !== next.about ||
        prev.academics !== next.academics ||
        prev.gallerySection !== next.gallerySection ||
        prev.footer !== next.footer ||
        prev.eventsSection.sectionKicker !== next.eventsSection.sectionKicker ||
        prev.eventsSection.heading !== next.eventsSection.heading ||
        prev.eventsSection.subtitle !== next.eventsSection.subtitle ||
        prev.noticesSection.sectionKicker !== next.noticesSection.sectionKicker ||
        prev.noticesSection.heading !== next.noticesSection.heading ||
        prev.noticesSection.subtitle !== next.noticesSection.subtitle ||
        eventsChanged ||
        noticesChanged;

      try {
        const tasks: Array<Promise<void>> = [];
        if (siteRowChanged) {
          tasks.push(persistSiteConfigRow(next, flagsRef.current));
        }
        if (eventsChanged) {
          tasks.push(
            syncEventsToSupabase(next.eventsSection.items, prevEventIdsRef.current).then(() => {
              prevEventIdsRef.current = next.eventsSection.items.map((i) => i.id);
            })
          );
        }
        if (noticesChanged) {
          tasks.push(
            syncNoticesToSupabase(next.noticesSection.items, prevNoticeIdsRef.current).then(() => {
              prevNoticeIdsRef.current = next.noticesSection.items.map((i) => i.id);
            })
          );
        }
        if (magazineChanged) {
          tasks.push(persistMagazineToSupabase(next.magazine));
        }
        await Promise.all(tasks);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to save changes to Supabase.';
        addToast(msg, 'error');
      }
    },
    [isAdmin, addToast]
  );

  const pendingPrevRef = useRef<SiteConfig | null>(null);
  const latestNextRef = useRef<SiteConfig | null>(null);

  const updateConfig = useCallback(
    (updater: (prev: SiteConfig) => SiteConfig, toastMsg?: string) => {
      if (!isAdmin) return;
      setConfig((prev) => {
        const next = updater(prev);
        if (!pendingPrevRef.current) {
          pendingPrevRef.current = prev;
        }
        latestNextRef.current = next;

        if (syncTimerRef.current) {
          window.clearTimeout(syncTimerRef.current);
        }
        syncTimerRef.current = window.setTimeout(() => {
          const basePrev = pendingPrevRef.current;
          const targetNext = latestNextRef.current;
          pendingPrevRef.current = null;
          latestNextRef.current = null;
          if (basePrev && targetNext) {
            void flushSyncToSupabase(basePrev, targetNext);
          }
        }, 350);

        return next;
      });
      if (toastMsg) {
        addToast(toastMsg, 'success');
      }
    },
    [isAdmin, flushSyncToSupabase, addToast]
  );

  const uploadImageAsset = useCallback(
    async (
      file: File,
      prevAsset?: MediaAsset,
      folder = 'images',
      overrides?: Partial<Pick<MediaAsset, 'alt' | 'caption' | 'fit'>>
    ): Promise<MediaAsset> => {
      const { url, path } = await uploadToPjssmMedia(file, folder, 'image');
      if (prevAsset?.source === 'supabase' && prevAsset.storagePath) {
        await deleteFromPjssmMedia(prevAsset.storagePath);
      }
      return {
        source: 'supabase',
        value: url,
        storagePath: path,
        alt: overrides?.alt ?? prevAsset?.alt ?? file.name.replace(/\.[^.]+$/, ''),
        caption: overrides?.caption ?? prevAsset?.caption ?? '',
        fit: overrides?.fit ?? prevAsset?.fit ?? 'cover',
      };
    },
    []
  );

  const restoreDefaultImage = useCallback(
    async (prevAsset: MediaAsset | undefined, defaultAsset: MediaAsset): Promise<MediaAsset> => {
      if (prevAsset?.source === 'supabase' && prevAsset.storagePath) {
        await deleteFromPjssmMedia(prevAsset.storagePath);
      }
      return { ...defaultAsset };
    },
    []
  );

  const uploadAttachments = useCallback(
    async (files: FileList | File[], folder = 'documents'): Promise<AttachmentFile[]> => {
      const fileList = Array.from(files);
      const created: AttachmentFile[] = [];
      for (const file of fileList) {
        const { url, path } = await uploadToPjssmMedia(file, folder, 'document');
        created.push({
          id: generateRecordId('att'),
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          url,
          storagePath: path,
          uploadedAt: new Date().toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
        });
      }
      return created;
    },
    []
  );

  const removeAttachment = useCallback(async (attachment: AttachmentFile) => {
    if (attachment.storagePath) {
      await deleteFromPjssmMedia(attachment.storagePath);
    }
  }, []);

  const downloadAttachment = useCallback(
    async (attachment: AttachmentFile) => {
      if (!isSafeMediaUrl(attachment.url)) {
        addToast('Invalid file download URL.', 'error');
        return;
      }
      try {
        const response = await fetch(attachment.url);
        if (!response.ok) throw new Error('Network error');
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = attachment.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      } catch {
        // Fallback direct download/open if CORS blocks blob fetch
        const link = document.createElement('a');
        link.href = attachment.url;
        link.download = attachment.name;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    },
    [addToast]
  );

  const exportBackup = useCallback(() => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        app: 'PJSSM-Noamundi',
        config,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pjssm-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      addToast('Full site backup (JSON) exported.', 'success');
    } catch {
      addToast('Failed to export site backup.', 'error');
    }
  }, [config, addToast]);

  const importBackup = useCallback(
    async (file: File) => {
      if (!isAdmin) return;
      try {
        const raw = await file.text();
        const parsed = JSON.parse(raw) as { config?: SiteConfig };
        if (!parsed.config || !parsed.config.identity || !parsed.config.hero) {
          addToast('Invalid PJSSM backup file format.', 'error');
          return;
        }
        const nextConfig: SiteConfig = {
          ...DEFAULT_SITE_CONFIG,
          ...parsed.config,
        };
        const prevConfig = config;
        setConfig(nextConfig);
        await flushSyncToSupabase(prevConfig, nextConfig);
        addToast('Site backup restored and synced to Supabase.', 'success');
      } catch {
        addToast('Could not import backup JSON file.', 'error');
      }
    },
    [isAdmin, config, flushSyncToSupabase, addToast]
  );

  const resetToDefaults = useCallback(async () => {
    if (!isAdmin) return;
    const prevConfig = config;
    const pathsToRemove = collectSupabasePaths(prevConfig);
    await Promise.all(pathsToRemove.map((p) => deleteFromPjssmMedia(p)));

    flagsRef.current = { eventsInitialized: true, noticesInitialized: true };
    setConfig(DEFAULT_SITE_CONFIG);
    await flushSyncToSupabase(prevConfig, DEFAULT_SITE_CONFIG);
    addToast('Restored all PJSSM content to defaults.', 'info');
  }, [isAdmin, config, flushSyncToSupabase, addToast]);

  return (
    <SiteContext.Provider
      value={{
        config,
        isLoadingLive,
        isSupabaseReady: isSupabaseConfigured,
        role,
        adminEmail,
        isAdmin,
        editMode,
        previewAsVisitor,
        isEditingActive,
        showAdminChrome,
        customizerOpen,
        toasts,
        setEditMode,
        setPreviewAsVisitor,
        setCustomizerOpen,
        loginAdmin,
        enterReadOnlyView,
        logout,
        updateConfig,
        uploadImageAsset,
        restoreDefaultImage,
        uploadAttachments,
        removeAttachment,
        downloadAttachment,
        exportBackup,
        importBackup,
        resetToDefaults,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used within SiteProvider');
  }
  return ctx;
}
