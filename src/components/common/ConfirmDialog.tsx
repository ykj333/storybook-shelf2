'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, HelpCircle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export default function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = '확인',
  cancelLabel = '취소',
  variant = 'danger',
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  const isDanger = variant === 'danger';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#1F352E]/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={() => {
        if (!isLoading) onCancel();
      }}
    >
      <div
        className="w-full max-w-md bg-[#FAF7F0] border-2 border-[#1F352E] rounded-3xl shadow-[0_8px_0_#1F352E] p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          aria-label="대화상자 닫기"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white border-2 border-[#1F352E] flex items-center justify-center text-[#1F352E] hover:bg-[#FFE0DC] transition-colors disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5 pr-8">
          <div
            className={`w-11 h-11 rounded-2xl border-2 border-[#1F352E] flex items-center justify-center shrink-0 ${
              isDanger ? 'bg-[#FFE0DC] text-[#C94C3B]' : 'bg-[#FFF4C7] text-[#8C5B00]'
            }`}
          >
            {isDanger ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <HelpCircle className="w-5 h-5" />
            )}
          </div>
          <div className="space-y-1.5">
            <h3 id="confirm-dialog-title" className="text-xl font-jua text-[#1F352E] leading-snug">
              {title}
            </h3>
            <p className="text-sm font-noto text-[#52665E] leading-relaxed">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="clay-button px-4 py-2 bg-white text-[#1F352E] font-jua text-sm whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`clay-button px-5 py-2 font-jua text-sm whitespace-nowrap ${
              isDanger
                ? 'bg-[#E86A58] text-white'
                : 'bg-[#3DA882] text-white'
            }`}
          >
            {isLoading ? '처리 중...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
