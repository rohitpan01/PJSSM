import React, { useRef, useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Pencil,
  RotateCcw,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { AdminCredentialsModal, ConfirmModal } from './Modals';

export function AdminBar() {
  const {
    isAdmin,
    editMode,
    previewAsVisitor,
    showAdminChrome,
    setEditMode,
    setPreviewAsVisitor,
    setCustomizerOpen,
    exportBackup,
    importBackup,
    resetToDefaults,
    logout,
  } = useSite();

  const importInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [credentialsOpen, setCredentialsOpen] = useState(false);

  if (!isAdmin) return null;

  if (previewAsVisitor) {
    return (
      <div className="fixed bottom-4 left-4 z-50">
        <button
          type="button"
          onClick={() => setPreviewAsVisitor(false)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white rounded-lg shadow-lg border border-white/15 cursor-pointer transition-transform hover:scale-[1.02]"
          style={{ backgroundColor: 'var(--pjssm-primary)' }}
        >
          <EyeOff className="w-3.5 h-3.5 text-amber-400" />
          Exit Visitor Preview
        </button>
      </div>
    );
  }

  if (!showAdminChrome) return null;

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await importBackup(file);
    e.target.value = '';
  };

  return (
    <>
      <div
        className="w-full text-white border-b border-white/10"
        style={{ backgroundColor: 'var(--pjssm-primary)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold tracking-wide text-amber-300 whitespace-nowrap">
              Admin Controls
            </span>
            <span className="hidden sm:inline text-xs text-white/60">|</span>
            <button
              type="button"
              onClick={() => setEditMode(!editMode)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                editMode
                  ? 'bg-amber-600 text-white'
                  : 'bg-white/10 text-white/90 hover:bg-white/20'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              Inline Edit: {editMode ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={() => setCustomizerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Site Customizer
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCredentialsOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
              title="Change Admin Username & Password"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Change Login
            </button>

            <button
              type="button"
              onClick={() => setPreviewAsVisitor(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              Preview as Visitor
            </button>

            <button
              type="button"
              onClick={exportBackup}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
              title="Export JSON Backup"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
              title="Import JSON Backup"
            >
              <Upload className="w-3.5 h-3.5" />
              Import
            </button>

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white/10 hover:bg-red-700/80 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
              title="Reset to Defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-stone-900 hover:bg-stone-100 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <AdminCredentialsModal
        open={credentialsOpen}
        onClose={() => setCredentialsOpen(false)}
      />

      <ConfirmModal
        open={confirmReset}
        title="Reset Site to Defaults?"
        message="This will erase all custom text edits, uploaded images, attached PDFs, and theme overrides, restoring the original PJSSM defaults."
        confirmLabel="Reset Everything"
        onConfirm={resetToDefaults}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  );
}
