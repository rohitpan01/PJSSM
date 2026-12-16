import React, { useEffect, useRef, useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';

interface EditableTextProps {
  value: string;
  onSave: (nextValue: string) => void;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div' | 'blockquote';
  className?: string;
  multiline?: boolean;
  placeholder?: string;
  label?: string;
}

export function EditableText({
  value,
  onSave,
  as = 'span',
  className = '',
  multiline = false,
  placeholder = 'Enter text...',
  label,
}: EditableTextProps) {
  const { isEditingActive, addToast } = useSite();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (!isEditingActive) {
      setEditing(false);
    }
  }, [isEditingActive]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed !== value) {
      onSave(trimmed || value);
      addToast('Text updated and saved.', 'success');
    }
    setEditing(false);
  };

  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  // Strict read-only mode for visitors, parents, students, and preview mode:
  // Zero edit icons, buttons, or interactive edit wrappers in the DOM.
  if (!isEditingActive) {
    const Tag = as;
    return <Tag className={`select-text ${className}`}>{value}</Tag>;
  }

  if (editing) {
    return (
      <span
        className="inline-flex flex-col gap-2 w-full max-w-full align-top bg-white text-stone-900 p-2.5 rounded-lg border border-amber-500 shadow-md z-20 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {label && (
          <span className="text-[11px] font-medium text-stone-500">{label}</span>
        )}
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                cancel();
              } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                commit();
              }
            }}
            rows={Math.min(8, Math.max(3, Math.ceil(draft.length / 65)))}
            placeholder={placeholder}
            className="w-full text-sm leading-relaxed text-stone-900 bg-stone-50 border border-stone-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commit();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                cancel();
              }
            }}
            placeholder={placeholder}
            className="w-full text-sm text-stone-900 bg-stone-50 border border-stone-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        )}
        <span className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={cancel}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Cancel
          </button>
          <button
            type="button"
            onClick={commit}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 rounded transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Save
          </button>
        </span>
      </span>
    );
  }

  const Tag = as;
  return (
    <Tag
      onClick={(e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setEditing(true);
      }}
      title={label ? `Click to edit: ${label}` : 'Click to edit text'}
      className={`group/edit relative inline-block cursor-pointer rounded outline-1 outline-dashed outline-amber-500/40 hover:outline-amber-600 hover:bg-amber-500/10 transition-colors px-0.5 -mx-0.5 ${className}`}
    >
      {value || placeholder}
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center ml-1.5 align-middle opacity-60 group-hover/edit:opacity-100 text-amber-600"
      >
        <Pencil className="w-3.5 h-3.5" />
      </span>
    </Tag>
  );
}
