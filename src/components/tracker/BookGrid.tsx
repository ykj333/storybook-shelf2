'use client';

import React, { useState } from 'react';
import { useBook, Book } from '@/context/BookContext';
import BookCard from './BookCard';
import { Search, Plus, BookOpen, AlertCircle } from 'lucide-react';

interface BookGridProps {
  onOpenAddModal: () => void;
  onOpenDetailModal: (book: Book) => void;
}

type FilterType = 'all' | 'wish' | 'reading' | 'completed';

export default function BookGrid({ onOpenAddModal, onOpenDetailModal }: BookGridProps) {
  const { currentProfile, books } = useBook();
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!currentProfile) {
    return (
      <div className="clay-card bg-white p-12 text-center max-w-lg mx-auto">
        <AlertCircle className="w-12 h-12 text-brand-peach mx-auto mb-3 animate-bounce" />
        <h3 className="text-xl font-jua text-brand-text mb-2">선택된 아이가 없어요</h3>
        <p className="text-sm font-noto text-brand-muted">
          상단 우측의 프로필 메뉴에서 아이를 등록하거나 선택해 주세요!
        </p>
      </div>
    );
  }

  // 현재 아이의 책 필터링
  const childBooks = books.filter((b) => b.profileId === currentProfile.id);

  // 검색 및 상태 필터 결합
  const filteredBooks = childBooks.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filter === 'all' || book.status === filter;
    
    return matchesSearch && matchesFilter;
  });

  const filterTabs: { type: FilterType; label: string; bg: string }[] = [
    { type: 'all', label: '전체 책장 📚', bg: 'bg-white' },
    { type: 'wish', label: '읽고 싶어요 ✨', bg: 'bg-brand-yellow/30' },
    { type: 'reading', label: '읽는 중 📖', bg: 'bg-brand-blue/30' },
    { type: 'completed', label: '다 읽었어요! 🎉', bg: 'bg-brand-green/30' },
  ];

  return (
    <div className="space-y-6">
      
      {/* 검색창 및 필터, 추가 버튼 헤더 */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* 검색 및 필터 탭 */}
        <div className="w-full md:w-auto flex flex-wrap gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.type}
              onClick={() => setFilter(tab.type)}
              className={`px-4 py-2 border-2 border-brand-text font-jua text-sm rounded-2xl shadow-[2px_2px_0px_rgba(51,63,85,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_rgba(51,63,85,1)] active:translate-y-[2px] active:shadow-[1px_1px_0px_rgba(51,63,85,1)] transition-all ${
                filter === tab.type ? 'bg-brand-yellow font-bold translate-y-[-1px] shadow-[3px_3px_0px_rgba(51,63,85,1)]' : 'bg-white text-brand-muted hover:text-brand-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 검색창 & 추가 버튼 */}
        <div className="w-full md:w-auto flex items-center gap-3">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="책 제목, 지은이 검색..."
              className="w-full pl-9 pr-4 py-2 bg-white border-2 border-brand-text rounded-2xl font-jua text-sm text-brand-text focus:outline-none focus:bg-brand-yellow-light/20"
            />
            <Search className="w-4 h-4 text-brand-muted absolute left-3 top-3" />
          </div>

          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-peach border-2 border-brand-text text-white font-jua rounded-2xl shadow-[3px_3px_0px_rgba(51,63,85,1)] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_rgba(51,63,85,1)] active:translate-y-[2px] active:shadow-[1px_1px_0px_rgba(51,63,85,1)] transition-all text-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>새 책 등록</span>
          </button>
        </div>

      </div>

      {/* 그리드 도서 리스트 */}
      {filteredBooks.length === 0 ? (
        <div className="clay-card bg-white p-12 text-center max-w-lg mx-auto">
          <BookOpen className="w-16 h-16 text-brand-muted/40 mx-auto mb-4 animate-pulse" />
          <h3 className="text-xl font-jua text-brand-text mb-2">보여줄 책이 없어요</h3>
          <p className="text-sm font-noto text-brand-muted">
            {searchQuery
              ? '검색 결과에 맞는 동화책이 책장에 없네요. 다른 검색어를 써볼까요?'
              : '현재 서재 필터에 등록된 책이 없습니다. 재미있는 동화책을 추가해 볼까요?'}
          </p>
          <button
            onClick={onOpenAddModal}
            className="mt-6 px-5 py-2 bg-brand-yellow border-2 border-brand-text text-brand-text font-jua rounded-xl shadow-[3px_3px_0px_rgba(51,63,85,1)] hover:translate-y-[-1px] active:translate-y-[2px] transition-all inline-flex items-center gap-1.5"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>동화책 첫 권 등록하기</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onOpenDetail={onOpenDetailModal}
            />
          ))}
        </div>
      )}

    </div>
  );
}
