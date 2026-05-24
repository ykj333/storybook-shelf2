'use client';

import React, { useState } from 'react';
import { useBook } from '@/context/BookContext';
import { X, Plus, Trash2 } from 'lucide-react';

interface ProfileSelectorProps {
  isOpen: boolean;
  onClose: () => void;
}

const AVATARS = ['🦁', '🐰', '🐼', '🦊', '🐱', '🐻', '🐨', '🐸'];
const COLORS = [
  { value: 'brand-peach', label: '피치 핑크', bg: 'bg-brand-peach' },
  { value: 'brand-blue', label: '하늘 블루', bg: 'bg-brand-blue' },
  { value: 'brand-green', label: '민트 그린', bg: 'bg-brand-green' },
  { value: 'brand-purple', label: '라벤더 퍼플', bg: 'bg-brand-purple' },
  { value: 'brand-yellow', label: '버터 옐로우', bg: 'bg-brand-yellow' },
];

export default function ProfileSelector({ isOpen, onClose }: ProfileSelectorProps) {
  const { profiles, addProfile, deleteProfile } = useBook();
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('🦁');
  const [selectedColor, setSelectedColor] = useState('brand-peach');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addProfile(name.trim(), selectedAvatar, selectedColor);
    setName('');
    setSelectedAvatar('🦁');
    setSelectedColor('brand-peach');
  };

  // 아바타 색상 매핑
  const getColorClass = (color: string) => {
    switch (color) {
      case 'brand-peach': return 'bg-brand-peach text-white';
      case 'brand-blue': return 'bg-brand-blue text-white';
      case 'brand-green': return 'bg-brand-green text-white';
      case 'brand-purple': return 'bg-brand-purple text-white';
      case 'brand-yellow': return 'bg-brand-yellow text-brand-text';
      default: return 'bg-brand-peach text-white';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-text/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-brand-cream border-3 border-brand-text rounded-3xl p-6 md:p-8 shadow-[8px_8px_0px_rgba(51,63,85,1)] relative max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-white border-2 border-brand-text rounded-full hover:bg-brand-peach-light hover:text-brand-peach active:translate-y-[2px] transition-all"
        >
          <X className="w-5 h-5 text-brand-text" />
        </button>

        <h2 className="text-2xl md:text-3xl font-jua text-brand-text mb-6 flex items-center gap-2">
          <span>👶</span> 우리 아이 프로필 관리
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          
          {/* 1. 새로운 프로필 등록 폼 */}
          <div className="bg-white border-2 border-brand-text rounded-2xl p-4 shadow-[4px_4px_0px_rgba(51,63,85,1)]">
            <h3 className="text-lg font-jua text-brand-text mb-4 border-b-2 border-dashed border-brand-text pb-2">
              ✏️ 새로운 아이 등록
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* 이름 */}
              <div>
                <label className="block text-sm font-jua text-brand-text mb-1">아이 이름</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="예: 예담, 민호"
                  maxLength={10}
                  className="w-full px-3 py-2 border-2 border-brand-text rounded-xl font-jua text-sm text-brand-text focus:outline-none focus:bg-brand-yellow-light/20"
                  required
                />
              </div>

              {/* 아바타 이모지 */}
              <div>
                <label className="block text-sm font-jua text-brand-text mb-2">아바타 선택</label>
                <div className="grid grid-cols-4 gap-2">
                  {AVATARS.map((avatar) => (
                    <button
                      key={avatar}
                      type="button"
                      onClick={() => setSelectedAvatar(avatar)}
                      className={`h-10 rounded-xl border-2 border-brand-text text-xl flex items-center justify-center transition-all ${
                        selectedAvatar === avatar
                          ? 'bg-brand-yellow scale-105 shadow-[2px_2px_0px_rgba(51,63,85,1)]'
                          : 'bg-white hover:bg-brand-cream/50'
                      }`}
                    >
                      {avatar}
                    </button>
                  ))}
                </div>
              </div>

              {/* 테마 색상 */}
              <div>
                <label className="block text-sm font-jua text-brand-text mb-2">테마 컬러</label>
                <div className="flex gap-2 justify-between">
                  {COLORS.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      title={color.label}
                      onClick={() => setSelectedColor(color.value)}
                      className={`w-7 h-7 rounded-full border-2 border-brand-text flex items-center justify-center transition-all ${color.bg} ${
                        selectedColor === color.value ? 'scale-125 ring-2 ring-brand-text ring-offset-2' : 'hover:scale-105'
                      }`}
                    >
                      {selectedColor === color.value && <span className="text-white text-xs">✓</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* 등록 버튼 */}
              <button
                type="submit"
                className="w-full py-2 bg-brand-green border-2 border-brand-text text-brand-text font-jua rounded-xl shadow-[3px_3px_0px_rgba(51,63,85,1)] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_rgba(51,63,85,1)] active:translate-y-[2px] active:shadow-[1px_1px_0px_rgba(51,63,85,1)] transition-all flex items-center justify-center gap-1 mt-6"
              >
                <Plus className="w-4 h-4" />
                <span>등록 완료</span>
              </button>

            </form>
          </div>

          {/* 2. 기존 프로필 관리 */}
          <div className="flex flex-col">
            <h3 className="text-lg font-jua text-brand-text mb-4">
              📋 등록된 아이들 ({profiles.length})
            </h3>
            <div className="flex-1 space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {profiles.length === 0 ? (
                <div className="text-center py-12 text-brand-muted font-jua">
                  등록된 아이가 없어요.<br />왼쪽에서 등록해 주세요!
                </div>
              ) : (
                profiles.map((profile) => (
                  <div
                    key={profile.id}
                    className="flex items-center justify-between p-3 bg-white border-2 border-brand-text rounded-2xl shadow-[3px_3px_0px_rgba(51,63,85,1)]"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-9 h-9 rounded-full flex items-center justify-center text-lg ${getColorClass(profile.color)}`}>
                        {profile.avatar}
                      </span>
                      <span className="font-jua text-brand-text">{profile.name}</span>
                    </div>
                    
                    {/* 프로필이 1개만 남았을 때는 삭제하지 못하게 제어 (최소 1개의 프로필 필요) */}
                    {profiles.length > 1 && (
                      <button
                        onClick={() => {
                          if (confirm(`${profile.name}의 독서 프로필을 삭제하시겠습니까?`)) {
                            deleteProfile(profile.id);
                          }
                        }}
                        className="p-2 text-brand-muted hover:text-brand-peach hover:bg-brand-peach-light rounded-xl border-2 border-transparent hover:border-brand-text active:translate-y-[1px] transition-all"
                        title="프로필 삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
