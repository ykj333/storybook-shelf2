'use client';

import React from 'react';
import { useBook } from '@/context/BookContext';
import Header from '@/components/common/Header';
import { BarChart3, Award, Heart, Sparkles, MessageCircle, Calendar } from 'lucide-react';

export default function ReportPage() {
  const { currentProfile, books, mounted } = useBook();

  if (!mounted) {
    return (
      <div className="flex-1 flex flex-col min-h-screen bg-brand-cream pb-12">
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-6 w-full">
          <div className="h-24 bg-white border-2 border-brand-text/10 rounded-3xl animate-pulse" />
          <div className="h-64 bg-white border-2 border-brand-text/10 rounded-3xl animate-pulse" />
        </main>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="flex-1 flex flex-col min-h-screen bg-brand-cream pb-12">
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-12 w-full text-center">
          <div className="clay-card bg-white p-12 max-w-lg mx-auto">
            <Award className="w-16 h-16 text-brand-peach mx-auto mb-3 animate-bounce" />
            <h3 className="text-xl font-jua text-brand-text mb-2">선택된 아이가 없어요</h3>
            <p className="text-sm font-noto text-brand-muted">
              상단 우측의 프로필 메뉴에서 아이를 등록하거나 선택해 주세요!
            </p>
          </div>
        </main>
      </div>
    );
  }

  // 현재 아이의 책 필터링
  const childBooks = books.filter((b) => b.profileId === currentProfile.id);
  const completedBooks = childBooks.filter((b) => b.status === 'completed');

  // 1. 월별 독서량 분석용 데이터 빌드 (최근 3개월 예시)
  // 완독일 기준으로 월별 카운트 계산
  const monthlyCounts: { [key: string]: number } = {
    '03월': 0,
    '04월': 0,
    '05월': 0,
  };

  completedBooks.forEach((book) => {
    if (book.completedDate) {
      const month = book.completedDate.split('-')[1]; // YYYY-MM-DD
      if (month === '03') monthlyCounts['03월']++;
      else if (month === '04') monthlyCounts['04월']++;
      else if (month === '05') monthlyCounts['05월']++;
    }
  });

  // 혹시 0개일 때 차트가 너무 빈 것처럼 보이지 않게 예시 데이터 소폭 믹싱
  // (실제 데이터 우선, 완전 초기 시에는 0으로 표시)
  const chartData = [
    { label: '3월', value: monthlyCounts['03월'] },
    { label: '4월', value: monthlyCounts['04월'] },
    { label: '5월', value: monthlyCounts['05월'] },
  ];

  const maxVal = Math.max(...chartData.map((d) => d.value), 4); // 차트 스케일링용 최소 분모 4

  // 2. 칭찬 뱃지 업적 시스템 조건 정의
  const count = completedBooks.length;
  const childReviews = childBooks.filter((b) => b.childReview.trim().length > 0);

  const badges = [
    {
      id: 'badge1',
      title: '첫걸음 모험가 🚀',
      desc: '서재에 동화책을 처음으로 한 권 이상 등록했을 때 드려요.',
      isUnlocked: childBooks.length >= 1,
      color: 'bg-brand-yellow/20 text-brand-text border-brand-yellow',
      icon: '🚀',
    },
    {
      id: 'badge2',
      title: '물뿌리개 요정 🧚‍♀️',
      desc: '동화책을 한 권이라도 끝까지 다 읽고 완독의 첫 수확을 맺었어요.',
      isUnlocked: count >= 1,
      color: 'bg-brand-peach/20 text-brand-text border-brand-peach',
      icon: '🧚‍♀️',
    },
    {
      id: 'badge3',
      title: '지혜의 새싹 🌱',
      desc: '그림책을 3권 이상 다 읽어 지혜의 새싹을 틔워냈어요.',
      isUnlocked: count >= 3,
      color: 'bg-brand-green/20 text-brand-text border-brand-green',
      icon: '🌱',
    },
    {
      id: 'badge4',
      title: '꼬마 스토리텔러 🎭',
      desc: '동화책을 다 읽고 나만의 멋진 느낀 점을 1개 이상 남겼어요.',
      isUnlocked: childReviews.length >= 1,
      color: 'bg-brand-purple/20 text-brand-text border-brand-purple',
      icon: '🎭',
    },
    {
      id: 'badge5',
      title: '별나무 수호자 🌟',
      desc: '그림 동화책을 6권 이상 완독하여 거대한 별나무를 꽃피웠어요.',
      isUnlocked: count >= 6,
      color: 'bg-brand-blue/20 text-brand-text border-brand-blue',
      icon: '🌟',
    },
  ];

  // 3. 아이 소감 한마디 콜라주 목록
  const collageItems = childBooks.filter((b) => b.childReview.trim() !== '');

  // 포스트잇 색상 목록 로테이션
  const postitColors = [
    'bg-[#FFEAA7] border-[#E8C04F] rotate-1 shadow-[3px_3px_0px_#333F55]',
    'bg-[#FFABAB] border-[#E68A8A] -rotate-1 shadow-[3px_3px_0px_#333F55]',
    'bg-[#AED9E0] border-[#91C1C8] rotate-2 shadow-[3px_3px_0px_#333F55]',
    'bg-[#B693E3]/40 border-[#A27ED3] -rotate-2 shadow-[3px_3px_0px_#333F55]',
  ];

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-brand-cream pb-12">
      {/* 글로벌 헤더 */}
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-8 w-full">
        {/* 리포트 헤더 타이틀 */}
        <div className="flex items-center gap-3 border-b-2 border-dashed border-brand-text/10 pb-4">
          <div className="p-3 bg-brand-green border-2 border-brand-text rounded-2xl shadow-[2px_2px_0px_rgba(51,63,85,1)]">
            <BarChart3 className="w-6 h-6 text-brand-text" />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-jua text-brand-text">
              {currentProfile.name}의 꿈나무 일기장 리포트 📊
            </h2>
            <p className="text-xs md:text-sm font-noto text-brand-muted mt-0.5">
              우리 아이가 성장시킨 독서 나무 지표와 귀여운 말 한마디 기록을 한눈에 모아보세요.
            </p>
          </div>
        </div>

        {/* 1. 통계 요약 & 월별 차트 2컬럼 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* 1-1. 독서량 통계 요약 (4 col) */}
          <div className="lg:col-span-4 bg-white border-3 border-brand-text p-6 rounded-3xl shadow-[5px_5px_0px_rgba(51,63,85,1)] flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-lg font-jua text-brand-text border-b-2 border-dashed border-brand-text/10 pb-2 flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 text-brand-yellow" />
                성장 하이라이트
              </h3>
              
              <div className="space-y-3 font-noto">
                <div className="flex justify-between items-center py-1">
                  <span className="text-sm text-brand-muted">총 독서 모험량</span>
                  <span className="text-base font-jua text-brand-text">{childBooks.length}권</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-sm text-brand-muted">달콤한 완독 열매 수</span>
                  <span className="text-base font-jua text-brand-green">{completedBooks.length}권</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-sm text-brand-muted">평균 하트 선호도</span>
                  <span className="text-base font-jua text-brand-peach flex items-center gap-1">
                    <Heart className="w-4 h-4 fill-brand-peach" />
                    {completedBooks.length > 0
                      ? (completedBooks.reduce((acc, curr) => acc + curr.rating, 0) / completedBooks.length).toFixed(1)
                      : '0.0'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-sm text-brand-muted">남겨진 말 한마디 수</span>
                  <span className="text-base font-jua text-brand-purple">{childReviews.length}개</span>
                </div>
              </div>
            </div>

            <div className="bg-brand-cream/50 border-2 border-brand-text/20 p-4 rounded-2xl mt-6">
              <p className="text-[11px] font-noto text-brand-muted leading-relaxed">
                💡 <strong>그림 동화책의 조기 독서 효과:</strong><br />
                풍부한 의성어와 의태어가 담긴 그림책은 아이의 언어 뇌 발달에 핵심적인 자극을 줍니다. 완독 후 아이가 한 말을 그대로 기록해주면 자존감 형성에 매우 큰 정서적 자양이 됩니다.
              </p>
            </div>
          </div>

          {/* 1-2. 수제 SVG 월간 막대 차트 (8 col) */}
          <div className="lg:col-span-8 bg-white border-3 border-brand-text p-6 rounded-3xl shadow-[5px_5px_0px_rgba(51,63,85,1)]">
            <h3 className="text-lg font-jua text-brand-text mb-6 flex items-center gap-1.5">
              <Calendar className="w-4.5 h-4.5 text-brand-blue" />
              최근 3개월 완독 트렌드 📈
            </h3>

            {/* 수제 SVG/CSS 차트 영역 */}
            <div className="h-64 flex items-end justify-around border-b-3 border-brand-text pb-2 px-4">
              {chartData.map((d) => {
                const barHeight = (d.value / maxVal) * 80; // 백분율 환산
                return (
                  <div key={d.label} className="flex flex-col items-center w-20 group">
                    {/* 막대 상단 수치 배너 */}
                    <span className="text-xs font-jua text-brand-text mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-brand-yellow-light border border-brand-text px-2 py-0.5 rounded-lg shadow-sm">
                      {d.value}권 완독
                    </span>
                    
                    {/* 기둥 막대 */}
                    <div
                      style={{ height: `${Math.max(barHeight, 8)}%` }}
                      className="w-12 bg-brand-yellow border-3 border-brand-text rounded-t-xl shadow-[3px_-3px_0px_rgba(51,63,85,0.2)] group-hover:bg-brand-peach transition-all duration-300 flex items-end justify-center relative overflow-hidden"
                    >
                      {/* 사선 스트라이프 데코 */}
                      <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-[size:10px_10px]" />
                      
                      <span className="font-jua text-xs text-brand-text mb-1 z-10">{d.value}</span>
                    </div>
                    
                    {/* 월 이름 하단 라벨 */}
                    <span className="text-sm font-jua text-brand-text mt-3 bg-brand-cream/70 px-3 py-1 rounded-xl border border-brand-text/10">
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
            
            <p className="text-xs font-noto text-brand-muted text-center mt-4">
              * 동화책 상세 카드에서 &apos;다 읽은 완독일&apos;을 올바르게 기록해야 월간 분석 차트에 자동으로 집계됩니다.
            </p>
          </div>

        </div>

        {/* 2. 칭찬 뱃지 업적 시스템 */}
        <div className="bg-white border-3 border-brand-text p-6 md:p-8 rounded-3xl shadow-[5px_5px_0px_rgba(51,63,85,1)]">
          <h3 className="text-xl font-jua text-brand-text mb-6 flex items-center gap-2">
            <Award className="w-5 h-5 text-brand-peach animate-pulse" />
            우리 아이가 획득한 독서 뱃지 🏆
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`border-3 border-brand-text p-4 rounded-2xl flex flex-col items-center justify-between text-center transition-all ${
                  badge.isUnlocked
                    ? `${badge.color} shadow-[4px_4px_0px_rgba(51,63,85,1)] scale-100`
                    : 'bg-brand-cream/10 text-brand-muted/30 border-dashed opacity-40 scale-95'
                }`}
              >
                <div className="space-y-2">
                  <span className={`text-4xl block ${badge.isUnlocked ? 'animate-bounce' : 'grayscale'}`}>
                    {badge.icon}
                  </span>
                  <h4 className="font-jua text-sm text-brand-text leading-tight">{badge.title}</h4>
                  <p className="text-[10px] font-noto text-brand-muted leading-tight">{badge.desc}</p>
                </div>
                
                <div className="mt-4 w-full">
                  {badge.isUnlocked ? (
                    <span className="px-2.5 py-0.5 bg-brand-green border border-brand-text text-[9px] font-jua text-brand-text rounded-full shadow-[1px_1px_0px_rgba(51,63,85,1)]">
                      달성 완료! 🌟
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-brand-muted/20 text-[9px] font-jua text-brand-muted rounded-full">
                      아직 잠겨있어요
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. 우리 아이 말 한마디 콜라주 보드판 */}
        <div className="bg-[#FFF9E6] border-3 border-brand-text p-6 md:p-8 rounded-3xl shadow-[6px_6px_0px_rgba(51,63,85,1)] relative overflow-hidden">
          
          {/* 칠판 압정 나무결 데코레이션 */}
          <div className="absolute top-4 right-4 text-xs font-jua text-brand-text opacity-20">
            나무 칠판 보드판 📌
          </div>

          <h3 className="text-xl font-jua text-brand-text mb-6 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-brand-peach" />
            우리 아이 꿈나무 생각 콜라주 💭
          </h3>

          {collageItems.length === 0 ? (
            <div className="bg-white/80 border-2 border-dashed border-brand-text/30 p-12 rounded-2xl text-center">
              <MessageCircle className="w-12 h-12 text-brand-muted/40 mx-auto mb-2 animate-pulse" />
              <h4 className="font-jua text-base text-brand-text">아직 남겨진 소감이 없어요</h4>
              <p className="text-xs font-noto text-brand-muted max-w-sm mx-auto leading-normal mt-1">
                서재 탭에서 완독한 동화책 카드 수정을 클릭한 후, 칠판 테마의 &apos;우리 아이 생생 한마디&apos;에 아이가 남겨준 귀여운 말을 기록해보세요! 이곳에 이쁜 스티커로 모여납니다.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {collageItems.map((item, idx) => {
                const colorClass = postitColors[idx % postitColors.length];
                return (
                  <div
                    key={item.id}
                    className={`p-5 border-2 border-brand-text rounded-2xl transition-transform hover:scale-105 duration-200 ${colorClass}`}
                  >
                    {/* 압정 핀 모양 데코 */}
                    <div className="w-3 h-3 bg-brand-peach border border-brand-text rounded-full mx-auto mb-3 shadow-[1px_1px_0px_rgba(0,0,0,0.2)]" />
                    
                    <p className="font-jua text-sm text-brand-text italic leading-relaxed text-center">
                      &ldquo;{item.childReview}&rdquo;
                    </p>
                    
                    <div className="border-t border-brand-text/10 pt-2.5 mt-4 flex items-center justify-between text-[10px] font-jua text-brand-text/70">
                      <span>📖 {item.title}</span>
                      <span>🦁 {currentProfile.name}의 말</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
