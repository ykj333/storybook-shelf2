'use client';

import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Eye,
  Heart,
  Printer,
  Sparkles,
} from 'lucide-react';
import Header from '@/components/common/Header';
import MonthlyTrendChart from '@/components/report/MonthlyTrendChart';
import BadgeShowcase from '@/components/report/BadgeShowcase';
import ThoughtCollage from '@/components/report/ThoughtCollage';
import PrintableActivitySheet, {
  getTreeStageInfo,
} from '@/components/report/PrintableActivitySheet';
import { useBook } from '@/context/BookContext';
import { getProfileTheme } from '@/lib/themeColors';

export default function ReportPage() {
  const { currentProfile, books, mounted, loading } = useBook();
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  if (!mounted || (loading && !currentProfile)) {
    return (
      <div className="flex-1 flex flex-col min-h-dvh pb-24 md:pb-12">
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-6 w-full">
          <div className="h-24 clay-card opacity-70 animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 h-72 clay-card opacity-70 animate-pulse" />
            <div className="lg:col-span-8 h-72 clay-card opacity-70 animate-pulse" />
          </div>
          <div className="h-56 clay-card opacity-70 animate-pulse" />
        </main>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="flex-1 flex flex-col min-h-dvh pb-24 md:pb-12">
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-12 w-full text-center">
          <div className="clay-card p-10 sm:p-12 max-w-lg mx-auto">
            <Award className="w-14 h-14 text-[#E86A58] mx-auto mb-3" />
            <h1 className="text-2xl font-jua text-[#1F352E] mb-2">
              선택된 아이가 없어요
            </h1>
            <p className="text-sm font-noto text-[#52665E] leading-relaxed">
              상단 우측의 아이 프로필 메뉴에서 우리 아이를 등록하거나 선택해 주세요.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const theme = getProfileTheme(currentProfile.color);
  const childBooks = books.filter((b) => b.profileId === currentProfile.id);
  const completedBooks = childBooks.filter((b) => b.status === 'completed');
  const childReviews = childBooks.filter(
    (b) => typeof b.childReview === 'string' && b.childReview.trim().length > 0
  );
  const ratedCompletedBooks = completedBooks.filter((b) => b.rating > 0);
  const hasRating =
    completedBooks.length > 0 && ratedCompletedBooks.length > 0;
  const averageRating = hasRating
    ? (
        ratedCompletedBooks.reduce((acc, curr) => acc + curr.rating, 0) /
        ratedCompletedBooks.length
      ).toFixed(1)
    : null;
  const treeStage = getTreeStageInfo(completedBooks.length);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-dvh pb-24 md:pb-12 print:pb-0">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-6 md:py-8 w-full space-y-8 print:py-0 print:px-0">
        {/* 화면용 리포트 콘텐츠 (인쇄 시 숨기고 PrintableActivitySheet만 출력) */}
        <div className="space-y-8 print:hidden">
          {/* 리포트 상단 헤더 & 교구 활동지 인쇄 액션 */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-2 border-dashed border-[#1F352E]/15 pb-5">
            <div className="flex items-start sm:items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl border-2 border-[#1F352E] shadow-[0_3px_0_#1F352E] flex items-center justify-center shrink-0 ${theme.bgSoft}`}
              >
                <BarChart3 className="w-6 h-6 text-[#1F352E]" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-jua text-[#1F352E] leading-tight">
                  <span className={theme.highlightText}>
                    {currentProfile.name}
                  </span>
                  의 꿈나무 성장 리포트
                </h1>
                <p className="text-xs md:text-sm font-noto text-[#52665E] mt-1">
                  {currentProfile.ageGroup} · {currentProfile.className} ·{' '}
                  {treeStage.emoji} {treeStage.stageName}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowPrintPreview((prev) => !prev)}
                aria-expanded={showPrintPreview}
                className="clay-button px-4 py-2.5 bg-white text-[#1F352E] text-sm font-jua flex items-center gap-1.5 whitespace-nowrap"
              >
                <Eye className="w-4 h-4 text-[#4EA5C8] shrink-0" />
                <span>
                  {showPrintPreview ? '활동지 미리보기 닫기' : '활동지 미리보기'}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="clay-button px-4 py-2.5 bg-[#F4B942] text-[#1F352E] text-sm font-jua flex items-center gap-1.5 whitespace-nowrap"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>교구 활동지 인쇄하기</span>
              </button>
            </div>
          </div>

          {/* 1. 성장 하이라이트 & 최근 6개월 완독 차트 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* 1-1. 성장 하이라이트 요약 카드 */}
            <section
              aria-labelledby="growth-highlights-heading"
              className="lg:col-span-4 clay-card p-6 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <h2
                  id="growth-highlights-heading"
                  className="text-lg md:text-xl font-jua text-[#1F352E] border-b-2 border-dashed border-[#1F352E]/15 pb-3 flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5 text-[#F4B942] shrink-0" />
                  <span>성장 하이라이트</span>
                </h2>

                <dl className="space-y-3 font-noto text-sm">
                  <div className="flex items-center justify-between gap-2 py-1">
                    <dt className="text-[#52665E]">총 독서 모험량</dt>
                    <dd className="font-jua text-base text-[#1F352E] tabular-nums">
                      {childBooks.length}권
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1">
                    <dt className="text-[#52665E]">달콤한 완독 열매 수</dt>
                    <dd className="font-jua text-base text-[#1F6E52] tabular-nums">
                      {completedBooks.length}권
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1">
                    <dt className="text-[#52665E]">평균 하트 선호도</dt>
                    <dd className="font-jua text-base flex items-center gap-1.5 tabular-nums">
                      <Heart
                        className={`w-4 h-4 shrink-0 ${
                          hasRating
                            ? 'text-[#E86A58] fill-[#E86A58]'
                            : 'text-[#52665E]/40'
                        }`}
                      />
                      {averageRating !== null ? (
                        <span className="text-[#B54132]">
                          {averageRating} / 5.0
                        </span>
                      ) : (
                        <span className="text-sm text-[#52665E]">
                          기록된 평점 없음
                        </span>
                      )}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1">
                    <dt className="text-[#52665E]">남겨진 말 한마디 수</dt>
                    <dd className="font-jua text-base text-[#5E4182] tabular-nums">
                      {childReviews.length}개
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1">
                    <dt className="text-[#52665E]">독서 나무 단계</dt>
                    <dd className="font-jua text-sm text-[#1F352E] whitespace-nowrap">
                      {treeStage.emoji} {treeStage.stageName}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="bg-[#FAF7F0] border-2 border-[#1F352E]/15 p-4 rounded-2xl mt-6">
                <p className="text-xs font-noto text-[#52665E] leading-relaxed">
                  <strong className="text-[#1F352E]">
                    누리과정 독서 대화 팁:
                  </strong>{' '}
                  그림책을 다 읽은 뒤 아이가 들려준 말을 그대로 적고 음성으로 다시 들려주면 어휘 표현력과 읽기 자존감이 함께 자라납니다.
                </p>
              </div>
            </section>

            {/* 1-2. 동적 KST 6개월 완독 차트 */}
            <div className="lg:col-span-8">
              <MonthlyTrendChart
                completedBooks={completedBooks}
                profileColor={currentProfile.color}
              />
            </div>
          </div>

          {/* 2. 칭찬 뱃지 쇼케이스 */}
          <BadgeShowcase
            totalBooks={childBooks.length}
            completedBooks={completedBooks.length}
            reviewCount={childReviews.length}
          />

          {/* 3. 우리 아이 생각 콜라주 보드 + TTS 음성 재생 */}
          <ThoughtCollage books={childBooks} profile={currentProfile} />
        </div>

        {/* 4. 가정연계 교구 인쇄용 포트폴리오 & 누리과정 활동지 */}
        <PrintableActivitySheet
          profile={currentProfile}
          books={childBooks}
          completedBooks={completedBooks}
          previewOpen={showPrintPreview}
        />
      </main>
    </div>
  );
}
