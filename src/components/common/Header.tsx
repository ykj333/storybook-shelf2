'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useBook } from '@/context/BookContext';
import { BookOpen, BarChart3, Home, ChevronDown, User, Plus } from 'lucide-react';
import ProfileSelector from '../profile/ProfileSelector';

export default function Header() {
  const pathname = usePathname();
  const { profiles, currentProfile, selectProfile, mounted } = useBook();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const navItems = [
    { name: '홈 대시보드', href: '/', icon: Home },
    { name: '우리 아이 서재', href: '/books', icon: BookOpen },
    { name: '독서 성장 리포트', href: '/report', icon: BarChart3 },
  ];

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
    <>
      <header className="sticky top-0 z-40 w-full px-4 py-3 bg-brand-cream/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 py-2 px-6 clay-card">
          {/* 로고 */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-3xl animate-bounce">🌳</span>
            <span className="text-2xl font-jua text-brand-text tracking-wide group-hover:scale-105 transition-transform">
              아이그림책 숲
            </span>
          </Link>

          {/* 네비게이션 */}
          <nav className="flex items-center gap-2 md:gap-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm md:text-base font-jua transition-all ${
                    isActive
                      ? 'bg-brand-yellow border-2 border-brand-text text-brand-text shadow-[2px_2px_0px_rgba(51,63,85,1)] translate-y-[-1px]'
                      : 'text-brand-muted hover:text-brand-text hover:bg-brand-yellow-light/50 border-2 border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 md:w-5 md:h-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* 프로필 셀렉터 */}
          <div className="relative">
            {!mounted ? (
              <div className="w-36 h-10 bg-brand-cream border-2 border-brand-text/10 rounded-2xl animate-pulse" />
            ) : currentProfile ? (
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-brand-text rounded-2xl shadow-[3px_3px_0px_rgba(51,63,85,1)] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_rgba(51,63,85,1)] active:translate-y-[2px] active:shadow-[1px_1px_0px_rgba(51,63,85,1)] transition-all font-jua"
              >
                <span className={`w-8 h-8 rounded-full flex items-center justify-center text-lg ${getColorClass(currentProfile.color)}`}>
                  {currentProfile.avatar}
                </span>
                <span className="text-brand-text hidden sm:inline">{currentProfile.name}의 책장</span>
                <ChevronDown className={`w-4 h-4 text-brand-text transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
            ) : (
              <button
                onClick={() => setModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-brand-peach text-white border-2 border-brand-text rounded-2xl shadow-[3px_3px_0px_rgba(51,63,85,1)] font-jua"
              >
                <User className="w-5 h-5" />
                <span>아이 프로필 등록</span>
              </button>
            )}

            {/* 프로필 드롭다운 */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-3 w-56 bg-white border-3 border-brand-text rounded-2xl shadow-[5px_5px_0px_rgba(51,63,85,1)] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                <div className="p-2 border-b-2 border-brand-text bg-brand-yellow-light/30">
                  <p className="text-xs font-noto text-brand-muted px-2 py-1">아이 프로필 전환</p>
                </div>
                <div className="p-1 max-h-60 overflow-y-auto">
                  {profiles.map((profile) => (
                    <button
                      key={profile.id}
                      onClick={() => {
                        selectProfile(profile.id);
                        setDropdownOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-brand-yellow-light transition-colors ${
                        currentProfile?.id === profile.id ? 'bg-brand-yellow-light/60 font-bold' : ''
                      }`}
                    >
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-base ${getColorClass(profile.color)}`}>
                        {profile.avatar}
                      </span>
                      <span className="font-jua text-brand-text text-sm">{profile.name}의 책장</span>
                    </button>
                  ))}
                </div>
                <div className="p-1 border-t-2 border-brand-text bg-brand-cream/35">
                  <button
                    onClick={() => {
                      setModalOpen(true);
                      setDropdownOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2 text-sm font-jua text-brand-peach hover:bg-brand-peach-light rounded-xl transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>새로운 아이 등록</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 자녀 프로필 추가 모달 */}
      <ProfileSelector isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
