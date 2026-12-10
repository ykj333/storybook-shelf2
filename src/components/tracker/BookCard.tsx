'use client';

import React, { useState } from 'react';
import { BookOpen, Calendar, Heart, MessageCircle, Sparkles } from 'lucide-react';
import { normalizeAiReadingGuide } from '@/lib/seedData';
import type { Book } from '@/types/storybook';

interface BookCardProps {
  book: Book;
  onOpenDetail: (book: Book) => void;
}

export default function BookCard({ book, onOpenDetail }: BookCardProps) {
  const [brokenCoverSrc, setBrokenCoverSrc] = useState<string | null>(null);
  const guide = normalizeAiReadingGuide(book.aiQuestions);
  const hasValidCover = Boolean(book.coverUrl && book.coverUrl !== brokenCoverSrc);

  const getStatusLabel = () => {
    switch (book.status) {
      case 'completed':
        return {
          text: '완독 했어요 🎉',
          className: 'bg-[#D5F3E6] text-[#1F352E]',
        };
      case 'reading':
        return {
          text: '읽는 중 📖',
          className: 'bg-[#DCF2F7] text-[#1F352E]',
        };
      case 'wish':
      default:
        return {
          text: '읽고 싶어요 ✨',
          className: 'bg-[#FFF4C7] text-[#1F352E]',
        };
    }
  };

  const statusInfo = getStatusLabel();

  return (
    <button
      type="button"
      onClick={() => onOpenDetail(book)}
      className="clay-card clay-card-interactive text-left p-4 flex flex-col justify-between min-h-[348px] w-full group"
    >
      <div className="space-y-3 w-full">
        {/* 책 표지 영역 */}
        <div className="w-full h-44 rounded-2xl border-2 border-[#1F352E] relative overflow-hidden bg-[#FAF7F0] flex items-center justify-center">
          {hasValidCover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={book.coverUrl}
              alt={`${book.title} 표지`}
              onError={() => setBrokenCoverSrc(book.coverUrl)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-4 text-center">
              <BookOpen className="w-10 h-10 text-[#E86A58]/60 mb-1.5" />
              <span className="text-[13px] font-jua text-[#52665E]">숲 속의 책장 🌳</span>
            </div>
          )}

          <span
            className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full border-2 border-[#1F352E] text-[12px] font-jua shadow-[0_2px_0_#1F352E] ${statusInfo.className}`}
          >
            {statusInfo.text}
          </span>
        </div>

        {/* 책 제목 · 지은이 · 하트 평점 */}
        <div className="px-0.5 space-y-1">
          <h4
            className="font-jua text-lg text-[#1F352E] truncate leading-snug"
            title={book.title}
          >
            {book.title}
          </h4>
          <p className="text-[13px] font-noto text-[#52665E] truncate">
            {book.author || '작가 미상'} 저
          </p>

          {book.status === 'completed' && (
            <div
              className="flex items-center gap-0.5 pt-0.5"
              aria-label={`선호도 ${book.rating}점`}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <Heart
                  key={star}
                  className={`w-4 h-4 ${
                    star <= book.rating
                      ? 'fill-[#E86A58] text-[#E86A58]'
                      : 'text-[#52665E]/25'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 카드 하단 날짜 & 메모 요약 */}
      <div className="w-full border-t-2 border-dashed border-[#1F352E]/15 pt-3 mt-3 flex items-center justify-between gap-2 text-[12px] font-noto text-[#52665E]">
        {book.completedDate ? (
          <div className="flex items-center gap-1 tabular-nums min-w-0">
            <Calendar className="w-3.5 h-3.5 text-[#3DA882] shrink-0" />
            <span className="truncate">{book.completedDate} 완독</span>
          </div>
        ) : book.startDate ? (
          <div className="flex items-center gap-1 tabular-nums min-w-0">
            <Calendar className="w-3.5 h-3.5 text-[#4EA5C8] shrink-0" />
            <span className="truncate">{book.startDate} 시작</span>
          </div>
        ) : (
          <span className="font-jua text-[#8C5B00]">새로운 이야기 준비</span>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          {guide && (
            <span
              className="inline-flex items-center gap-0.5 text-[12px] font-jua text-[#5E4182]"
              title="누리과정 발문 교구 있음"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>놀이</span>
            </span>
          )}
          {book.childReview && (
            <span
              className="inline-flex items-center gap-0.5 text-[12px] font-jua text-[#1F352E]"
              title="아이 말 한마디 있음"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#E86A58]" />
              <span>한마디</span>
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
