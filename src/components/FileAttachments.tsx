import React, { useRef, useState } from 'react';
import { Download, Eye, FileText, Paperclip, Trash2, Upload } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { AttachmentFile } from '../types/site';
import { formatFileSize, getFileTypeLabel } from '../utils/storageHelper';

interface FileAttachmentsProps {
  attachments: AttachmentFile[];
  onPreview: (file: AttachmentFile) => void;
  onAddFiles?: (added: AttachmentFile[]) => void;
  onDeleteFile?: (file: AttachmentFile) => void;
  allowInlineUpload?: boolean;
  uploadFolder?: string;
  compact?: boolean;
}

export function isPreviewableFile(file: AttachmentFile): boolean {
  const lower = file.name.toLowerCase();
  return (
    file.mimeType.includes('pdf') ||
    file.mimeType.startsWith('image/') ||
    lower.endsWith('.pdf') ||
    lower.endsWith('.png') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.webp') ||
    file.mimeType.startsWith('text/') ||
    lower.endsWith('.txt')
  );
}

export function FileAttachments({
  attachments,
  onPreview,
  onAddFiles,
  onDeleteFile,
  allowInlineUpload = false,
  uploadFolder = 'documents',
  compact = false,
}: FileAttachmentsProps) {
  const { isEditingActive, uploadAttachments, removeAttachment, downloadAttachment, addToast } =
    useSite();
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const canModify = isEditingActive && allowInlineUpload;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !onAddFiles) return;
    setUploading(true);
    try {
      const created = await uploadAttachments(files, uploadFolder);
      onAddFiles(created);
      addToast(
        created.length === 1
          ? `Attached "${created[0].name}".`
          : `Attached ${created.length} files.`,
        'success'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to upload file(s).';
      addToast(msg, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = async (file: AttachmentFile) => {
    if (!onDeleteFile) return;
    await removeAttachment(file);
    onDeleteFile(file);
    addToast(`Removed "${file.name}".`, 'info');
  };

  if (attachments.length === 0 && !canModify) {
    return null;
  }

  return (
    <div className={compact ? 'mt-3 space-y-2' : 'mt-4 space-y-2.5'}>
      {attachments.length > 0 && (
        <ul className="divide-y divide-stone-200/80 border border-stone-200 rounded-lg bg-white/80">
          {attachments.map((file) => {
            const typeLabel = getFileTypeLabel(file.name, file.mimeType);
            const previewable = isPreviewableFile(file);
            return (
              <li
                key={file.id}
                className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <FileText className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-medium text-stone-900 truncate select-text">{file.name}</p>
                    <p className="text-xs text-stone-500 font-mono-tabular">
                      {typeLabel} · {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {previewable && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPreview(file);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadAttachment(file);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: 'var(--pjssm-primary)' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                  {canModify && onDeleteFile && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(file);
                      }}
                      className="inline-flex items-center justify-center p-1.5 text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                      aria-label={`Remove ${file.name}`}
                      title="Remove attachment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {canModify && onAddFiles && (
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.png,.jpg,.jpeg"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-900 bg-amber-50 hover:bg-amber-100 disabled:opacity-60 border border-amber-300 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Paperclip className="w-3.5 h-3.5" />
            {uploading ? 'Uploading...' : 'Attach PDF / Document (max 15 MB)'}
          </button>
        </div>
      )}
    </div>
  );
}

interface DrawerAttachmentEditorProps {
  attachments: AttachmentFile[];
  uploadFolder?: string;
  onAddFiles: (added: AttachmentFile[]) => void;
  onDeleteFile: (file: AttachmentFile) => void;
}

export function DrawerAttachmentEditor({
  attachments,
  uploadFolder = 'documents',
  onAddFiles,
  onDeleteFile,
}: DrawerAttachmentEditorProps) {
  const { uploadAttachments, removeAttachment, addToast } = useSite();
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const created = await uploadAttachments(files, uploadFolder);
      onAddFiles(created);
      addToast(`Attached ${created.length} file(s).`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to upload attachment.';
      addToast(msg, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-stone-700">Attached Files ({attachments.length})</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.png,.jpg,.jpeg"
          onChange={handleUpload}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-amber-900 bg-amber-50 hover:bg-amber-100 disabled:opacity-60 border border-amber-300 rounded cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          {uploading ? 'Uploading...' : 'Add Files'}
        </button>
      </div>
      {attachments.length > 0 && (
        <ul className="space-y-1.5">
          {attachments.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded text-xs"
            >
              <span className="truncate text-stone-800">
                {file.name} ({getFileTypeLabel(file.name, file.mimeType)}, {formatFileSize(file.size)})
              </span>
              <button
                type="button"
                onClick={async () => {
                  await removeAttachment(file);
                  onDeleteFile(file);
                }}
                className="text-red-700 hover:text-red-800 p-1 cursor-pointer shrink-0"
                title="Remove file"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
