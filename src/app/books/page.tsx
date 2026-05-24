'use client';

import React, { useState } from 'react';
import { useBook, Book } from '@/context/BookContext';
import Header from '@/components/common/Header';
import BookGrid from '@/components/tracker/BookGrid';
import BookModal from '@/components/tracker/BookModal';
import { BookOpen } from 'lucide-react';

export default function BooksPage() {
  const { currentProfile, mounted } = useBook();
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleOpenAddModal = () => {
    setSelectedBook(null); // 신규 등록
    setModalOpen(true);
  };

  const handleOpenDetailModal = (book: Book) => {
    setSelectedBook(book); // 기존 도서 수정/상세조회
    setModalOpen(true);
  };

  if (!mounted) {
    return (
      <div className="flex-1 flex flex-col min-h-screen bg-brand-cream pb-12">
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-6 w-full">
          <div className="h-24 bg-white border-2 border-brand-text/10 rounded-3xl animate-pulse" />
          <div className="h-64 bg-white border-2 border-brand-text/10 rounded-3xl animate-pulse" />
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-brand-cream pb-12">
      {/* 글로벌 헤더 */}
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6 w-full">
        {/* 서재 타이틀 배너 */}
        <div className="flex items-center gap-3 border-b-2 border-dashed border-brand-text/10 pb-4">
          <div className="p-3 bg-brand-yellow border-2 border-brand-text rounded-2xl shadow-[2px_2px_0px_rgba(51,63,85,1)]">
            <BookOpen className="w-6 h-6 text-brand-text" />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-jua text-brand-text">
              {currentProfile ? `${currentProfile.name}의 책장 숲` : '우리 아이 서재'}
            </h2>
            <p className="text-xs md:text-sm font-noto text-brand-muted mt-0.5">
              아이가 지금까지 읽어온 동화책의 발자취와 소중한 감상을 모두 모아두는 곳입니다.
            </p>
          </div>
        </div>

        {/* 도서 그리드 뷰 */}
        <BookGrid
          onOpenAddModal={handleOpenAddModal}
          onOpenDetailModal={handleOpenDetailModal}
        />
      </main>

      {/* 도서 관리 모달 */}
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
