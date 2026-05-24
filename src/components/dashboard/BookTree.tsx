'use client';

import React from 'react';
import { useBook } from '@/context/BookContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, BookOpen, Sparkles } from 'lucide-react';

export default function BookTree() {
  const { currentProfile, books } = useBook();

  if (!currentProfile) return null;

  // 현재 아이의 완독한 책 목록
  const completedBooks = books.filter(
    (b) => b.profileId === currentProfile.id && b.status === 'completed'
  );
  
  const count = completedBooks.length;

  // 완독 개수에 따른 성장 단계 분류
  let stage = 0; // 0: 씨앗, 1: 새싹, 2: 묘목, 3: 큰 나무
  let stageName = '꿈꾸는 씨앗 🌱';
  let stageDescription = '아직 책장 속 모험을 기다리는 귀여운 씨앗이에요. 첫 책을 읽어 물을 주어 볼까요?';
  let nextTarget = 1;

  if (count >= 1 && count <= 2) {
    stage = 1;
    stageName = '파릇파릇 새싹 🌿';
    stageDescription = '꼬마 새싹이 돋아났어요! 조금만 더 읽으면 튼튼한 나무 줄기가 자라나요.';
    nextTarget = 3;
  } else if (count >= 3 && count <= 5) {
    stage = 2;
    stageName = '튼튼한 아기나무 🌳';
    stageDescription = '잎사귀가 가득한 멋진 아기나무가 되었어요! 지혜가 무럭무럭 차오르고 있네요.';
    nextTarget = 6;
  } else if (count >= 6) {
    stage = 3;
    stageName = '반짝이는 지혜의 나무 🌟';
    stageDescription = '와! 달콤한 열매와 반짝이는 별이 열린 거대한 지혜의 나무가 되었어요. 최고의 독서 요정이에요!';
    nextTarget = 999;
  }

  const remaining = nextTarget - count;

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

  const getBorderColorClass = (color: string) => {
    switch (color) {
      case 'brand-peach': return 'border-brand-peach/30';
      case 'brand-blue': return 'border-brand-blue/30';
      case 'brand-green': return 'border-brand-green/30';
      case 'brand-purple': return 'border-brand-purple/30';
      case 'brand-yellow': return 'border-brand-yellow/30';
      default: return 'border-brand-peach/30';
    }
  };

  // 단계별 SVG 렌더러
  const renderTreeSVG = () => {
    switch (stage) {
      case 0:
        // 0단계: 씨앗
        return (
          <svg viewBox="0 0 200 200" className="w-full h-48 md:h-64">
            {/* 흙/화분 */}
            <path d="M 40 160 L 160 160 L 140 190 L 60 190 Z" fill="#D2B48C" stroke="#333F55" strokeWidth="4" />
            <ellipse cx="100" cy="160" rx="60" ry="10" fill="#8B5A2B" stroke="#333F55" strokeWidth="4" />
            
            {/* 흙 위의 귀여운 물방울 효과 (모션) */}
            <motion.circle
              cx="100" cy="135" r="3" fill="#AED9E0"
              animate={{ y: [0, 15], opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeIn' }}
            />
            
            {/* 씨앗 */}
            <motion.path
              d="M 100 135 C 90 150, 100 160, 100 160 C 100 160, 110 150, 100 135 Z"
              fill="#D2691E"
              stroke="#333F55"
              strokeWidth="3"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
            />
            {/* 반짝이 */}
            <motion.path
              d="M 80 120 L 85 125 L 80 130 L 75 125 Z"
              fill="#FFD25A"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
              transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }}
            />
          </svg>
        );
      case 1:
        // 1단계: 새싹
        return (
          <svg viewBox="0 0 200 200" className="w-full h-48 md:h-64">
            {/* 화분 */}
            <path d="M 40 160 L 160 160 L 140 190 L 60 190 Z" fill="#D6C7E8" stroke="#333F55" strokeWidth="4" />
            <ellipse cx="100" cy="160" rx="60" ry="10" fill="#8B5A2B" stroke="#333F55" strokeWidth="4" />
            
            {/* 새싹 줄기 */}
            <motion.path
              d="M 100 160 Q 95 120 100 90"
              fill="none"
              stroke="#74D4B3"
              strokeWidth="8"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2 }}
            />
            
            {/* 새싹 잎 1 (왼쪽) */}
            <motion.path
              d="M 97 115 C 80 105, 75 120, 97 125 Z"
              fill="#98FB98"
              stroke="#333F55"
              strokeWidth="3"
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.5, type: 'spring' }}
            />
            {/* 새싹 잎 2 (오른쪽) */}
            <motion.path
              d="M 99 100 C 115 90, 120 105, 99 110 Z"
              fill="#74D4B3"
              stroke="#333F55"
              strokeWidth="3"
              initial={{ scale: 0, rotate: 30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.7, type: 'spring' }}
            />
          </svg>
        );
      case 2:
        // 2단계: 아기나무
        return (
          <svg viewBox="0 0 200 200" className="w-full h-48 md:h-64">
            {/* 잔디 언덕 */}
            <path d="M 20 170 Q 100 145 180 170 L 180 190 L 20 190 Z" fill="#E2F9EC" stroke="#333F55" strokeWidth="4" />
            
            {/* 나무 기둥 */}
            <path d="M 90 160 L 110 160 L 105 90 L 95 90 Z" fill="#8B5A2B" stroke="#333F55" strokeWidth="4" />
            {/* 나뭇가지 */}
            <path d="M 96 110 Q 75 95 65 105" fill="none" stroke="#8B5A2B" strokeWidth="4" strokeLinecap="round" />
            <path d="M 104 100 Q 125 85 135 95" fill="none" stroke="#8B5A2B" strokeWidth="4" strokeLinecap="round" />

            {/* 나뭇잎 구름뭉치 */}
            <motion.circle
              cx="100" cy="70" r="30"
              fill="#74D4B3"
              stroke="#333F55"
              strokeWidth="4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 80 }}
            />
            <motion.circle
              cx="75" cy="90" r="22"
              fill="#52C49A"
              stroke="#333F55"
              strokeWidth="4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 80 }}
            />
            <motion.circle
              cx="125" cy="85" r="22"
              fill="#8CE5C4"
              stroke="#333F55"
              strokeWidth="4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 80 }}
            />
          </svg>
        );
      case 3:
        // 3단계: 지혜의 별나무
        return (
          <svg viewBox="0 0 200 200" className="w-full h-48 md:h-64">
            {/* 잔디 언덕 */}
            <path d="M 15 170 Q 100 140 185 170 L 185 190 L 15 190 Z" fill="#EDFDF6" stroke="#333F55" strokeWidth="4" />
            
            {/* 두꺼운 기둥 */}
            <path d="M 85 160 L 115 160 Q 110 100 120 70 L 80 70 Z" fill="#8B4513" stroke="#333F55" strokeWidth="4" />
            
            {/* 거대한 나뭇잎 풍성 뭉치들 */}
            <motion.circle
              cx="100" cy="60" r="38"
              fill="#74D4B3"
              stroke="#333F55"
              strokeWidth="4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring' }}
            />
            <motion.circle
              cx="65" cy="80" r="28"
              fill="#52C49A"
              stroke="#333F55"
              strokeWidth="4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: 'spring' }}
            />
            <motion.circle
              cx="135" cy="75" r="28"
              fill="#8CE5C4"
              stroke="#333F55"
              strokeWidth="4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
            />
            <motion.circle
              cx="100" cy="95" r="24"
              fill="#A2F0D3"
              stroke="#333F55"
              strokeWidth="4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
            />

            {/* 빨간 사과 열매들 */}
            <motion.circle
              cx="80" cy="60" r="6" fill="#FF7B7B" stroke="#333F55" strokeWidth="1.5"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.2 }}
            />
            <motion.circle
              cx="120" cy="70" r="6" fill="#FF7B7B" stroke="#333F55" strokeWidth="1.5"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.6 }}
            />
            <motion.circle
              cx="95" cy="80" r="6" fill="#FF7B7B" stroke="#333F55" strokeWidth="1.5"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 2, delay: 1 }}
            />

            {/* 반짝이는 노란 별 (최정상) */}
            <motion.polygon
              points="100,10 103,20 113,20 105,27 108,37 100,31 92,37 95,27 87,20 97,20"
              fill="#FFD25A"
              stroke="#333F55"
              strokeWidth="2"
              animate={{ rotate: 360, scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}
            />

            {/* 떠다니는 작은 스파클들 */}
            <motion.path
              d="M 50 40 L 53 43 L 50 46 L 47 43 Z"
              fill="#FFD25A"
              animate={{ opacity: [0, 1, 0], y: [-10, 10] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.4 }}
            />
            <motion.path
              d="M 150 45 L 153 48 L 150 51 L 147 48 Z"
              fill="#FFD25A"
              animate={{ opacity: [0, 1, 0], y: [10, -10] }}
              transition={{ repeat: Infinity, duration: 2.5, delay: 0.9 }}
            />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="clay-card p-6 flex flex-col md:flex-row items-center gap-6 md:gap-8 bg-white relative overflow-hidden">
      
      {/* 둥둥 뜨는 배경 장식 스파클 */}
      <div className="absolute top-4 right-4 text-brand-yellow animate-pulse">
        <Sparkles className="w-8 h-8" />
      </div>

      {/* 왼쪽: 성장형 수제 SVG 나무 비주얼 */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-brand-yellow-light/30 rounded-3xl p-4 border-2 border-dashed border-brand-text/30 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', damping: 15 }}
            className="w-full flex items-center justify-center"
          >
            {renderTreeSVG()}
          </motion.div>
        </AnimatePresence>
        
        {/* 독서완독 뱃지 수 표시 배너 */}
        <div className="absolute bottom-2 px-4 py-1 bg-white border-2 border-brand-text rounded-full shadow-[2px_2px_0px_rgba(51,63,85,1)] font-jua text-sm text-brand-text flex items-center gap-1.5">
          <Award className="w-4 h-4 text-brand-yellow" />
          <span>완독 {count}권의 열매</span>
        </div>
      </div>

      {/* 오른쪽: 정보 및 동기부여 섹션 */}
      <div className="w-full md:w-1/2 space-y-4 flex flex-col justify-center">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className={`px-3 py-0.5 rounded-full text-xs font-jua ${getColorClass(currentProfile.color)}`}>
              {currentProfile.avatar} {currentProfile.name}
            </span>
            <span className="text-xs font-jua text-brand-muted">독서성장기</span>
          </div>
          <h3 className="text-2xl md:text-3xl font-jua text-brand-text leading-tight mb-2">
            {stageName}
          </h3>
          <p className="text-sm md:text-base text-brand-muted font-noto leading-relaxed">
            {stageDescription}
          </p>
        </div>

        {/* 게이지바 */}
        {stage < 3 ? (
          <div className="space-y-1.5 border-t-2 border-dashed border-brand-text/10 pt-4">
            <div className="flex justify-between text-xs font-jua text-brand-text">
              <span>성장 진행률 ({count} / {nextTarget}권)</span>
              <span className="text-brand-peach">남은 물뿌리개: {remaining}권 💧</span>
            </div>
            
            <div className="w-full h-5 bg-brand-cream border-2 border-brand-text rounded-full overflow-hidden p-0.5 relative">
              <motion.div
                className="h-full bg-brand-green border-r-2 border-brand-text rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((count / nextTarget) * 100, 100)}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </div>
            
            <p className="text-xs font-noto text-brand-muted flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-brand-peach" />
              <span>동화책을 <strong>{remaining}권</strong> 더 읽으면 한 단계 자라나요!</span>
            </p>
          </div>
        ) : (
          <div className="bg-brand-yellow-light/40 border-2 border-brand-yellow p-4 rounded-2xl flex items-center gap-3">
            <Award className="w-10 h-10 text-brand-yellow drop-shadow-md animate-bounce" />
            <div>
              <p className="text-sm font-jua text-brand-text">최고 레벨 달성!</p>
              <p className="text-xs font-noto text-brand-muted">
                {currentProfile.name}(은)는 숲에서 가장 커다란 지혜의 나무를 키워냈어요. 꾸준한 독서 습관을 칭찬해 주세요!
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
