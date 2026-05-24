'use client';

import React from 'react';
import { Book } from '@/context/BookContext';
import { Heart, Calendar, BookOpen, Star } from 'lucide-react';
import Image from 'next/image';

interface BookCardProps {
  book: Book;
  onOpenDetail: (book: Book) => void;
}

export default function BookCard({ book, onOpenDetail }: BookCardProps) {
  
  // 상태별 스타일 매핑
  const getStatusBadge = () => {
    switch (book.status) {
      case 'completed':
        return (
          <span className="px-3 py-1 bg-brand-green border-2 border-brand-text text-xs text-brand-text rounded-full font-jua shadow-[1px_1px_0px_rgba(51,63,85,1)]">
            완독 했어요! 🎉
          </span>
        );
      case 'reading':
        return (
          <span className="px-3 py-1 bg-brand-blue border-2 border-brand-text text-xs text-brand-text rounded-full font-jua shadow-[1px_1px_0px_rgba(51,63,85,1)] animate-pulse">
            읽는 중 📖
          </span>
        );
      case 'wish':
        return (
          <span className="px-3 py-1 bg-brand-yellow border-2 border-brand-text text-xs text-brand-text rounded-full font-jua shadow-[1px_1px_0px_rgba(51,63,85,1)]">
            읽고 싶어요 ✨
          </span>
        );
      default:
        return null;
    }
  };

  // 평점 하트 렌더링
  const renderHearts = () => {
    if (book.status !== 'completed') return null;
    return (
      <div className="flex items-center gap-0.5 mt-1 text-brand-peach">
        {[1, 2, 3, 4, 5].map((star) => (
          <Heart
            key={star}
            className={`w-4 h-4 ${star <= book.rating ? 'fill-brand-peach text-brand-peach' : 'text-brand-muted/30'}`}
          />
        ))}
      </div>
    );
  };

  return (
    <div
      onClick={() => onOpenDetail(book)}
      className="clay-card bg-white p-4 cursor-pointer flex flex-col justify-between h-[360px] animate-in fade-in zoom-in-95 duration-200"
    >
      <div className="space-y-3">
        {/* 책 표지 이미지 영역 */}
        <div className="w-full h-44 rounded-2xl border-2 border-brand-text relative overflow-hidden bg-brand-cream flex items-center justify-center group shadow-inner">
          {book.coverUrl ? (
            <Image
              src={book.coverUrl}
              alt={book.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            // 표지가 없을 때 귀여운 대체 일러스트
            <div className="flex flex-col items-center justify-center p-4 text-center">
              <BookOpen className="w-12 h-12 text-brand-peach/40 mb-1 animate-bounce" />
              <span className="text-xs font-jua text-brand-muted">숲 속의 책장 🌳</span>
            </div>
          )}
          
          {/* 상태 배지 */}
          <div className="absolute top-2 left-2 z-10">
            {getStatusBadge()}
          </div>
        </div>

        {/* 책 세부 정보 */}
        <div className="px-1">
          <h4 className="font-jua text-base text-brand-text truncate leading-snug" title={book.title}>
            {book.title}
          </h4>
          <p className="text-xs font-noto text-brand-muted mt-0.5 truncate">
            {book.author} 저
          </p>
          {renderHearts()}
        </div>
      </div>

      {/* 카드 꼬리말 - 일자 표시 또는 아이의 한마디 팁 */}
      <div className="border-t-2 border-dashed border-brand-text/10 pt-3 mt-3 flex items-center justify-between text-[11px] font-noto text-brand-muted">
        {book.completedDate ? (
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-brand-green" />
            <span>{book.completedDate} 완독</span>
          </div>
        ) : book.startDate ? (
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-brand-blue" />
            <span>{book.startDate} 시작</span>
          </div>
        ) : (
          <span className="text-brand-yellow font-jua">새로운 이야기 도전!</span>
        )}

        {book.childReview && (
          <span className="px-2 py-0.5 bg-brand-yellow-light text-brand-text font-jua rounded-lg border border-brand-text/10 max-w-[120px] truncate">
            💬 말한마디 있음
          </span>
        )}
      </div>
    </div>
  );
}
