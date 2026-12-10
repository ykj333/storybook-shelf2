'use client';

import React from 'react';
import { Award, BookOpen, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useBook } from '@/context/BookContext';
import { getProfileTheme } from '@/lib/themeColors';

export default function BookTree() {
  const { currentProfile, books } = useBook();
  const prefersReducedMotion = useReducedMotion();

  if (!currentProfile) return null;

  const theme = getProfileTheme(currentProfile.color);
  const completedBooks = books.filter(
    (b) => b.profileId === currentProfile.id && b.status === 'completed'
  );
  const count = completedBooks.length;

  let stage = 0;
  let stageName = '꿈꾸는 씨앗 🌱';
  let stageDescription =
    '책장 속 모험을 기다리는 귀여운 씨앗이에요. 첫 그림책을 다 읽고 물을 주어 볼까요?';
  let nextTarget = 1;

  if (count >= 1 && count <= 2) {
    stage = 1;
    stageName = '파릇파릇 새싹 🌿';
    stageDescription =
      '꼬마 새싹이 돋아났어요! 조금만 더 읽으면 튼튼한 아기나무 줄기가 자라나요.';
    nextTarget = 3;
  } else if (count >= 3 && count <= 5) {
    stage = 2;
    stageName = '튼튼한 아기나무 🌳';
    stageDescription =
      '잎사귀가 풍성한 아기나무가 되었어요! 아이의 상상력과 어휘력이 무럭무럭 자라고 있어요.';
    nextTarget = 6;
  } else if (count >= 6) {
    stage = 3;
    stageName = '반짝이는 지혜의 나무 🌟';
    stageDescription =
      '달콤한 열매와 반짝이는 별이 열린 커다란 지혜의 나무예요. 꾸준한 독서 습관을 칭찬해 주세요!';
    nextTarget = count;
  }

  const remaining = Math.max(0, nextTarget - count);
  const progressPercent = stage < 3 ? Math.min((count / nextTarget) * 100, 100) : 100;

  const renderTreeSVG = () => {
    switch (stage) {
      case 0:
        return (
          <svg viewBox="0 0 200 200" className="w-full h-48 md:h-60" aria-hidden="true">
            <path
              d="M 42 158 L 158 158 L 140 188 L 60 188 Z"
              fill="#E5B789"
              stroke="#1F352E"
              strokeWidth="4"
            />
            <ellipse
              cx="100"
              cy="158"
              rx="58"
              ry="10"
              fill="#8D5D3B"
              stroke="#1F352E"
              strokeWidth="4"
            />
            <path
              d="M 100 130 C 89 148, 100 158, 100 158 C 100 158, 111 148, 100 130 Z"
              fill="#D4743B"
              stroke="#1F352E"
              strokeWidth="3.5"
            />
            <path
              d="M 76 116 L 81 121 L 76 126 L 71 121 Z"
              fill="#F4B942"
              stroke="#1F352E"
              strokeWidth="1.5"
            />
            <path
              d="M 124 122 L 128 126 L 124 130 L 120 126 Z"
              fill="#4EA5C8"
              stroke="#1F352E"
              strokeWidth="1.5"
            />
          </svg>
        );
      case 1:
        return (
          <svg viewBox="0 0 200 200" className="w-full h-48 md:h-60" aria-hidden="true">
            <path
              d="M 42 158 L 158 158 L 140 188 L 60 188 Z"
              fill="#D8CBEB"
              stroke="#1F352E"
              strokeWidth="4"
            />
            <ellipse
              cx="100"
              cy="158"
              rx="58"
              ry="10"
              fill="#8D5D3B"
              stroke="#1F352E"
              strokeWidth="4"
            />
            <motion.path
              d="M 100 158 Q 96 120 100 88"
              fill="none"
              stroke="#3DA882"
              strokeWidth="8"
              strokeLinecap="round"
              initial={prefersReducedMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7 }}
            />
            <path
              d="M 97 118 C 76 104, 70 122, 97 128 Z"
              fill="#7ED7B4"
              stroke="#1F352E"
              strokeWidth="3.5"
            />
            <path
              d="M 101 98 C 122 86, 128 104, 101 110 Z"
              fill="#3DA882"
              stroke="#1F352E"
              strokeWidth="3.5"
            />
          </svg>
        );
      case 2:
        return (
          <svg viewBox="0 0 200 200" className="w-full h-48 md:h-60" aria-hidden="true">
            <path
              d="M 20 170 Q 100 146 180 170 L 180 190 L 20 190 Z"
              fill="#D5F3E6"
              stroke="#1F352E"
              strokeWidth="4"
            />
            <path
              d="M 88 164 L 112 164 L 106 92 L 94 92 Z"
              fill="#8D5D3B"
              stroke="#1F352E"
              strokeWidth="4"
            />
            <path
              d="M 95 112 Q 74 96 64 106"
              fill="none"
              stroke="#8D5D3B"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M 105 102 Q 126 86 136 96"
              fill="none"
              stroke="#8D5D3B"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="100" cy="70" r="30" fill="#3DA882" stroke="#1F352E" strokeWidth="4" />
            <circle cx="74" cy="90" r="22" fill="#2E9470" stroke="#1F352E" strokeWidth="4" />
            <circle cx="126" cy="86" r="22" fill="#7ED7B4" stroke="#1F352E" strokeWidth="4" />
          </svg>
        );
      case 3:
        return (
          <svg viewBox="0 0 200 200" className="w-full h-48 md:h-60" aria-hidden="true">
            <path
              d="M 16 172 Q 100 142 184 172 L 184 190 L 16 190 Z"
              fill="#D5F3E6"
              stroke="#1F352E"
              strokeWidth="4"
            />
            <path
              d="M 84 166 L 116 166 Q 110 104 120 72 L 80 72 Z"
              fill="#8D5D3B"
              stroke="#1F352E"
              strokeWidth="4"
            />
            <circle cx="100" cy="64" r="38" fill="#3DA882" stroke="#1F352E" strokeWidth="4" />
            <circle cx="66" cy="84" r="27" fill="#2E9470" stroke="#1F352E" strokeWidth="4" />
            <circle cx="134" cy="80" r="27" fill="#7ED7B4" stroke="#1F352E" strokeWidth="4" />
            <circle cx="100" cy="96" r="24" fill="#9AE4C6" stroke="#1F352E" strokeWidth="4" />
            <circle cx="78" cy="64" r="6.5" fill="#E86A58" stroke="#1F352E" strokeWidth="2.5" />
            <circle cx="122" cy="74" r="6.5" fill="#E86A58" stroke="#1F352E" strokeWidth="2.5" />
            <circle cx="96" cy="86" r="6.5" fill="#E86A58" stroke="#1F352E" strokeWidth="2.5" />
            <polygon
              points="100,10 104,21 115,21 106,28 109,39 100,32 91,39 94,28 85,21 96,21"
              fill="#F4B942"
              stroke="#1F352E"
              strokeWidth="2.5"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <section
      aria-label="지혜의 독서 나무 성장 현황"
      className="clay-card p-6 sm:p-7 flex flex-col md:flex-row items-center gap-6 md:gap-8 relative overflow-hidden"
    >
      <div className="w-full md:w-1/2 flex flex-col items-center justify-center bg-[#FFF9E6] rounded-3xl p-4 pb-10 border-2 border-dashed border-[#1F352E]/35 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage}
            initial={prefersReducedMotion ? false : { scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { scale: 0.92, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full flex items-center justify-center"
          >
            {renderTreeSVG()}
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-3 px-4 py-1 bg-white border-2 border-[#1F352E] rounded-full shadow-[0_2px_0_#1F352E] font-jua text-sm text-[#1F352E] flex items-center gap-1.5 tabular-nums">
          <Award className="w-4 h-4 text-[#F4B942]" />
          <span>완독 {count}권의 열매</span>
        </div>
      </div>

      <div className="w-full md:w-1/2 space-y-4 flex flex-col justify-center">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-jua ${theme.pill}`}
            >
              <span>{currentProfile.avatar}</span>
              <span>{currentProfile.name}</span>
            </span>
            <span className="text-[13px] font-noto text-[#52665E]">
              {currentProfile.ageGroup} · {currentProfile.className} 독서성장기
            </span>
          </div>

          <h3 className="text-2xl md:text-3xl font-jua text-[#1F352E] leading-tight">
            {stageName}
          </h3>
          <p className="text-sm md:text-base text-[#52665E] font-noto leading-relaxed">
            {stageDescription}
          </p>
        </div>

        {stage < 3 ? (
          <div className="space-y-2 border-t-2 border-dashed border-[#1F352E]/15 pt-4">
            <div className="flex justify-between items-center text-[13px] font-jua text-[#1F352E] tabular-nums">
              <span>
                성장 진행률 ({count} / {nextTarget}권)
              </span>
              <span className={theme.highlightText}>남은 물뿌리개 {remaining}권 💧</span>
            </div>

            <div className="w-full h-5 bg-[#FAF7F0] border-2 border-[#1F352E] rounded-full overflow-hidden p-0.5">
              <div
                className={`h-full ${theme.bg} rounded-full transition-[width] duration-500`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <p className="text-[13px] font-noto text-[#52665E] flex items-center gap-1.5">
              <BookOpen className={`w-4 h-4 shrink-0 ${theme.highlightText}`} />
              <span>
                그림책을 <strong className="text-[#1F352E] tabular-nums">{remaining}권</strong> 더
                완독하면 다음 나무 단계로 자라나요!
              </span>
            </p>
          </div>
        ) : (
          <div className="bg-[#FFF4C7] border-2 border-[#1F352E] p-4 rounded-2xl flex items-start gap-3">
            <Sparkles className="w-6 h-6 text-[#1F352E] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-jua text-[#1F352E]">최고 성장 단계 달성!</p>
              <p className="text-[13px] font-noto text-[#52665E] leading-relaxed mt-0.5">
                {currentProfile.name} 어린이만의 반짝이는 지혜의 나무가 완성되었어요. 성장
                리포트에서 독서 발자취를 인쇄해 가정과 나누어 보세요.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
