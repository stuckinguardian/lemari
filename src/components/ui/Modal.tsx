import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidthClass = 'max-w-lg',
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-lemari-text/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lemari-modal-title"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} bg-lemari-surface border border-lemari-border rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-lemari-border">
          <div>
            <h2
              id="lemari-modal-title"
              className="font-serif text-lg sm:text-xl font-semibold text-lemari-text"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-sm text-lemari-muted">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="p-1.5 rounded-lg text-lemari-muted hover:text-lemari-text hover:bg-lemari-bg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 max-h-[75vh] overflow-y-auto">{children}</div>

        {footer ? (
          <div className="px-5 py-3.5 bg-lemari-bg border-t border-lemari-border flex flex-wrap items-center justify-end gap-2">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
