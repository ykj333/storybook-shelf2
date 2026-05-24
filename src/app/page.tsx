'use client';

import React, { useState } from 'react';
import { useBook, Book } from '@/context/BookContext';
import Header from '@/components/common/Header';
import BookTree from '@/components/dashboard/BookTree';
import BookCard from '@/components/tracker/BookCard';
import BookModal from '@/components/tracker/BookModal';
import Link from 'next/link';
import { BookOpen, Award, Heart, ChevronRight, Sparkles, TrendingUp } from 'lucide-react';

export default function Home() {
  const { currentProfile, books, mounted } = useBook();
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // 마운트 전 SSR 하이드레이션 오류 방지용 스켈레톤
  if (!mounted) {
    return (
      <div className="flex-1 flex flex-col min-h-screen bg-brand-cream pb-12">
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-8 w-full">
          <div className="h-28 bg-white border-2 border-brand-text/10 rounded-3xl animate-pulse" />
          <div className="h-72 bg-white border-2 border-brand-text/10 rounded-3xl animate-pulse" />
        </main>
      </div>
    );
  }

  // 현재 아이의 책 필터링
  const childBooks = currentProfile
    ? books.filter((b) => b.profileId === currentProfile.id)
    : [];

  const completedBooks = childBooks.filter((b) => b.status === 'completed');
  const readingBooks = childBooks.filter((b) => b.status === 'reading');
  const wishBooks = childBooks.filter((b) => b.status === 'wish');

  // 최근 읽기 시작했거나 읽은 책 4권 요약
  const recentBooks = [...childBooks]
    .sort((a, b) => {
      const dateA = a.completedDate || a.startDate || '';
      const dateB = b.completedDate || b.startDate || '';
      return dateB.localeCompare(dateA);
    })
    .slice(0, 4);

  const handleOpenDetail = (book: Book) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  // 아바타 색상 매핑
  const getColorClass = (color: string) => {
    switch (color) {
      case 'brand-peach': return 'bg-brand-peach text-white';
      case 'brand-blue': return 'bg-brand-blue text-white';
      case 'brand-green': return 'bg-brand-green text-white';
      case 'brand-purple': return 'bg-brand-purple text-white';
      case 'brand-yellow': return 'bg-brand-yellow text-brand-text';
      default: return 'bg-brand-peach';
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-brand-cream pb-12">
      {/* 글로벌 헤더 */}
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-8 w-full">
        {currentProfile ? (
          <>
            {/* 1. 상단 환영 영역 */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border-2 border-brand-text p-6 rounded-3xl shadow-[4px_4px_0px_rgba(51,63,85,1)]">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-base ${getColorClass(currentProfile.color)}`}>
                    {currentProfile.avatar}
                  </span>
                  <h2 className="text-xl md:text-2xl font-jua text-brand-text">
                    반가워요, <span className="text-brand-peach">{currentProfile.name}</span>의 꿈나무 서재에 오신 걸 환영해요!
                  </h2>
                </div>
                <p className="text-sm font-noto text-brand-muted pl-10">
                  오늘도 동화책을 읽고 상상력의 나무에 물을 가득 주어볼까요? 💧
                </p>
              </div>
              
              <Link
                href="/books"
                className="self-start sm:self-center flex items-center gap-1.5 px-4 py-2 bg-brand-yellow border-2 border-brand-text text-brand-text font-jua rounded-2xl shadow-[3px_3px_0px_rgba(51,63,85,1)] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_rgba(51,63,85,1)] active:translate-y-[2px] transition-all text-sm shrink-0"
              >
                <span>책장 전체보기</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 2. 핵심 비주얼: 독서 나무 (BookTree) */}
            <BookTree />

            {/* 3. 독서 성장 지표 & 최근 도서 2컬럼 레이아웃 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* 왼쪽: 독서 통계 지표 카드들 (5 col) */}
              <div className="lg:col-span-5 space-y-6">
                <h3 className="text-xl font-jua text-brand-text flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-brand-green" />
                  독서 성장 지표
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  {/* 통계 1: 완독 수 */}
                  <div className="clay-card bg-brand-green-light/40 p-4 flex flex-col justify-between">
                    <span className="text-2xl">🏆</span>
                    <div className="mt-4">
                      <span className="text-2xl font-jua text-brand-text">{completedBooks.length}권</span>
                      <p className="text-xs font-jua text-brand-muted mt-0.5">자라난 책 열매 수</p>
                    </div>
                  </div>

                  {/* 통계 2: 읽는 중 수 */}
                  <div className="clay-card bg-brand-blue-light/40 p-4 flex flex-col justify-between">
                    <span className="text-2xl">📖</span>
                    <div className="mt-4">
                      <span className="text-2xl font-jua text-brand-text">{readingBooks.length}권</span>
                      <p className="text-xs font-jua text-brand-muted mt-0.5">지금 탐험 중인 책</p>
                    </div>
                  </div>

                  {/* 통계 3: 위시리스트 수 */}
                  <div className="clay-card bg-brand-yellow-light p-4 flex flex-col justify-between">
                    <span className="text-2xl">✨</span>
                    <div className="mt-4">
                      <span className="text-2xl font-jua text-brand-text">{wishBooks.length}권</span>
                      <p className="text-xs font-jua text-brand-muted mt-0.5">읽어보고 싶어요</p>
                    </div>
                  </div>

                  {/* 통계 4: 베스트 평점 도서 수 */}
                  <div className="clay-card bg-brand-peach-light/40 p-4 flex flex-col justify-between">
                    <span className="text-2xl">💖</span>
                    <div className="mt-4">
                      <span className="text-2xl font-jua text-brand-text">
                        {completedBooks.filter((b) => b.rating === 5).length}권
                      </span>
                      <p className="text-xs font-jua text-brand-muted mt-0.5">가장 사랑한 책(하트5)</p>
                    </div>
                  </div>
                </div>

                {/* 독서 요정 팁 상자 */}
                <div className="clay-card bg-white p-4 relative overflow-hidden">
                  <div className="absolute right-[-10px] bottom-[-10px] opacity-10 text-6xl">🧚‍♀️</div>
                  <h4 className="font-jua text-sm text-brand-peach flex items-center gap-1 mb-1.5">
                    <Sparkles className="w-4 h-4" />
                    독서 요정의 칭찬 한마디
                  </h4>
                  <p className="text-xs font-noto text-brand-muted leading-relaxed">
                    {completedBooks.length === 0 ? (
                      '아직 열매가 없네요! 책을 읽고 독후감을 1개만 적어도 꼬마 요정이 새싹 물뿌리개를 들고 찾아올 거예요.'
                    ) : completedBooks.length < 3 ? (
                      '새싹이 돋아나서 신나 보여요! 매주 1권씩 읽는 습관을 기르면 꿈나무가 금방 튼튼하게 자라납니다.'
                    ) : completedBooks.length < 6 ? (
                      '나무 잎새가 아주 멋져졌어요! 아이가 직접 남긴 "말 한마디" 독후감은 자녀의 논리력과 감수성 발달에 아주 좋아요.'
                    ) : (
                      '지혜의 나무 최고 레벨을 축하해요! 이제 정기 리포트 탭에서 그간 아이와 교감하며 기록했던 감동 소감들을 모아보세요.'
                    )}
                  </p>
                </div>
              </div>

              {/* 오른쪽: 최근 읽은 책 요약 (7 col) */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-jua text-brand-text flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-brand-peach" />
                    최근 서재 소식
                  </h3>
                  {childBooks.length > 4 && (
                    <Link href="/books" className="text-xs font-jua text-brand-muted hover:text-brand-text">
                      전체 서재가기 →
                    </Link>
                  )}
                </div>

                {recentBooks.length === 0 ? (
                  <div className="clay-card bg-white p-12 text-center h-[380px] flex flex-col items-center justify-center">
                    <BookOpen className="w-16 h-16 text-brand-muted/30 mb-3 animate-pulse" />
                    <h4 className="text-lg font-jua text-brand-text mb-1">책장이 텅 비어있어요</h4>
                    <p className="text-xs font-noto text-brand-muted max-w-xs leading-normal">
                      아직 등록된 책이 없네요. 서재 탭으로 이동해 아이가 읽고 싶어 하거나 최근 읽은 동화책을 첫 권으로 올려주세요!
                    </p>
                    <Link
                      href="/books"
                      className="mt-6 px-5 py-2 bg-brand-peach border-2 border-brand-text text-white font-jua rounded-xl shadow-[3px_3px_0px_rgba(51,63,85,1)] hover:translate-y-[-1px] transition-all text-xs"
                    >
                      첫 동화책 등록하기
                    </Link>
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
              </div>

            </div>
          </>
        ) : (
          // 자녀 프로필이 하나도 생성되지 않은 완전 초기 세팅 웰컴 뷰
          <div className="clay-card bg-white max-w-2xl mx-auto p-8 md:p-12 text-center space-y-6 mt-12">
            <span className="text-7xl animate-bounce block">🌱</span>
            <h2 className="text-3xl font-jua text-brand-text leading-snug">
              우리 아이 그림 동화책 숲에<br />오신 것을 환영합니다!
            </h2>
            <p className="text-sm md:text-base font-noto text-brand-muted max-w-md mx-auto leading-relaxed">
              아이그림책 숲은 동화책 독서 기록기입니다. 자녀별 프로필을 등록하여 독서 진행 상태를 추적하고, 아이가 책을 읽을 때마다 성장하는 예쁜 지혜의 나무를 가꿀 수 있습니다.
            </p>
            
            <div className="bg-brand-yellow-light/50 border-2 border-brand-yellow p-4 rounded-2xl max-w-md mx-auto text-left space-y-2">
              <h4 className="font-jua text-sm text-brand-text">✨ 준비된 특화 기능</h4>
              <ul className="text-xs font-noto text-brand-muted space-y-1.5 list-disc list-inside">
                <li>완독 책 권수에 따라 씨앗에서 별나무로 성장하는 비주얼 가드닝</li>
                <li>자녀가 읽은 후 남긴 생생한 감동의 한마디 기록 보존판</li>
                <li>자녀가 여러 명이라도 각각 서재를 완벽히 관리할 수 있는 멀티 프로필</li>
                <li>한눈에 확인하는 월간 독서 성장 분석 리포트 & 레벨 배지</li>
              </ul>
            </div>

            <p className="text-sm font-jua text-brand-peach animate-pulse">
              시작하려면 상단 우측의 [아이 프로필 등록]을 클릭해 첫 아이를 등록해 주세요!
            </p>
          </div>
        )}
      </main>

      {/* 디테일 조회 및 수정 모달 */}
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
