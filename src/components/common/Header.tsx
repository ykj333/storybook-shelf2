'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, BookOpen, Check, ChevronDown, Home, Plus, User } from 'lucide-react';
import { useBook } from '@/context/BookContext';
import { getProfileTheme } from '@/lib/themeColors';
import ProfileSelector from '@/components/profile/ProfileSelector';

const NAV_ITEMS = [
  { name: '홈 대시보드', href: '/', icon: Home },
  { name: '우리 아이 서재', href: '/books', icon: BookOpen },
  { name: '성장 리포트', href: '/report', icon: BarChart3 },
];

export default function Header() {
  const pathname = usePathname();
  const { profiles, currentProfile, selectProfile, mounted } = useBook();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [dropdownOpen]);

  const activeTheme = getProfileTheme(currentProfile?.color);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full print:hidden transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled
            ? 'bg-[#FAF7F0]/95 backdrop-blur-md border-b-2 border-[#1F352E] shadow-[0_3px_0_rgba(31,53,46,0.12)]'
            : 'bg-[#FAF7F0]/85 backdrop-blur-sm border-b-2 border-[#1F352E]/10'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* 브랜드 워드마크 */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <span
              className="w-9 h-9 rounded-xl bg-[#D5F3E6] border-2 border-[#1F352E] flex items-center justify-center text-xl shadow-[0_2px_0_#1F352E] transition-transform duration-150 group-hover:-translate-y-0.5"
              aria-hidden="true"
            >
              🌳
            </span>
            <span className="text-xl sm:text-2xl font-jua text-[#1F352E] tracking-tight whitespace-nowrap">
              아이그림책 숲
            </span>
          </Link>

          {/* 데스크톱 단일 행 내비게이션 */}
          <nav
            aria-label="주 메뉴"
            className="hidden md:flex items-center gap-2 shrink-0"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-jua text-[15px] whitespace-nowrap border-2 transition-[background-color,border-color,transform,box-shadow,color] duration-150 ${
                    isActive
                      ? 'bg-[#FFF4C7] border-[#1F352E] text-[#1F352E] shadow-[0_3px_0_#1F352E]'
                      : 'border-transparent text-[#52665E] hover:text-[#1F352E] hover:bg-white/80'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* 아이 프로필 셀렉터 */}
          <div className="relative shrink-0" ref={dropdownRef}>
            {!mounted ? (
              <div className="w-32 sm:w-40 h-10 bg-white border-2 border-[#1F352E]/20 rounded-2xl animate-pulse" />
            ) : currentProfile ? (
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                className="clay-button flex items-center gap-2 px-3 py-1.5 bg-white font-jua text-sm text-[#1F352E] whitespace-nowrap"
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-base shrink-0 ${activeTheme.avatarBadge}`}
                >
                  {currentProfile.avatar}
                </span>
                <span className="hidden sm:inline whitespace-nowrap">
                  {currentProfile.name}의 책장
                </span>
                <span className="sm:hidden whitespace-nowrap">{currentProfile.name}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#1F352E] transition-transform duration-150 ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="clay-button flex items-center gap-2 px-3.5 py-2 bg-[#E86A58] text-white font-jua text-sm whitespace-nowrap"
              >
                <User className="w-4 h-4 shrink-0" />
                <span>아이 프로필 등록</span>
              </button>
            )}

            {dropdownOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 w-64 bg-white border-2 border-[#1F352E] rounded-2xl shadow-[0_6px_0_#1F352E] overflow-hidden z-50"
              >
                <div className="px-3.5 py-2 border-b-2 border-[#1F352E] bg-[#FFF4C7]/60">
                  <p className="text-[13px] font-jua text-[#1F352E]">아이 프로필 전환</p>
                </div>

                <div className="p-1.5 max-h-60 overflow-y-auto space-y-1">
                  {profiles.map((profile) => {
                    const theme = getProfileTheme(profile.color);
                    const isSelected = currentProfile?.id === profile.id;
                    return (
                      <button
                        key={profile.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          selectProfile(profile.id);
                          setDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
                          isSelected ? `${theme.bgLight} font-medium` : 'hover:bg-[#FAF7F0]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-base shrink-0 ${theme.avatarBadge}`}
                          >
                            {profile.avatar}
                          </span>
                          <div className="min-w-0">
                            <p className="font-jua text-sm text-[#1F352E] truncate">
                              {profile.name}의 책장
                            </p>
                            <p className="text-[12px] font-noto text-[#52665E] truncate">
                              {profile.ageGroup} · {profile.className}
                            </p>
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-[#1F6E52] shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                <div className="p-2 border-t-2 border-[#1F352E] bg-[#FAF7F0]">
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      setModalOpen(true);
                    }}
                    className="clay-button w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-[#FFF4C7] text-[#1F352E] text-sm font-jua whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>+ 새로운 아이 등록</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 모바일 하단 내비게이션 바 (< md) */}
      <nav
        aria-label="모바일 주 메뉴"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-md border-t-2 border-[#1F352E] px-2 py-1.5 print:hidden"
      >
        <div className="grid grid-cols-3 gap-1.5 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl font-jua text-[12px] whitespace-nowrap border-2 transition-colors ${
                  isActive
                    ? 'bg-[#FFF4C7] border-[#1F352E] text-[#1F352E]'
                    : 'border-transparent text-[#52665E] hover:text-[#1F352E]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* 헤더 외부에서 렌더링되는 아이 프로필 관리 모달 */}
      <ProfileSelector isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
