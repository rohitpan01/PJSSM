import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Info,
  Lock,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { AttachmentFile } from '../types/site';
import { formatFileSize, getFileTypeLabel, isSafeMediaUrl } from '../utils/storageHelper';

interface AccessibleModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function AccessibleModal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-2xl',
  children,
}: AccessibleModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/60 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`relative w-full ${maxWidthClass} max-h-[90vh] flex flex-col bg-[#FFFBF2] border border-stone-200 rounded-xl shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 bg-white border-b border-stone-200">
          <div className="min-w-0">
            <h2
              id="modal-title"
              className="text-xl font-editorial font-semibold text-stone-900 select-text"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-stone-500 mt-0.5 select-text">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

export function LoginModal({ open, onClose }: LoginModalProps) {
  const { isSupabaseReady, loginAdmin, enterReadOnlyView } = useSite();
  const [selectedTab, setSelectedTab] = useState<'admin' | 'member'>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      setEmail('');
      setPassword('');
      setSubmitting(false);
    }
  }, [open]);

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseReady) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await loginAdmin(email, password);
      if (res.ok) {
        onClose();
      } else {
        setError(res.error ?? 'Authentication failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AccessibleModal
      open={open}
      onClose={onClose}
      title="PJSSM Portal Sign In"
      subtitle="Admin Sign In or Read-Only Parent / Student View"
      maxWidthClass="max-w-md"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
          <button
            type="button"
            onClick={() => {
              setSelectedTab('admin');
              setError('');
            }}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              selectedTab === 'admin'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedTab('member');
              setError('');
            }}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              selectedTab === 'member'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Parent / Student
          </button>
        </div>

        {selectedTab === 'admin' ? (
          <div className="space-y-4">
            {!isSupabaseReady && (
              <div className="flex items-start gap-2.5 p-3 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <div>
                  <p className="font-semibold">Supabase not configured</p>
                  <p className="text-amber-800 mt-0.5">
                    Displaying default PJSSM sample data in read-only mode. Add{' '}
                    <span className="font-mono-tabular">VITE_SUPABASE_URL</span> and{' '}
                    <span className="font-mono-tabular">VITE_SUPABASE_ANON_KEY</span> to enable live
                    Admin sign-in.
                  </p>
                </div>
              </div>
            )}

            <p className="text-xs text-stone-600 leading-relaxed">
              Sign in with an authorized administrator email and password managed in Supabase Auth.
            </p>

            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-stone-700 mb-1.5"
                >
                  Admin Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="principal@pjssmnoamundi.edu.in"
                  required
                  disabled={!isSupabaseReady || submitting}
                  autoComplete="email"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-stone-900 disabled:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-stone-700 mb-1.5"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  required
                  disabled={!isSupabaseReady || submitting}
                  autoComplete="current-password"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-stone-900 disabled:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!isSupabaseReady || submitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white rounded-lg transition-opacity hover:opacity-95 disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: 'var(--pjssm-primary)' }}
              >
                <Lock className="w-4 h-4" />
                {submitting ? 'Signing In...' : 'Admin Sign In'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-stone-600 leading-relaxed">
              Parent and Student views are strictly read-only. You can browse school notices,
              Scholar&apos;s Voice, events, view or download attached PDFs, and freely select or
              copy text.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  enterReadOnlyView('parent');
                  onClose();
                }}
                className="flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: 'var(--pjssm-primary)' }}
              >
                <UserCheck className="w-4 h-4" />
                Parent View (Read-Only)
              </button>
              <button
                type="button"
                onClick={() => {
                  enterReadOnlyView('student');
                  onClose();
                }}
                className="flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-stone-900 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg transition-colors cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                Student View (Read-Only)
              </button>
            </div>
          </div>
        )}
      </div>
    </AccessibleModal>
  );
}

interface DocumentPreviewModalProps {
  file: AttachmentFile | null;
  onClose: () => void;
}

export function DocumentPreviewModal({ file, onClose }: DocumentPreviewModalProps) {
  const { downloadAttachment } = useSite();

  if (!file) return null;

  const safeUrl = isSafeMediaUrl(file.url) ? file.url : null;
  const lower = file.name.toLowerCase();
  const isPdf = file.mimeType.includes('pdf') || lower.endsWith('.pdf');
  const isImage =
    file.mimeType.startsWith('image/') ||
    lower.endsWith('.png') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.webp');

  return (
    <AccessibleModal
      open={Boolean(file)}
      onClose={onClose}
      title={file.name}
      subtitle={`${getFileTypeLabel(file.name, file.mimeType)} · ${formatFileSize(file.size)} · Uploaded ${file.uploadedAt}`}
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-800 bg-white border border-stone-300 hover:bg-stone-50 rounded-md transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open in New Tab
            </a>
          )}
          <button
            type="button"
            onClick={() => downloadAttachment(file)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white rounded-md transition-opacity hover:opacity-95 cursor-pointer"
            style={{ backgroundColor: 'var(--pjssm-primary)' }}
          >
            <Download className="w-3.5 h-3.5" />
            Download File
          </button>
        </div>

        <div className="border border-stone-200 rounded-lg bg-white overflow-hidden min-h-[420px] flex items-center justify-center">
          {!safeUrl ? (
            <p className="text-sm text-stone-500 p-8 text-center">
              Preview unavailable. Use Download File to save a copy locally.
            </p>
          ) : isPdf ? (
            <iframe
              src={safeUrl}
              title={file.name}
              className="w-full h-[65vh] border-0"
            />
          ) : isImage ? (
            <img
              src={safeUrl}
              alt={file.name}
              referrerPolicy="no-referrer"
              className="max-h-[65vh] w-auto object-contain p-4"
            />
          ) : (
            <iframe
              src={safeUrl}
              title={file.name}
              className="w-full h-[55vh] border-0 bg-white"
            />
          )}
        </div>
      </div>
    </AccessibleModal>
  );
}

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <AccessibleModal open={open} onClose={onCancel} title={title} maxWidthClass="max-w-md">
      <div className="space-y-5">
        <p className="text-sm text-stone-700 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onCancel();
            }}
            className={`px-4 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer ${
              danger ? 'bg-red-700 hover:bg-red-800' : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useSite();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 bg-stone-900 text-white text-xs font-medium rounded-lg shadow-lg border border-stone-700"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {toast.tone === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            {toast.tone === 'info' && <Info className="w-4 h-4 text-amber-300 shrink-0" />}
            {toast.tone === 'error' && (
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span className="truncate">{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-stone-400 hover:text-white p-0.5 cursor-pointer shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
