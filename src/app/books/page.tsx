'use client';

import React, { useState } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';
import { useBook } from '@/context/BookContext';
import { getProfileTheme } from '@/lib/themeColors';
import type { Book } from '@/types/storybook';
import Header from '@/components/common/Header';
import QuotaBanner from '@/components/dashboard/QuotaBanner';
import BookGrid from '@/components/tracker/BookGrid';
import BookModal from '@/components/tracker/BookModal';

export default function BooksPage() {
  const { currentProfile, mounted, syncError, refreshData } = useBook();
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleOpenAddModal = () => {
    setSelectedBook(null);
    setModalOpen(true);
  };

  const handleOpenDetailModal = (book: Book) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  if (!mounted) {
    return (
      <div className="flex-1 flex flex-col min-h-dvh pb-24 md:pb-12">
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-6 w-full">
          <div className="h-24 bg-white border-2 border-[#1F352E]/15 rounded-3xl animate-pulse" />
          <div className="h-64 bg-white border-2 border-[#1F352E]/15 rounded-3xl animate-pulse" />
        </main>
      </div>
    );
  }

  const theme = getProfileTheme(currentProfile?.color);

  return (
    <div className="flex-1 flex flex-col min-h-dvh pb-24 md:pb-12">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6 w-full">
        {syncError && (
          <div className="clay-card px-5 py-3.5 bg-[#FFE0DC] flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-noto text-[#8F281C]">{syncError}</p>
            <button
              type="button"
              onClick={() => void refreshData()}
              className="clay-button px-3 py-1.5 bg-white text-[#1F352E] font-jua text-[13px] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>다시 불러오기</span>
            </button>
          </div>
        )}

        <section className="flex items-center gap-3.5 pb-4 border-b-2 border-dashed border-[#1F352E]/15">
          <div
            className={`w-12 h-12 rounded-2xl border-2 border-[#1F352E] shadow-[0_3px_0_#1F352E] flex items-center justify-center shrink-0 ${theme.bgSoft}`}
          >
            <BookOpen className="w-6 h-6 text-[#1F352E]" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl md:text-3xl font-jua text-[#1F352E] leading-tight">
              {currentProfile ? (
                <>
                  <span className={theme.highlightText}>{currentProfile.name}</span>의 책장 숲
                </>
              ) : (
                '우리 아이 서재'
              )}
            </h1>
            <p className="text-sm font-noto text-[#52665E] mt-0.5">
              아이가 읽어온 동화책과 AI 표지 일러스트, 생생한 감상을 한눈에 모아두는 서재예요.
            </p>
          </div>
        </section>

        <QuotaBanner />

        <BookGrid
          onOpenAddModal={handleOpenAddModal}
          onOpenDetailModal={handleOpenDetailModal}
        />
      </main>

      <BookModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedBook(null);
        }}
        selectedBook={selectedBook}
      />
    </div>
  );
}
