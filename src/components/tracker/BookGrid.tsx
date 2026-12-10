'use client';

import React, { useState } from 'react';
import { AlertCircle, BookOpen, Plus, Search } from 'lucide-react';
import { useBook } from '@/context/BookContext';
import type { Book, BookStatus } from '@/types/storybook';
import BookCard from '@/components/tracker/BookCard';

interface BookGridProps {
  onOpenAddModal: () => void;
  onOpenDetailModal: (book: Book) => void;
}

type FilterType = 'all' | BookStatus;

export default function BookGrid({
  onOpenAddModal,
  onOpenDetailModal,
}: BookGridProps) {
  const { currentProfile, books } = useBook();
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!currentProfile) {
    return (
      <div className="clay-card p-10 text-center max-w-lg mx-auto">
        <AlertCircle className="w-12 h-12 text-[#E86A58] mx-auto mb-3" />
        <h3 className="text-xl font-jua text-[#1F352E] mb-2">선택된 아이가 없어요</h3>
        <p className="text-sm font-noto text-[#52665E]">
          상단 오른쪽 프로필 메뉴에서 아이를 먼저 등록하거나 선택해 주세요.
        </p>
      </div>
    );
  }

  const childBooks = books.filter((b) => b.profileId === currentProfile.id);

  const counts: Record<FilterType, number> = {
    all: childBooks.length,
    wish: childBooks.filter((b) => b.status === 'wish').length,
    reading: childBooks.filter((b) => b.status === 'reading').length,
    completed: childBooks.filter((b) => b.status === 'completed').length,
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredBooks = childBooks.filter((book) => {
    const matchesSearch =
      !normalizedQuery ||
      book.title.toLowerCase().includes(normalizedQuery) ||
      book.author.toLowerCase().includes(normalizedQuery);
    const matchesFilter = filter === 'all' || book.status === filter;
    return matchesSearch && matchesFilter;
  });

  const filterTabs: { type: FilterType; label: string }[] = [
    { type: 'all', label: '전체 책장' },
    { type: 'wish', label: '읽고 싶어요' },
    { type: 'reading', label: '읽는 중' },
    { type: 'completed', label: '다 읽었어요' },
  ];

  return (
    <div className="space-y-6">
      {/* 필터 세그먼트 + 검색 + 새 책 등록 */}
      <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div
          role="tablist"
          aria-label="독서 상태 필터"
          className="flex flex-wrap items-center gap-2"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.type;
            return (
              <button
                key={tab.type}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.type)}
                className={`clay-button px-3.5 py-2 font-jua text-sm whitespace-nowrap inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#F4B942] text-[#1F352E]'
                    : 'bg-white text-[#52665E] hover:text-[#1F352E]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums text-[13px] opacity-85">
                  {counts[tab.type]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#52665E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="책 제목, 지은이 검색..."
              aria-label="책 제목 또는 지은이 검색"
              className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-[#1F352E] rounded-2xl font-noto text-sm text-[#1F352E] placeholder:text-[#52665E]/70 focus:outline-none focus:bg-[#FFF9E6]"
            />
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="clay-button px-4 py-2.5 bg-[#E86A58] text-white font-jua text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>새 책 등록</span>
          </button>
        </div>
      </div>

      {/* 도서 카드 그리드 */}
      {filteredBooks.length === 0 ? (
        <div className="clay-card p-10 sm:p-12 text-center max-w-lg mx-auto space-y-4">
          <BookOpen className="w-14 h-14 text-[#52665E]/40 mx-auto" />
          <div className="space-y-1.5">
            <h3 className="text-xl font-jua text-[#1F352E]">보여줄 책이 없어요</h3>
            <p className="text-sm font-noto text-[#52665E] leading-relaxed">
              {searchQuery
                ? '검색 조건에 맞는 동화책이 책장에 없어요. 다른 검색어로 찾아볼까요?'
                : '이 책장에는 아직 등록된 그림책이 없어요. 첫 동화책을 올려보세요.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="clay-button px-5 py-2.5 bg-[#F4B942] text-[#1F352E] font-jua text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>동화책 등록하기</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredBooks.map((book) => (
            <BookCard key={book.id} book={book} onOpenDetail={onOpenDetailModal} />
          ))}
        </div>
      )}
    </div>
  );
}
