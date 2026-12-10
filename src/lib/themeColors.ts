import type { ProfileColor } from '@/types/storybook';

export interface ProfileThemeToken {
  key: ProfileColor;
  label: string;
  swatchHex: string;
  bg: string;
  bgLight: string;
  bgSoft: string;
  text: string;
  textOnBg: string;
  border: string;
  pill: string;
  avatarBadge: string;
  highlightText: string;
}

export const PROFILE_THEMES: Record<ProfileColor, ProfileThemeToken> = {
  'brand-peach': {
    key: 'brand-peach',
    label: '코랄 피치',
    swatchHex: '#E86A58',
    bg: 'bg-[#E86A58]',
    bgLight: 'bg-[#FFF1EE]',
    bgSoft: 'bg-[#FFE0DC]',
    text: 'text-[#B54132]',
    textOnBg: 'text-white',
    border: 'border-[#E86A58]',
    pill: 'bg-[#FFE0DC] text-[#1F352E] border-2 border-[#1F352E]',
    avatarBadge: 'bg-[#E86A58] text-white border-2 border-[#1F352E]',
    highlightText: 'text-[#C94C3B]',
  },
  'brand-blue': {
    key: 'brand-blue',
    label: '하늘 미스트',
    swatchHex: '#4EA5C8',
    bg: 'bg-[#4EA5C8]',
    bgLight: 'bg-[#EDF8FC]',
    bgSoft: 'bg-[#DCF2F7]',
    text: 'text-[#216E8C]',
    textOnBg: 'text-white',
    border: 'border-[#4EA5C8]',
    pill: 'bg-[#DCF2F7] text-[#1F352E] border-2 border-[#1F352E]',
    avatarBadge: 'bg-[#4EA5C8] text-white border-2 border-[#1F352E]',
    highlightText: 'text-[#247392]',
  },
  'brand-green': {
    key: 'brand-green',
    label: '새싹 민트',
    swatchHex: '#3DA882',
    bg: 'bg-[#3DA882]',
    bgLight: 'bg-[#ECF9F3]',
    bgSoft: 'bg-[#D5F3E6]',
    text: 'text-[#1F6E52]',
    textOnBg: 'text-white',
    border: 'border-[#3DA882]',
    pill: 'bg-[#D5F3E6] text-[#1F352E] border-2 border-[#1F352E]',
    avatarBadge: 'bg-[#3DA882] text-white border-2 border-[#1F352E]',
    highlightText: 'text-[#24785A]',
  },
  'brand-purple': {
    key: 'brand-purple',
    label: '라벤더 포도',
    swatchHex: '#8C6BB1',
    bg: 'bg-[#8C6BB1]',
    bgLight: 'bg-[#F5F1FB]',
    bgSoft: 'bg-[#EFE8FA]',
    text: 'text-[#5E4182]',
    textOnBg: 'text-white',
    border: 'border-[#8C6BB1]',
    pill: 'bg-[#EFE8FA] text-[#1F352E] border-2 border-[#1F352E]',
    avatarBadge: 'bg-[#8C6BB1] text-white border-2 border-[#1F352E]',
    highlightText: 'text-[#6A4A91]',
  },
  'brand-yellow': {
    key: 'brand-yellow',
    label: '햇살 꿀빛',
    swatchHex: '#F4B942',
    bg: 'bg-[#F4B942]',
    bgLight: 'bg-[#FFF9E6]',
    bgSoft: 'bg-[#FFF4C7]',
    text: 'text-[#8C5B00]',
    textOnBg: 'text-[#1F352E]',
    border: 'border-[#F4B942]',
    pill: 'bg-[#FFF4C7] text-[#1F352E] border-2 border-[#1F352E]',
    avatarBadge: 'bg-[#F4B942] text-[#1F352E] border-2 border-[#1F352E]',
    highlightText: 'text-[#9B6500]',
  },
};

export const PROFILE_COLOR_OPTIONS: ProfileThemeToken[] = [
  PROFILE_THEMES['brand-peach'],
  PROFILE_THEMES['brand-blue'],
  PROFILE_THEMES['brand-green'],
  PROFILE_THEMES['brand-purple'],
  PROFILE_THEMES['brand-yellow'],
];

export function getProfileTheme(color?: string): ProfileThemeToken {
  if (color && color in PROFILE_THEMES) {
    return PROFILE_THEMES[color as ProfileColor];
  }
  return PROFILE_THEMES['brand-peach'];
}
