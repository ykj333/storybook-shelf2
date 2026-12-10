'use client';

import React, { useEffect, useState } from 'react';
import { useBook } from '@/context/BookContext';
import { PROFILE_COLOR_OPTIONS, getProfileTheme } from '@/lib/themeColors';
import type { ChildProfile } from '@/types/storybook';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { Check, Plus, Trash2, UserPlus, X } from 'lucide-react';

interface ProfileSelectorProps {
  isOpen: boolean;
  onClose: () => void;
}

const AVATARS = ['🦁', '🐰', '🐼', '🦊', '🐱', '🐻', '🐨', '🐸'];
const AGE_GROUPS = ['만 3세', '만 4세', '만 5세'];
const CLASS_NAMES = ['꽃잎반', '새싹반', '별빛반'];

export default function ProfileSelector({ isOpen, onClose }: ProfileSelectorProps) {
  const {
    profiles,
    currentProfileId,
    selectProfile,
    addProfile,
    deleteProfile,
    syncError,
  } = useBook();

  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('🦁');
  const [selectedColor, setSelectedColor] = useState('brand-peach');
  const [ageGroup, setAgeGroup] = useState('만 4세');
  const [className, setClassName] = useState('꽃잎반');
  const [submitting, setSubmitting] = useState(false);
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [profileToDelete, setProfileToDelete] = useState<ChildProfile | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !profileToDelete) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, profileToDelete]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || submitting) return;

    setSubmitting(true);
    setFormNotice(null);

    const created = await addProfile({
      name: trimmedName,
      avatar: selectedAvatar,
      color: selectedColor,
      ageGroup,
      className,
    });

    setSubmitting(false);

    if (created) {
      selectProfile(created.id);
      setName('');
      setSelectedAvatar('🦁');
      setSelectedColor('brand-peach');
      setAgeGroup('만 4세');
      setClassName('꽃잎반');
      setFormNotice(`${created.name} 프로필을 등록하고 서재를 전환했어요.`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!profileToDelete || deleting) return;
    setDeleting(true);
    await deleteProfile(profileToDelete.id);
    setDeleting(false);
    setProfileToDelete(null);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-[#1F352E]/50 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        onClick={onClose}
      >
        <div
          className="w-full max-w-2xl max-h-[90dvh] flex flex-col bg-[#FAF7F0] border-2 border-[#1F352E] rounded-3xl shadow-[0_8px_0_#1F352E] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* 고정 모달 헤더 */}
          <div className="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-7 py-4 bg-white border-b-2 border-[#1F352E]">
            <h2
              id="profile-modal-title"
              className="text-xl sm:text-2xl font-jua text-[#1F352E] flex items-center gap-2"
            >
              <span aria-hidden="true">🧸</span>
              <span>우리 아이 프로필 관리</span>
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="프로필 창 닫기"
              className="w-9 h-9 rounded-full bg-[#FAF7F0] border-2 border-[#1F352E] flex items-center justify-center text-[#1F352E] hover:bg-[#FFE0DC] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 스크롤 가능한 본문 */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5">
            {syncError && (
              <div className="px-4 py-2.5 rounded-2xl bg-[#FFE0DC] border-2 border-[#1F352E] text-sm font-noto text-[#8F281C]">
                {syncError}
              </div>
            )}

            {formNotice && (
              <div className="px-4 py-2.5 rounded-2xl bg-[#D5F3E6] border-2 border-[#1F352E] text-sm font-jua text-[#1F352E]">
                {formNotice}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* 1. 새로운 아이 등록 */}
              <section className="bg-white border-2 border-[#1F352E] rounded-2xl p-4 sm:p-5 shadow-[0_4px_0_#1F352E]">
                <h3 className="text-lg font-jua text-[#1F352E] pb-2.5 mb-4 border-b-2 border-dashed border-[#1F352E]/20 flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-[#E86A58]" />
                  <span>+ 새로운 아이 등록</span>
                </h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="child-name-input"
                      className="block text-sm font-jua text-[#1F352E] mb-1.5"
                    >
                      아이 이름
                    </label>
                    <input
                      id="child-name-input"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="예: 민우, 서아"
                      maxLength={12}
                      required
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border-2 border-[#1F352E] rounded-xl font-jua text-sm text-[#1F352E] placeholder:text-[#52665E]/60 focus:outline-none focus:bg-white"
                    />
                  </div>

                  {/* 연령 & 반 선택 */}
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <span className="block text-sm font-jua text-[#1F352E] mb-1.5">
                        연령
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {AGE_GROUPS.map((age) => (
                          <button
                            key={age}
                            type="button"
                            onClick={() => setAgeGroup(age)}
                            className={`py-2 px-2 rounded-xl border-2 border-[#1F352E] font-jua text-[13px] whitespace-nowrap transition-colors ${
                              ageGroup === age
                                ? 'bg-[#F4B942] text-[#1F352E]'
                                : 'bg-[#FAF7F0] text-[#52665E] hover:bg-white'
                            }`}
                          >
                            {age}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-sm font-jua text-[#1F352E] mb-1.5">
                        반 이름
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {CLASS_NAMES.map((cls) => (
                          <button
                            key={cls}
                            type="button"
                            onClick={() => setClassName(cls)}
                            className={`py-2 px-2 rounded-xl border-2 border-[#1F352E] font-jua text-[13px] whitespace-nowrap transition-colors ${
                              className === cls
                                ? 'bg-[#D5F3E6] text-[#1F352E]'
                                : 'bg-[#FAF7F0] text-[#52665E] hover:bg-white'
                            }`}
                          >
                            {cls}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 아바타 선택 */}
                  <div>
                    <span className="block text-sm font-jua text-[#1F352E] mb-1.5">
                      아바타 선택
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {AVATARS.map((avatar) => (
                        <button
                          key={avatar}
                          type="button"
                          onClick={() => setSelectedAvatar(avatar)}
                          aria-label={`아바타 ${avatar}`}
                          className={`h-10 rounded-xl border-2 border-[#1F352E] text-xl flex items-center justify-center transition-transform ${
                            selectedAvatar === avatar
                              ? 'bg-[#FFF4C7] scale-105 shadow-[0_2px_0_#1F352E]'
                              : 'bg-[#FAF7F0] hover:bg-white'
                          }`}
                        >
                          {avatar}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 테마 컬러 */}
                  <div>
                    <span className="block text-sm font-jua text-[#1F352E] mb-2">
                      테마 컬러
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      {PROFILE_COLOR_OPTIONS.map((colorOption) => {
                        const isSelected = selectedColor === colorOption.key;
                        return (
                          <button
                            key={colorOption.key}
                            type="button"
                            title={colorOption.label}
                            aria-label={colorOption.label}
                            onClick={() => setSelectedColor(colorOption.key)}
                            className={`w-9 h-9 rounded-full border-2 border-[#1F352E] flex items-center justify-center transition-transform ${colorOption.bg} ${
                              isSelected
                                ? 'scale-110 ring-2 ring-[#1F352E] ring-offset-2 ring-offset-white'
                                : 'hover:scale-105'
                            }`}
                          >
                            {isSelected && (
                              <Check
                                className={`w-4 h-4 ${
                                  colorOption.key === 'brand-yellow'
                                    ? 'text-[#1F352E]'
                                    : 'text-white'
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !name.trim()}
                    className="clay-button w-full py-2.5 px-4 bg-[#3DA882] text-white font-jua text-sm flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{submitting ? '등록 중...' : '등록 완료'}</span>
                  </button>
                </form>
              </section>

              {/* 2. 등록된 아이들 목록 */}
              <section className="space-y-3">
                <h3 className="text-lg font-jua text-[#1F352E] flex items-center justify-between">
                  <span>등록된 아이들</span>
                  <span className="text-sm font-jua text-[#52665E] tabular-nums">
                    {profiles.length}명
                  </span>
                </h3>

                <div className="space-y-2.5">
                  {profiles.length === 0 ? (
                    <div className="bg-white border-2 border-[#1F352E] rounded-2xl p-6 text-center text-sm font-noto text-[#52665E]">
                      등록된 아이가 없어요. 왼쪽에서 첫 번째 아이를 등록해 주세요.
                    </div>
                  ) : (
                    profiles.map((profile) => {
                      const theme = getProfileTheme(profile.color);
                      const isCurrent = profile.id === currentProfileId;
                      return (
                        <div
                          key={profile.id}
                          className={`flex items-center justify-between gap-2 p-3 rounded-2xl border-2 border-[#1F352E] shadow-[0_3px_0_#1F352E] transition-colors ${
                            isCurrent ? theme.bgLight : 'bg-white'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              selectProfile(profile.id);
                              onClose();
                            }}
                            className="flex items-center gap-3 text-left flex-1 min-w-0"
                          >
                            <span
                              className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${theme.avatarBadge}`}
                            >
                              {profile.avatar}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-jua text-base text-[#1F352E] truncate">
                                  {profile.name}
                                </span>
                                {isCurrent && (
                                  <span className="text-[12px] font-jua text-[#1F6E52] whitespace-nowrap">
                                    선택됨
                                  </span>
                                )}
                              </div>
                              <p className="text-[13px] font-noto text-[#52665E] truncate">
                                {profile.ageGroup} · {profile.className}
                              </p>
                            </div>
                          </button>

                          {profiles.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setProfileToDelete(profile)}
                              aria-label={`${profile.name} 프로필 삭제`}
                              title="프로필 삭제"
                              className="p-2 text-[#52665E] hover:text-[#C94C3B] hover:bg-[#FFE0DC] rounded-xl border-2 border-transparent hover:border-[#1F352E] transition-colors shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(profileToDelete)}
        title={`${profileToDelete?.name ?? ''} 프로필을 삭제할까요?`}
        description="프로필을 삭제하면 해당 아이의 책장 기록과 감상 메모도 함께 지워집니다."
        confirmLabel="삭제하기"
        cancelLabel="돌아가기"
        variant="danger"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setProfileToDelete(null)}
      />
    </>
  );
}
