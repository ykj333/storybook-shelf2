'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BookOpen, ChevronRight, Plus, RefreshCw, Sparkles, TrendingUp } from 'lucide-react';
import { useBook } from '@/context/BookContext';
import { getProfileTheme } from '@/lib/themeColors';
import type { Book } from '@/types/storybook';
import Header from '@/components/common/Header';
import VoicePlayButton from '@/components/common/VoicePlayButton';
import BookTree from '@/components/dashboard/BookTree';
import QuotaBanner from '@/components/dashboard/QuotaBanner';
import BookCard from '@/components/tracker/BookCard';
import BookModal from '@/components/tracker/BookModal';

export default function HomePage() {
  const { currentProfile, books, mounted, syncError, refreshData } = useBook();
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  if (!mounted) {
    return (
      <div className="flex-1 flex flex-col min-h-dvh pb-24 md:pb-12">
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-6 w-full">
          <div className="h-28 bg-white border-2 border-[#1F352E]/15 rounded-3xl animate-pulse" />
          <div className="h-20 bg-white border-2 border-[#1F352E]/15 rounded-3xl animate-pulse" />
          <div className="h-72 bg-white border-2 border-[#1F352E]/15 rounded-3xl animate-pulse" />
        </main>
      </div>
    );
  }

  const theme = getProfileTheme(currentProfile?.color);

  const childBooks = currentProfile
    ? books.filter((b) => b.profileId === currentProfile.id)
    : [];

  const completedBooks = childBooks.filter((b) => b.status === 'completed');
  const readingBooks = childBooks.filter((b) => b.status === 'reading');
  const wishBooks = childBooks.filter((b) => b.status === 'wish');
  const favoriteCount = completedBooks.filter((b) => b.rating === 5).length;

  const recentBooks = [...childBooks]
    .sort((a, b) => {
      const dateA = a.completedDate || a.startDate || a.createdAt || '';
      const dateB = b.completedDate || b.startDate || b.createdAt || '';
      return dateB.localeCompare(dateA);
    })
    .slice(0, 4);

  const fairyTipText =
    completedBooks.length === 0
      ? '아직 열매가 없네요! 동화책을 읽고 독후감을 한 편만 기록해도 꼬마 요정이 새싹 물뿌리개를 들고 찾아올 거예요.'
      : completedBooks.length < 3
        ? '새싹이 돋아나서 신나 보여요! 매주 한 권씩 읽는 습관을 기르면 우리 아이의 지혜의 나무가 금방 튼튼하게 자라나요.'
        : completedBooks.length < 6
          ? '나무 잎새가 아주 풍성해졌어요! 아이가 직접 남긴 말 한마디는 상상력과 어휘력을 키우는 보물이 됩니다.'
          : '지혜의 나무 최고 단계를 축하해요! 성장 리포트에서 그간 아이와 나눈 감동 기록과 활동지를 인쇄해 보세요.';

  const handleOpenDetail = (book: Book) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  const handleOpenCreate = () => {
    setSelectedBook(null);
    setModalOpen(true);
  };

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

        {currentProfile ? (
          <>
            {/* 1. 상단 환영 배너 */}
            <section className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${theme.avatarBadge}`}
                  >
                    {currentProfile.avatar}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-jua text-[#1F352E] leading-snug">
                    반가워요,{' '}
                    <span className={theme.highlightText}>{currentProfile.name}</span>의
                    꿈나무 서재에 오신 걸 환영해요!
                  </h1>
                </div>
                <p className="text-sm font-noto text-[#52665E] sm:pl-13">
                  {currentProfile.ageGroup} · {currentProfile.className} | 오늘도 그림책을 읽고
                  지혜의 나무에 물을 주어 볼까요? 💧
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="clay-button px-4 py-2 bg-[#E86A58] text-white font-jua text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>새 책 등록</span>
                </button>
                <Link
                  href="/books"
                  className="clay-button px-4 py-2 bg-[#F4B942] text-[#1F352E] font-jua text-sm inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <span>책장 전체보기</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </section>

            {/* 2. 오늘의 무료 AI 쿼터 & 모델 안내 */}
            <QuotaBanner />

            {/* 3. 지혜의 독서 나무 */}
            <BookTree />

            {/* 4. 독서 성장 지표 + 최근 서재 소식 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* 왼쪽: 독서 통계 지표 + 독서 요정 한마디 */}
              <section className="lg:col-span-5 space-y-5">
                <h2 className="text-xl font-jua text-[#1F352E] flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#3DA882]" />
                  <span>독서 성장 지표</span>
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <div className="clay-card bg-[#D5F3E6]/75 p-4 flex flex-col justify-between min-h-[124px]">
                    <span className="text-2xl" aria-hidden="true">
                      🏆
                    </span>
                    <div className="mt-3">
                      <span className="text-2xl font-jua text-[#1F352E] tabular-nums">
                        {completedBooks.length}권
                      </span>
                      <p className="text-[13px] font-jua text-[#52665E] mt-0.5">
                        자라난 책 열매
                      </p>
                    </div>
                  </div>

                  <div className="clay-card bg-[#DCF2F7]/75 p-4 flex flex-col justify-between min-h-[124px]">
                    <span className="text-2xl" aria-hidden="true">
                      📖
                    </span>
                    <div className="mt-3">
                      <span className="text-2xl font-jua text-[#1F352E] tabular-nums">
                        {readingBooks.length}권
                      </span>
                      <p className="text-[13px] font-jua text-[#52665E] mt-0.5">
                        지금 읽는 중
                      </p>
                    </div>
                  </div>

                  <div className="clay-card bg-[#FFF4C7]/80 p-4 flex flex-col justify-between min-h-[124px]">
                    <span className="text-2xl" aria-hidden="true">
                      ✨
                    </span>
                    <div className="mt-3">
                      <span className="text-2xl font-jua text-[#1F352E] tabular-nums">
                        {wishBooks.length}권
                      </span>
                      <p className="text-[13px] font-jua text-[#52665E] mt-0.5">
                        읽고 싶은 책
                      </p>
                    </div>
                  </div>

                  <div className="clay-card bg-[#FFE0DC]/75 p-4 flex flex-col justify-between min-h-[124px]">
                    <span className="text-2xl" aria-hidden="true">
                      💖
                    </span>
                    <div className="mt-3">
                      <span className="text-2xl font-jua text-[#1F352E] tabular-nums">
                        {favoriteCount}권
                      </span>
                      <p className="text-[13px] font-jua text-[#52665E] mt-0.5">
                        가장 사랑한 책
                      </p>
                    </div>
                  </div>
                </div>

                {/* 독서 요정 칭찬 카드 */}
                <div className="clay-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-jua text-base text-[#1F352E] flex items-center gap-1.5">
                      <Sparkles className={`w-4 h-4 ${theme.highlightText}`} />
                      <span>독서 요정의 칭찬 한마디</span>
                    </h3>
                    <VoicePlayButton
                      text={fairyTipText}
                      voice="Kore"
                      style="다정하고 격려하는 유치원 선생님 톤"
                      playKey={`home-fairy-${currentProfile.id}`}
                      label="요정 말 듣기"
                    />
                  </div>
                  <p className="text-sm font-noto text-[#52665E] leading-relaxed">
                    {fairyTipText}
                  </p>
                </div>
              </section>

              {/* 오른쪽: 최근 서재 소식 */}
              <section className="lg:col-span-7 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-jua text-[#1F352E] flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#E86A58]" />
                    <span>최근 서재 소식</span>
                  </h2>
                  {childBooks.length > 4 && (
                    <Link
                      href="/books"
                      className="text-sm font-jua text-[#52665E] hover:text-[#1F352E] whitespace-nowrap"
                    >
                      전체 서재가기 →
                    </Link>
                  )}
                </div>

                {recentBooks.length === 0 ? (
                  <div className="clay-card p-10 text-center min-h-[340px] flex flex-col items-center justify-center space-y-4">
                    <BookOpen className="w-14 h-14 text-[#52665E]/35" />
                    <div className="space-y-1.5">
                      <h3 className="text-xl font-jua text-[#1F352E]">
                        책장이 아직 비어 있어요
                      </h3>
                      <p className="text-sm font-noto text-[#52665E] max-w-xs mx-auto leading-relaxed">
                        아이가 읽고 싶어 하거나 최근 읽은 동화책을 첫 권으로 등록해 보세요.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenCreate}
                      className="clay-button px-5 py-2.5 bg-[#E86A58] text-white font-jua text-sm inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      <span>첫 동화책 등록하기</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {recentBooks.map((book) => (
                      <BookCard
                        key={book.id}
                        book={book}
                        onOpenDetail={handleOpenDetail}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        ) : (
          <section className="clay-card max-w-2xl mx-auto p-8 sm:p-10 text-center space-y-5 mt-6">
            <span className="text-6xl block" aria-hidden="true">
              🌱
            </span>
            <h1 className="text-2xl sm:text-3xl font-jua text-[#1F352E] leading-snug">
              우리 아이 그림 동화책 숲에 오신 것을 환영합니다!
            </h1>
            <p className="text-sm sm:text-base font-noto text-[#52665E] max-w-md mx-auto leading-relaxed">
              자녀별 독서 서재를 만들고, AI 그림책 표지와 한국어 동화 낭독, 누리과정 놀이
              발문까지 함께 기록해 보세요.
            </p>
            <p className="text-sm font-jua text-[#C94C3B]">
              오른쪽 상단의 [아이 프로필 등록]을 눌러 첫 아이를 등록해 주세요.
            </p>
          </section>
        )}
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
