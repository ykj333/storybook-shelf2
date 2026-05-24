'use client';

import React, { useState, useEffect } from 'react';
import { Book, useBook } from '@/context/BookContext';
import { X, Heart, Calendar, Trash2, Save, Sparkles, BookOpen } from 'lucide-react';
import Image from 'next/image';

interface BookModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedBook: Book | null; // null이면 신규 추가, 값이 있으면 수정/상세조회
}

const PRESET_COVERS = [
  { name: '구름빵 ☁️', url: '/covers/cloud_bread.png' },
  { name: '강아지 똥 🌼', url: '/covers/puppy_dung.png' },
  { name: '무지개 물고기 🐠', url: '/covers/rainbow_fish.png' },
];

export default function BookModal({ isOpen, onClose, selectedBook }: BookModalProps) {
  const { currentProfile, addBook, updateBook, deleteBook } = useBook();
  
  const isEdit = !!selectedBook;

  // 폼 필드 상태
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [status, setStatus] = useState<'wish' | 'reading' | 'completed'>('wish');
  const [rating, setRating] = useState(5);
  const [coverUrl, setCoverUrl] = useState('/covers/cloud_bread.png');
  const [review, setReview] = useState('');
  const [childReview, setChildReview] = useState('');
  const [startDate, setStartDate] = useState('');
  const [completedDate, setCompletedDate] = useState('');

  // 커스텀 표지 입력창 토글
  const [customCoverOpen, setCustomCoverOpen] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');

  // 선택된 도서 데이터가 바뀔 때 폼 채우기
  useEffect(() => {
    if (selectedBook) {
      setTitle(selectedBook.title);
      setAuthor(selectedBook.author);
      setStatus(selectedBook.status);
      setRating(selectedBook.rating || 5);
      setCoverUrl(selectedBook.coverUrl);
      setReview(selectedBook.review || '');
      setChildReview(selectedBook.childReview || '');
      setStartDate(selectedBook.startDate || '');
      setCompletedDate(selectedBook.completedDate || '');
    } else {
      // 신규 등록 시 기본값 초기화
      setTitle('');
      setAuthor('');
      setStatus('wish');
      setRating(5);
      setCoverUrl('/covers/cloud_bread.png');
      setReview('');
      setChildReview('');
      
      // 오늘 날짜 기본 세팅 함수
      const today = new Date().toISOString().split('T')[0];
      setStartDate('');
      setCompletedDate('');
    }
    setCustomCoverOpen(false);
    setCustomUrlInput('');
  }, [selectedBook, isOpen]);

  // 상태가 바뀔 때 날짜 자동 입력 편의 기능
  const handleStatusChange = (newStatus: 'wish' | 'reading' | 'completed') => {
    setStatus(newStatus);
    const today = new Date().toISOString().split('T')[0];
    
    if (newStatus === 'reading') {
      if (!startDate) setStartDate(today);
      setCompletedDate('');
    } else if (newStatus === 'completed') {
      if (!startDate) setStartDate(today);
      if (!completedDate) setCompletedDate(today);
    } else {
      setStartDate('');
      setCompletedDate('');
    }
  };

  if (!isOpen || !currentProfile) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const bookData = {
      profileId: currentProfile.id,
      title: title.trim(),
      author: author.trim() || '작가 미상',
      coverUrl,
      status,
      rating: status === 'completed' ? rating : 0,
      review: review.trim(),
      childReview: childReview.trim(),
      startDate: status !== 'wish' ? startDate : '',
      completedDate: status === 'completed' ? completedDate : '',
    };

    if (isEdit && selectedBook) {
      updateBook({
        ...bookData,
        id: selectedBook.id,
      });
    } else {
      addBook(bookData);
    }

    onClose();
  };

  const handleDelete = () => {
    if (selectedBook && confirm(`'${title}' 동화책을 책장에서 빼시겠습니까?`)) {
      deleteBook(selectedBook.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-text/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-3xl bg-brand-cream border-3 border-brand-text rounded-3xl p-6 md:p-8 shadow-[8px_8px_0px_rgba(51,63,85,1)] relative max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-white border-2 border-brand-text rounded-full hover:bg-brand-peach-light hover:text-brand-peach active:translate-y-[2px] transition-all z-10"
        >
          <X className="w-5 h-5 text-brand-text" />
        </button>

        <h2 className="text-2xl md:text-3xl font-jua text-brand-text mb-6 flex items-center gap-2">
          <span>📖</span> {isEdit ? '그림책 소식 수정하기' : '책장에 새 그림책 올리기'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
            
            {/* 왼쪽: 표지 이미지 선택 및 정보 */}
            <div className="md:col-span-4 space-y-4 flex flex-col">
              <label className="block text-sm font-jua text-brand-text">그림책 표지</label>
              
              {/* 이미지 미리보기 */}
              <div className="w-full aspect-[4/5] md:aspect-[3/4] bg-white border-3 border-brand-text rounded-2xl relative overflow-hidden flex items-center justify-center shadow-[4px_4px_0px_rgba(51,63,85,1)] bg-brand-cream shrink-0">
                {coverUrl ? (
                  <Image
                    src={coverUrl}
                    alt="Cover preview"
                    fill
                    className="object-cover"
                    unoptimized={coverUrl.startsWith('http')}
                  />
                ) : (
                  <div className="text-center p-4">
                    <BookOpen className="w-12 h-12 text-brand-peach/40 mx-auto mb-1" />
                    <span className="text-xs font-jua text-brand-muted">표지 대기 중</span>
                  </div>
                )}
              </div>

              {/* 기본 프리셋 표지 선택기 */}
              <div className="space-y-2">
                <span className="text-xs font-jua text-brand-muted block">추천 표지 일러스트</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {PRESET_COVERS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => {
                        setCoverUrl(preset.url);
                        setCustomCoverOpen(false);
                      }}
                      className={`px-1.5 py-1 text-[10px] font-jua rounded-lg border-2 border-brand-text transition-all ${
                        coverUrl === preset.url && !customCoverOpen
                          ? 'bg-brand-yellow font-bold'
                          : 'bg-white hover:bg-brand-cream/50'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setCustomCoverOpen(!customCoverOpen)}
                  className="w-full text-center text-[10px] font-jua text-brand-blue hover:underline py-1"
                >
                  {customCoverOpen ? '프리셋 선택으로 돌아가기' : '직접 이미지 주소(URL) 입력하기'}
                </button>

                {customCoverOpen && (
                  <div className="space-y-1.5 p-2 bg-white border-2 border-brand-text rounded-xl animate-in slide-in-from-top-1">
                    <input
                      type="url"
                      value={customUrlInput}
                      onChange={(e) => {
                        setCustomUrlInput(e.target.value);
                        setCoverUrl(e.target.value);
                      }}
                      placeholder="https://... 이미지 URL"
                      className="w-full px-2 py-1 border border-brand-text rounded-lg text-xs font-noto"
                    />
                    <span className="text-[9px] text-brand-muted font-noto block leading-snug">
                      인터넷상의 이미지 주소(URL)를 복사해서 붙여넣으시면 아기자기한 표지로 등록됩니다!
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 오른쪽: 입력 폼 내용 */}
            <div className="md:col-span-8 space-y-4">
              
              {/* 제목 & 작가 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-jua text-brand-text mb-1">그림책 제목</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="예: 구름빵"
                    className="w-full px-3 py-2 border-2 border-brand-text rounded-xl font-jua text-sm text-brand-text focus:outline-none focus:bg-brand-yellow-light/20"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-jua text-brand-text mb-1">지은이 (글/그림 작가)</label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="예: 백희나"
                    className="w-full px-3 py-2 border-2 border-brand-text rounded-xl font-jua text-sm text-brand-text focus:outline-none focus:bg-brand-yellow-light/20"
                  />
                </div>
              </div>

              {/* 독서 진행 상태 */}
              <div>
                <label className="block text-sm font-jua text-brand-text mb-2">어느 만큼 읽었나요?</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['wish', 'reading', 'completed'] as const).map((s) => {
                    const label = s === 'wish' ? '읽고 싶어요 ✨' : s === 'reading' ? '읽는 중 📖' : '다 읽었어요! 🎉';
                    const bg = s === 'wish' ? 'hover:bg-brand-yellow/10' : s === 'reading' ? 'hover:bg-brand-blue/10' : 'hover:bg-brand-green/10';
                    const activeBg = s === 'wish' ? 'bg-brand-yellow' : s === 'reading' ? 'bg-brand-blue' : 'bg-brand-green';
                    
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleStatusChange(s)}
                        className={`py-2 border-2 border-brand-text font-jua text-xs rounded-xl shadow-[2px_2px_0px_rgba(51,63,85,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_rgba(51,63,85,1)] active:translate-y-[2px] transition-all ${
                          status === s ? `${activeBg} font-bold` : `bg-white ${bg}`
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 날짜 입력 섹션 */}
              {status !== 'wish' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border-2 border-brand-text p-3 rounded-2xl shadow-[3px_3px_0px_rgba(51,63,85,1)] animate-in slide-in-from-top-2 duration-150">
                  <div>
                    <label className="flex items-center gap-1 text-xs font-jua text-brand-text mb-1">
                      <Calendar className="w-3.5 h-3.5 text-brand-blue" />
                      <span>책 읽기 시작한 날</span>
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-2 py-1.5 border border-brand-text rounded-xl font-jua text-xs text-brand-text focus:outline-none"
                    />
                  </div>

                  {status === 'completed' && (
                    <div className="animate-in fade-in duration-300">
                      <label className="flex items-center gap-1 text-xs font-jua text-brand-text mb-1">
                        <Calendar className="w-3.5 h-3.5 text-brand-green" />
                        <span>다 읽고 완독한 날</span>
                      </label>
                      <input
                        type="date"
                        value={completedDate}
                        onChange={(e) => setCompletedDate(e.target.value)}
                        className="w-full px-2 py-1.5 border border-brand-text rounded-xl font-jua text-xs text-brand-text focus:outline-none"
                        required={status === 'completed'}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* 다 읽었을 때 평점 (하트 모양) */}
              {status === 'completed' && (
                <div className="flex items-center gap-4 bg-brand-peach-light/40 border-2 border-brand-peach p-3 rounded-2xl shadow-[3px_3px_0px_rgba(255,123,123,0.3)] animate-in slide-in-from-top-2">
                  <span className="text-xs font-jua text-brand-text flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-brand-peach" />
                    우리 아이가 얼마나 좋아했나요? (도서 선호도 별점)
                  </span>
                  
                  <div className="flex gap-1 text-brand-peach cursor-pointer">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="transition-transform hover:scale-125"
                      >
                        <Heart
                          className={`w-6 h-6 ${star <= rating ? 'fill-brand-peach text-brand-peach' : 'text-brand-muted/30'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 엄마/아빠의 한마디 (느낀 점/기록) */}
              <div>
                <label className="block text-sm font-jua text-brand-text mb-1">엄마/아빠의 관찰 기록 📝</label>
                <textarea
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder="예: 책을 읽고 자존감과 배려에 대해 따뜻한 이야기를 나눠보았습니다. 그림체가 이뻐 아이가 유독 오랫동안 바라보던 책이네요."
                  rows={2}
                  className="w-full px-3 py-2 border-2 border-brand-text rounded-xl font-noto text-sm text-brand-text focus:outline-none focus:bg-brand-yellow-light/20 resize-none"
                />
              </div>

              {/* 우리 아이 말 한마디 - 칠판 테마의 스페셜 메모 */}
              <div className="bg-brand-yellow/20 border-3 border-brand-text p-4 rounded-3xl relative shadow-[4px_4px_0px_rgba(51,63,85,1)]">
                
                {/* 칠판 상단 고정 핀 데코레이션 */}
                <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 px-4 py-0.5 bg-brand-peach border-2 border-brand-text rounded-full text-[9px] font-jua text-white shadow-[1px_1px_0px_rgba(51,63,85,1)]">
                  우리 아이 생생 한마디 💬
                </div>

                <label className="block text-xs font-jua text-brand-text mb-1 pt-1">
                  💡 {currentProfile.name}(이)가 책을 읽은 뒤 남긴 멋진 말이나 소감은 무엇인가요?
                </label>
                
                <textarea
                  value={childReview}
                  onChange={(e) => setChildReview(e.target.value)}
                  placeholder="아이의 말: '엄마 나도 구름빵 먹고 하늘을 훨훨 날아서 아빠한테 가보고 싶어!'"
                  rows={2}
                  className="w-full px-3 py-2 bg-white/70 border-2 border-dashed border-brand-text/30 rounded-xl font-jua text-sm text-brand-text placeholder-brand-muted/50 focus:outline-none focus:bg-white resize-none"
                />
              </div>

            </div>
          </div>

          {/* 모달 하단 버튼 섹션 */}
          <div className="flex items-center justify-between border-t-2 border-dashed border-brand-text/10 pt-6">
            
            {/* 삭제 버튼 (수정 모드일 때만 노출) */}
            {isEdit ? (
              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-1 px-4 py-2 border-2 border-brand-text text-brand-peach hover:bg-brand-peach-light rounded-xl hover:translate-y-[-1px] transition-all font-jua text-sm"
              >
                <Trash2 className="w-4 h-4" />
                <span>책장에서 빼기</span>
              </button>
            ) : (
              <div />
            )}

            {/* 저장/완료 버튼 */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-white border-2 border-brand-text rounded-xl hover:bg-brand-cream/50 transition-all font-jua text-sm"
              >
                취소
              </button>
              
              <button
                type="submit"
                className="flex items-center gap-1.5 px-6 py-2 bg-brand-green border-2 border-brand-text text-brand-text font-jua rounded-xl shadow-[3px_3px_0px_rgba(51,63,85,1)] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_rgba(51,63,85,1)] active:translate-y-[2px] active:shadow-[1px_1px_0px_rgba(51,63,85,1)] transition-all text-sm font-bold"
              >
                <Save className="w-4 h-4" />
                <span>{isEdit ? '수정 완료' : '책에 물주기 (등록)'}</span>
              </button>
            </div>

          </div>
        </form>

      </div>
    </div>
  );
}
