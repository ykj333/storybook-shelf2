'use client';

import React from 'react';
import { Award, CheckCircle2, Lock } from 'lucide-react';

interface BadgeShowcaseProps {
  totalBooks: number;
  completedBooks: number;
  reviewCount: number;
}

interface BadgeDefinition {
  id: string;
  icon: string;
  title: string;
  desc: string;
  current: number;
  target: number;
  unit: string;
  unlockedBg: string;
  progressFill: string;
  tabletSpan: string;
}

export default function BadgeShowcase({
  totalBooks,
  completedBooks,
  reviewCount,
}: BadgeShowcaseProps) {
  const badges: BadgeDefinition[] = [
    {
      id: 'first-step',
      icon: '🚀',
      title: '첫걸음 모험가 🚀',
      desc: '서재에 동화책을 처음 한 권 이상 등록했어요.',
      current: totalBooks,
      target: 1,
      unit: '권',
      unlockedBg: 'bg-[#FFF4C7]',
      progressFill: 'bg-[#F4B942]',
      tabletSpan: 'sm:col-span-3 lg:col-span-1',
    },
    {
      id: 'watering-fairy',
      icon: '🧚‍♀️',
      title: '물뿌리개 요정 🧚‍♀️',
      desc: '동화책을 끝까지 읽어 첫 완독 열매를 맺었어요.',
      current: completedBooks,
      target: 1,
      unit: '권',
      unlockedBg: 'bg-[#FFE0DC]',
      progressFill: 'bg-[#E86A58]',
      tabletSpan: 'sm:col-span-3 lg:col-span-1',
    },
    {
      id: 'wisdom-sprout',
      icon: '🌱',
      title: '지혜의 새싹 🌱',
      desc: '그림책을 3권 이상 완독해 튼튼한 새싹을 틔웠어요.',
      current: completedBooks,
      target: 3,
      unit: '권',
      unlockedBg: 'bg-[#D5F3E6]',
      progressFill: 'bg-[#3DA882]',
      tabletSpan: 'sm:col-span-2 lg:col-span-1',
    },
    {
      id: 'little-storyteller',
      icon: '🎭',
      title: '꼬마 스토리텔러 🎭',
      desc: '책을 읽고 나만의 생생한 말 한마디를 남겼어요.',
      current: reviewCount,
      target: 1,
      unit: '개',
      unlockedBg: 'bg-[#EFE8FA]',
      progressFill: 'bg-[#8C6BB1]',
      tabletSpan: 'sm:col-span-2 lg:col-span-1',
    },
    {
      id: 'star-tree-guardian',
      icon: '🌟',
      title: '별나무 수호자 🌟',
      desc: '그림책 6권 이상 완독으로 반짝이는 별나무를 완성했어요.',
      current: completedBooks,
      target: 6,
      unit: '권',
      unlockedBg: 'bg-[#DCF2F7]',
      progressFill: 'bg-[#4EA5C8]',
      tabletSpan: 'sm:col-span-2 lg:col-span-1',
    },
  ];

  const unlockedTotal = badges.filter((b) => b.current >= b.target).length;

  return (
    <section
      aria-labelledby="badge-showcase-heading"
      className="clay-card p-6 md:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h3
            id="badge-showcase-heading"
            className="text-xl font-jua text-[#1F352E] flex items-center gap-2"
          >
            <Award className="w-5 h-5 text-[#E86A58] shrink-0" />
            <span>우리 아이가 모은 독서 뱃지</span>
          </h3>
          <p className="text-xs md:text-sm font-noto text-[#52665E] mt-1">
            동화책을 읽고 생각을 나눌수록 숲의 칭찬 뱃지가 하나씩 열려요.
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-full border-2 border-[#1F352E] bg-[#FAF7F0] text-sm font-jua text-[#1F352E] tabular-nums">
          획득 {unlockedTotal} / {badges.length}
        </div>
      </div>

      {/* 모바일 1열 · 태블릿(sm/md) 2+3 균형 배치 · 데스크톱(lg) 5열 */}
      <div className="grid grid-cols-1 sm:grid-cols-6 lg:grid-cols-5 gap-4 md:gap-5">
        {badges.map((badge) => {
          const isUnlocked = badge.current >= badge.target;
          const clampedCurrent = Math.min(badge.current, badge.target);
          const pct = Math.min(
            100,
            Math.round((clampedCurrent / badge.target) * 100)
          );

          return (
            <article
              key={badge.id}
              className={`${badge.tabletSpan} rounded-2xl p-4 flex flex-col justify-between text-center border-2 transition-[transform,box-shadow,background-color] duration-200 ${
                isUnlocked
                  ? `${badge.unlockedBg} border-[#1F352E] shadow-[0_3px_0_#1F352E]`
                  : 'bg-[#FAF7F0] border-dashed border-[#1F352E]/35'
              }`}
            >
              <div className="space-y-2">
                <div
                  aria-hidden="true"
                  className={`w-14 h-14 mx-auto rounded-2xl border-2 flex items-center justify-center text-3xl ${
                    isUnlocked
                      ? 'bg-white border-[#1F352E] shadow-[0_2px_0_#1F352E]'
                      : 'bg-white/80 border-[#1F352E]/25 grayscale opacity-75'
                  }`}
                >
                  {badge.icon}
                </div>

                <h4 className="font-jua text-base text-[#1F352E] leading-snug pt-1">
                  {badge.title}
                </h4>

                <p className="text-xs font-noto text-[#52665E] leading-relaxed">
                  {badge.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1F352E]/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-jua tabular-nums">
                  <span className="text-[#52665E]">진행도</span>
                  <span className="text-[#1F352E]">
                    {clampedCurrent}/{badge.target}
                    {badge.unit}
                  </span>
                </div>

                <div
                  className="w-full h-2 rounded-full bg-white border border-[#1F352E]/25 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={clampedCurrent}
                  aria-valuemin={0}
                  aria-valuemax={badge.target}
                  aria-label={`${badge.title} 진행도 ${clampedCurrent}/${badge.target}${badge.unit}`}
                >
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      isUnlocked ? badge.progressFill : 'bg-[#52665E]/35'
                    }`}
                  />
                </div>

                <div className="pt-0.5">
                  {isUnlocked ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border-2 border-[#1F352E] text-xs font-jua text-[#1F352E]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#3DA882]" />
                      달성 완료!
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 border border-[#1F352E]/25 text-xs font-jua text-[#52665E]">
                      <Lock className="w-3 h-3" />
                      조금만 더 읽어요
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
