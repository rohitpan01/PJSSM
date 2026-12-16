import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import {
  AttachmentFile,
  MediaAsset,
  SiteConfig,
  ToastMessage,
  UserRole,
} from '../types/site';
import {
  clearAllMediaBlobs,
  deleteMediaBlob,
  exportAllMediaBlobs,
  generateMediaKey,
  getMediaBlob,
  importAllMediaBlobs,
  saveMediaBlob,
} from '../utils/mediaStore';

const CONFIG_STORAGE_KEY = 'pjssm_site_config_v1';
const ROLE_STORAGE_KEY = 'pjssm_session_role_v1';
const ADMIN_CREDENTIALS_STORAGE_KEY = 'pjssm_admin_credentials_v1';

interface AdminCredentials {
  username: string;
  password: string;
}

const DEFAULT_ADMIN_CREDENTIALS: AdminCredentials = {
  username: 'admin',
  password: 'pjssm2008',
};

interface SiteContextValue {
  config: SiteConfig;
  role: UserRole;
  adminUsername: string;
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
  login: (username: string, password: string) => { ok: boolean; error?: string; role?: UserRole };
  updateAdminCredentials: (
    currentPassword: string,
    nextUsername: string,
    nextPassword: string
  ) => { ok: boolean; error?: string };
  logout: () => void;
  updateConfig: (updater: (prev: SiteConfig) => SiteConfig, toastMsg?: string) => void;
  uploadImageAsset: (
    file: File,
    prevAsset?: MediaAsset,
    overrides?: Partial<Pick<MediaAsset, 'alt' | 'caption' | 'fit'>>
  ) => Promise<MediaAsset>;
  restoreDefaultImage: (prevAsset: MediaAsset | undefined, defaultAsset: MediaAsset) => Promise<MediaAsset>;
  uploadAttachments: (files: FileList | File[]) => Promise<AttachmentFile[]>;
  removeAttachment: (attachment: AttachmentFile) => Promise<void>;
  downloadAttachment: (attachment: AttachmentFile) => Promise<void>;
  exportBackup: () => Promise<void>;
  importBackup: (file: File) => Promise<void>;
  resetToDefaults: () => Promise<void>;
  addToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

function loadStoredConfig(): SiteConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    return {
      ...DEFAULT_SITE_CONFIG,
      ...parsed,
      theme: { ...DEFAULT_SITE_CONFIG.theme, ...(parsed.theme ?? {}) },
      visibility: { ...DEFAULT_SITE_CONFIG.visibility, ...(parsed.visibility ?? {}) },
      identity: { ...DEFAULT_SITE_CONFIG.identity, ...(parsed.identity ?? {}) },
      hero: { ...DEFAULT_SITE_CONFIG.hero, ...(parsed.hero ?? {}) },
      about: { ...DEFAULT_SITE_CONFIG.about, ...(parsed.about ?? {}) },
      academics: {
        ...DEFAULT_SITE_CONFIG.academics,
        ...(parsed.academics ?? {}),
        wings: parsed.academics?.wings ?? DEFAULT_SITE_CONFIG.academics.wings,
      },
      magazine: {
        ...DEFAULT_SITE_CONFIG.magazine,
        ...(parsed.magazine ?? {}),
        attachments: parsed.magazine?.attachments ?? DEFAULT_SITE_CONFIG.magazine.attachments,
      },
      eventsSection: {
        ...DEFAULT_SITE_CONFIG.eventsSection,
        ...(parsed.eventsSection ?? {}),
        items: parsed.eventsSection?.items ?? DEFAULT_SITE_CONFIG.eventsSection.items,
      },
      gallerySection: {
        ...DEFAULT_SITE_CONFIG.gallerySection,
        ...(parsed.gallerySection ?? {}),
        items: parsed.gallerySection?.items ?? DEFAULT_SITE_CONFIG.gallerySection.items,
      },
      noticesSection: {
        ...DEFAULT_SITE_CONFIG.noticesSection,
        ...(parsed.noticesSection ?? {}),
        items: parsed.noticesSection?.items ?? DEFAULT_SITE_CONFIG.noticesSection.items,
      },
      footer: { ...DEFAULT_SITE_CONFIG.footer, ...(parsed.footer ?? {}) },
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

function loadStoredRole(): UserRole {
  try {
    const saved = localStorage.getItem(ROLE_STORAGE_KEY);
    if (saved === 'admin' || saved === 'parent' || saved === 'student') {
      return saved;
    }
  } catch {
    // ignore storage access issues
  }
  return 'visitor';
}

function loadStoredAdminCredentials(): AdminCredentials {
  try {
    const raw = localStorage.getItem(ADMIN_CREDENTIALS_STORAGE_KEY);
    if (!raw) return DEFAULT_ADMIN_CREDENTIALS;
    const parsed = JSON.parse(raw) as Partial<AdminCredentials>;
    if (
      typeof parsed.username === 'string' &&
      parsed.username.trim().length > 0 &&
      typeof parsed.password === 'string' &&
      parsed.password.trim().length > 0
    ) {
      return {
        username: parsed.username.trim(),
        password: parsed.password.trim(),
      };
    }
  } catch {
    // ignore storage access issues
  }
  return DEFAULT_ADMIN_CREDENTIALS;
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(loadStoredConfig);
  const [role, setRole] = useState<UserRole>(loadStoredRole);
  const [adminCredentials, setAdminCredentials] = useState<AdminCredentials>(
    loadStoredAdminCredentials
  );
  const [editMode, setEditModeState] = useState<boolean>(() => loadStoredRole() === 'admin');
  const [previewAsVisitor, setPreviewAsVisitorState] = useState<boolean>(false);
  const [customizerOpen, setCustomizerOpenState] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isAdmin = role === 'admin';
  const showAdminChrome = isAdmin && !previewAsVisitor;
  const isEditingActive = isAdmin && editMode && !previewAsVisitor;

  const addToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Persist config to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      addToast('Unable to save text changes to browser storage.', 'error');
    }
  }, [config, addToast]);

  // Apply dynamic theme variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--pjssm-primary', config.theme.primaryColor);
    root.style.setProperty('--pjssm-accent', config.theme.accentColor);
    root.style.setProperty('--pjssm-cream', config.theme.creamColor);
  }, [config.theme]);

  // Persist role cleanly
  useEffect(() => {
    try {
      if (role === 'visitor') {
        localStorage.removeItem(ROLE_STORAGE_KEY);
      } else {
        localStorage.setItem(ROLE_STORAGE_KEY, role);
      }
    } catch {
      // ignore
    }
  }, [role]);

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

  const login = useCallback(
    (username: string, password: string): { ok: boolean; error?: string; role?: UserRole } => {
      const user = username.trim().toLowerCase();
      const pass = password.trim();

      if (user === adminCredentials.username.trim().toLowerCase() && pass === adminCredentials.password) {
        setRole('admin');
        setEditModeState(true);
        setPreviewAsVisitorState(false);
        addToast('Logged in as System Administrator.', 'success');
        return { ok: true, role: 'admin' };
      }

      if (user === 'parent' && pass === 'pjssm') {
        setRole('parent');
        setEditModeState(false);
        setPreviewAsVisitorState(false);
        setCustomizerOpenState(false);
        addToast('Logged in as Parent (Read-Only View).', 'info');
        return { ok: true, role: 'parent' };
      }

      if (user === 'student' && pass === 'pjssm') {
        setRole('student');
        setEditModeState(false);
        setPreviewAsVisitorState(false);
        setCustomizerOpenState(false);
        addToast('Logged in as Student (Read-Only View).', 'info');
        return { ok: true, role: 'student' };
      }

      return {
        ok: false,
        error: 'Invalid credentials. Check username and password and try again.',
      };
    },
    [adminCredentials, addToast]
  );

  const updateAdminCredentials = useCallback(
    (
      currentPassword: string,
      nextUsername: string,
      nextPassword: string
    ): { ok: boolean; error?: string } => {
      if (!isAdmin) {
        return { ok: false, error: 'Only System Administrators can update login info.' };
      }

      if (currentPassword.trim() !== adminCredentials.password) {
        return { ok: false, error: 'Current password is incorrect.' };
      }

      const trimmedUser = nextUsername.trim();
      const lowerUser = trimmedUser.toLowerCase();
      const trimmedPass = nextPassword.trim();

      if (trimmedUser.length < 3) {
        return { ok: false, error: 'Username must be at least 3 characters long.' };
      }
      if (lowerUser === 'parent' || lowerUser === 'student') {
        return {
          ok: false,
          error: 'Username cannot be "parent" or "student" (reserved for read-only accounts).',
        };
      }
      if (trimmedPass.length < 4) {
        return { ok: false, error: 'New password must be at least 4 characters long.' };
      }

      const updated: AdminCredentials = {
        username: trimmedUser,
        password: trimmedPass,
      };
      setAdminCredentials(updated);
      try {
        localStorage.setItem(ADMIN_CREDENTIALS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        return { ok: false, error: 'Unable to save updated credentials to browser storage.' };
      }

      addToast('Admin login credentials updated and saved.', 'success');
      return { ok: true };
    },
    [isAdmin, adminCredentials.password, addToast]
  );

  const logout = useCallback(() => {
    setRole('visitor');
    setEditModeState(false);
    setPreviewAsVisitorState(false);
    setCustomizerOpenState(false);
    addToast('Signed out to Public Visitor view.', 'info');
  }, [addToast]);

  const updateConfig = useCallback(
    (updater: (prev: SiteConfig) => SiteConfig, toastMsg?: string) => {
      setConfig((prev) => updater(prev));
      if (toastMsg) {
        addToast(toastMsg, 'success');
      }
    },
    [addToast]
  );

  const uploadImageAsset = useCallback(
    async (
      file: File,
      prevAsset?: MediaAsset,
      overrides?: Partial<Pick<MediaAsset, 'alt' | 'caption' | 'fit'>>
    ): Promise<MediaAsset> => {
      const key = generateMediaKey('img');
      await saveMediaBlob(key, file);
      if (prevAsset?.source === 'idb' && prevAsset.value) {
        await deleteMediaBlob(prevAsset.value).catch(() => {});
      }
      return {
        source: 'idb',
        value: key,
        alt: overrides?.alt ?? prevAsset?.alt ?? file.name.replace(/\.[^.]+$/, ''),
        caption: overrides?.caption ?? prevAsset?.caption ?? '',
        fit: overrides?.fit ?? prevAsset?.fit ?? 'cover',
      };
    },
    []
  );

  const restoreDefaultImage = useCallback(
    async (prevAsset: MediaAsset | undefined, defaultAsset: MediaAsset): Promise<MediaAsset> => {
      if (prevAsset?.source === 'idb' && prevAsset.value) {
        await deleteMediaBlob(prevAsset.value).catch(() => {});
      }
      return { ...defaultAsset };
    },
    []
  );

  const uploadAttachments = useCallback(async (files: FileList | File[]): Promise<AttachmentFile[]> => {
    const fileList = Array.from(files);
    const created: AttachmentFile[] = [];
    for (const file of fileList) {
      const blobKey = generateMediaKey('doc');
      await saveMediaBlob(blobKey, file);
      created.push({
        id: generateMediaKey('att'),
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        blobKey,
        uploadedAt: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      });
    }
    return created;
  }, []);

  const removeAttachment = useCallback(async (attachment: AttachmentFile) => {
    if (attachment.blobKey) {
      await deleteMediaBlob(attachment.blobKey).catch(() => {});
    }
  }, []);

  const downloadAttachment = useCallback(
    async (attachment: AttachmentFile) => {
      try {
        const blob = await getMediaBlob(attachment.blobKey);
        if (!blob) {
          addToast('File could not be found in local storage.', 'error');
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = attachment.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {
        addToast('Failed to download file.', 'error');
      }
    },
    [addToast]
  );

  const exportBackup = useCallback(async () => {
    try {
      const mediaBlobs = await exportAllMediaBlobs();
      const payload = {
        exportedAt: new Date().toISOString(),
        app: 'PJSSM-Noamundi',
        config,
        mediaBlobs,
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
      addToast('Full site backup (text, images & PDFs) exported.', 'success');
    } catch {
      addToast('Failed to export site backup.', 'error');
    }
  }, [config, addToast]);

  const importBackup = useCallback(
    async (file: File) => {
      try {
        const raw = await file.text();
        const parsed = JSON.parse(raw) as {
          config?: SiteConfig;
          mediaBlobs?: Record<string, string>;
        };
        if (!parsed.config || !parsed.config.identity || !parsed.config.hero) {
          addToast('Invalid PJSSM backup file format.', 'error');
          return;
        }
        if (parsed.mediaBlobs) {
          await importAllMediaBlobs(parsed.mediaBlobs);
        }
        setConfig({
          ...DEFAULT_SITE_CONFIG,
          ...parsed.config,
        });
        addToast('Site backup restored successfully.', 'success');
      } catch {
        addToast('Could not import backup JSON file.', 'error');
      }
    },
    [addToast]
  );

  const resetToDefaults = useCallback(async () => {
    await clearAllMediaBlobs().catch(() => {});
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    setConfig(DEFAULT_SITE_CONFIG);
    addToast('Restored all PJSSM content and media to defaults.', 'info');
  }, [addToast]);

  return (
    <SiteContext.Provider
      value={{
        config,
        role,
        adminUsername: adminCredentials.username,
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
        login,
        updateAdminCredentials,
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
