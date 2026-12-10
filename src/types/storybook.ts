export type BookStatus = 'wish' | 'reading' | 'completed';

export type IllustrationStyle = 'watercolor' | 'crayon' | 'pastel' | 'collage';

export type TtsVoice = 'Kore' | 'Puck' | 'Aoede';

export type ProfileColor =
  | 'brand-peach'
  | 'brand-blue'
  | 'brand-green'
  | 'brand-purple'
  | 'brand-yellow';

export interface ChildProfile {
  id: string;
  name: string;
  avatar: string;
  color: ProfileColor | string;
  ageGroup: string;
  className: string;
  createdAt?: string;
}

export interface AiReadingGuide {
  questions: string[];
  activityTitle: string;
  activityDesc: string;
  fairyLetter: string;
}

export interface Book {
  id: string;
  profileId: string;
  title: string;
  author: string;
  coverUrl: string;
  status: BookStatus;
  rating: number;
  review: string;
  childReview: string;
  aiQuestions: AiReadingGuide | string[];
  ttsVoice: TtsVoice | string;
  startDate: string;
  completedDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AiModelConfigSummary {
  imageModel: string;
  imageFallbackModel: string;
  ttsModel: string;
  ttsFallbackModel: string;
  textModel: string;
  sttModel: string;
}

export interface QuotaStatus {
  kstDate: string;
  usedCount: number;
  dailyLimit: number;
  remaining: number;
  serverKeyConfigured: boolean;
  models: AiModelConfigSummary;
}
