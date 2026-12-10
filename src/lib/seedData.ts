import type { AiReadingGuide, Book, ChildProfile } from '@/types/storybook';

export interface PresetCoverOption {
  title: string;
  author: string;
  coverUrl: string;
  label: string;
}

export const PRESET_COVERS: PresetCoverOption[] = [
  {
    title: '구름빵',
    author: '백희나',
    coverUrl: '/covers/cloud_bread.png',
    label: '구름빵 (수채화)',
  },
  {
    title: '강아지 똥',
    author: '권정생',
    coverUrl: '/covers/puppy_dung.png',
    label: '강아지 똥 (따뜻한 동화)',
  },
  {
    title: '무지개 물고기',
    author: '마르쿠스 피스터',
    coverUrl: '/covers/rainbow_fish.png',
    label: '무지개 물고기 (반짝 바다)',
  },
];

export const INITIAL_PROFILES: ChildProfile[] = [
  {
    id: '1',
    name: '민우',
    avatar: '🦁',
    color: 'brand-peach',
    ageGroup: '만 4세',
    className: '꽃잎반',
  },
  {
    id: '2',
    name: '서아',
    avatar: '🐰',
    color: 'brand-blue',
    ageGroup: '만 3세',
    className: '새싹반',
  },
];

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'b1',
    profileId: '1',
    title: '구름빵',
    author: '백희나',
    coverUrl: '/covers/cloud_bread.png',
    status: 'completed',
    rating: 5,
    review:
      '비 오는 날 아침, 나뭇가지에 걸린 구름으로 빵을 만들어 먹고 하늘을 둥둥 나는 기발한 상상력을 보여주는 그림책입니다.',
    childReview: '엄마 나도 구름빵 먹고 하늘 날아보고 싶어! 너무 신기해!',
    aiQuestions: {
      questions: [
        '구름으로 빵을 만든다면 어떤 맛과 향이 날까?',
        '민우가 하늘을 날 수 있다면 가장 먼저 어디로 가보고 싶어?',
        '비 오는 날 우리 집 창밖 구름은 어떤 모양처럼 보였어?',
      ],
      activityTitle: '몽글몽글 구름빵 솜 놀이',
      activityDesc:
        '도화지에 빵 모양을 그린 뒤 하얀 솜과 파스텔로 구름빵을 꾸미고, 가족에게 전하고 싶은 따뜻한 마음을 말풍선으로 붙여 보아요.',
      fairyLetter:
        '민우야! 비 오는 날에도 반짝이는 상상력으로 하늘을 날아오른 너의 마음이 정말 멋져. 다음 동화 여행도 함께 떠나자!',
    },
    ttsVoice: 'Kore',
    startDate: '2026-10-12',
    completedDate: '2026-10-15',
  },
  {
    id: 'b2',
    profileId: '1',
    title: '강아지 똥',
    author: '권정생',
    coverUrl: '/covers/puppy_dung.png',
    status: 'completed',
    rating: 5,
    review:
      '세상의 가장 보잘것없는 것조차 소중하고 고귀한 쓰임새가 있음을 알려주는 감동적인 한국 명작 동화입니다.',
    childReview: '민들레 꽃을 위해 강아지똥이 꼭 안아주는 장면에서 마음이 따뜻해졌어요.',
    aiQuestions: [],
    ttsVoice: 'Aoede',
    startDate: '2026-11-08',
    completedDate: '2026-11-14',
  },
  {
    id: 'b3',
    profileId: '1',
    title: '무지개 물고기',
    author: '마르쿠스 피스터',
    coverUrl: '/covers/rainbow_fish.png',
    status: 'reading',
    rating: 0,
    review:
      '친구들과 진정한 우정을 나누고 나눔의 가치를 알아가는 깊은 울림의 동화책입니다.',
    childReview: '반짝반짝 비늘이 너무 예뻐서 친구한테도 하나 나눠 주고 싶어요!',
    aiQuestions: [],
    ttsVoice: 'Puck',
    startDate: '2026-12-03',
    completedDate: '',
  },
  {
    id: 'b4',
    profileId: '2',
    title: '무지개 물고기',
    author: '마르쿠스 피스터',
    coverUrl: '/covers/rainbow_fish.png',
    status: 'completed',
    rating: 4,
    review:
      '나누었을 때 더 행복해지는 기쁨에 대해 서아와 함께 이야기를 나눴습니다.',
    childReview:
      '물고기가 반짝이 비늘을 친구들한테 나누어 주니까 다 같이 반짝여서 행복해 보여요!',
    aiQuestions: [],
    ttsVoice: 'Kore',
    startDate: '2026-11-18',
    completedDate: '2026-11-22',
  },
  {
    id: 'b5',
    profileId: '2',
    title: '구름빵',
    author: '백희나',
    coverUrl: '/covers/cloud_bread.png',
    status: 'wish',
    rating: 0,
    review:
      '고양이 가족들의 비 오는 날 따뜻한 아침 식사를 보며 가족의 정에 대해 이야기를 나누려 합니다.',
    childReview: '하늘을 날아서 아빠한테 빵을 주는 고양이가 정말 착해 보여요!',
    aiQuestions: [],
    ttsVoice: 'Aoede',
    startDate: '',
    completedDate: '',
  },
];

export function normalizeAiReadingGuide(raw: unknown): AiReadingGuide | null {
  if (!raw) return null;

  if (Array.isArray(raw)) {
    const questions = raw
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
    if (questions.length === 0) return null;
    return {
      questions,
      activityTitle: '',
      activityDesc: '',
      fairyLetter: '',
    };
  }

  if (typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    const questions = Array.isArray(obj.questions)
      ? obj.questions
          .map((item) => (typeof item === 'string' ? item.trim() : ''))
          .filter(Boolean)
      : [];
    const activityTitle =
      typeof obj.activityTitle === 'string' ? obj.activityTitle.trim() : '';
    const activityDesc =
      typeof obj.activityDesc === 'string' ? obj.activityDesc.trim() : '';
    const fairyLetter =
      typeof obj.fairyLetter === 'string' ? obj.fairyLetter.trim() : '';

    if (!questions.length && !activityTitle && !activityDesc && !fairyLetter) {
      return null;
    }

    return {
      questions,
      activityTitle,
      activityDesc,
      fairyLetter,
    };
  }

  return null;
}
