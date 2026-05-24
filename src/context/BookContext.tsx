'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ChildProfile {
  id: string;
  name: string;
  avatar: string; // 🦁, 🐰, 🐼, 🦊, 🐱 등 귀여운 이모지
  color: string;  // brand-peach, brand-blue, brand-green 등 테마 색상 이름
}

export interface Book {
  id: string;
  profileId: string; // 연결된 자녀 프로필 ID
  title: string;
  author: string;
  coverUrl: string;
  status: 'wish' | 'reading' | 'completed';
  rating: number; // 1~5점
  review: string; // 부모님의 관점 기록
  childReview: string; // "우리 아이 말 한마디"
  startDate: string; // YYYY-MM-DD
  completedDate: string; // YYYY-MM-DD
}

interface BookContextType {
  profiles: ChildProfile[];
  currentProfileId: string;
  books: Book[];
  currentProfile: ChildProfile | undefined;
  addProfile: (name: string, avatar: string, color: string) => void;
  deleteProfile: (id: string) => void;
  selectProfile: (id: string) => void;
  addBook: (book: Omit<Book, 'id'>) => void;
  updateBook: (book: Book) => void;
  deleteBook: (id: string) => void;
  mounted: boolean;
}

const BookContext = createContext<BookContextType | undefined>(undefined);

const INITIAL_PROFILES: ChildProfile[] = [
  { id: '1', name: '민우', avatar: '🦁', color: 'brand-peach' },
  { id: '2', name: '서아', avatar: '🐰', color: 'brand-blue' },
];

const INITIAL_BOOKS: Book[] = [
  {
    id: 'b1',
    profileId: '1',
    title: '구름빵',
    author: '백희나',
    coverUrl: '/covers/cloud_bread.png',
    status: 'completed',
    rating: 5,
    review: '비 오는 날 아침, 나뭇가지에 걸린 구름으로 빵을 만들어 먹고 하늘을 둥둥 나는 기발한 상상력을 보여주는 그림책입니다.',
    childReview: '엄마 나도 구름빵 먹고 하늘 날아보고 싶어! 너무 신기해!',
    startDate: '2026-05-01',
    completedDate: '2026-05-03',
  },
  {
    id: 'b2',
    profileId: '1',
    title: '강아지 똥',
    author: '권정생',
    coverUrl: '/covers/puppy_dung.png',
    status: 'reading',
    rating: 0,
    review: '세상의 가장 보잘것없는 것 조차도 소중하고 고귀한 쓰임새가 있음을 알려주는 감동적인 한국 명작 동화입니다. 아이에게 자존감을 높여주기 좋아요.',
    childReview: '민들레 꽃을 위해 강아지똥이 안아주는 장면에서 슬프고도 기뻤어요.',
    startDate: '2026-05-18',
    completedDate: '',
  },
  {
    id: 'b3',
    profileId: '1',
    title: '무지개 물고기',
    author: '마르쿠스 피스터',
    coverUrl: '/covers/rainbow_fish.png',
    status: 'wish',
    rating: 0,
    review: '친구들과 진정한 우정을 나누고 나눔의 가치를 알아가는 깊은 울림의 동화책입니다.',
    childReview: '반짝반짝 비늘이 너무 예뻐서 꼭 한번 읽어보고 싶어요!',
    startDate: '',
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
    review: '나누었을 때 더 행복해지는 기쁨에 대해 서아와 함께 이야기를 나눴습니다.',
    childReview: '물고기가 반짝이 비늘을 친구들한테 나누어 주니까 다 같이 반짝여서 행복해 보여요!',
    startDate: '2026-05-10',
    completedDate: '2026-05-12',
  },
  {
    id: 'b5',
    profileId: '2',
    title: '구름빵',
    author: '백희나',
    coverUrl: '/covers/cloud_bread.png',
    status: 'reading',
    rating: 0,
    review: '고양이 가족들의 비 오는 날 따뜻한 아침 식사를 보며 가족의 정에 대해 이야기를 나눴습니다.',
    childReview: '하늘을 날아서 아빠한테 빵을 주는 고양이가 정말 착해요.',
    startDate: '2026-05-15',
    completedDate: '',
  },
];

export const BookProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profiles, setProfiles] = useState<ChildProfile[]>(INITIAL_PROFILES);
  const [currentProfileId, setCurrentProfileId] = useState<string>('1');
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [mounted, setMounted] = useState(false);

  // LocalStorage 로드
  useEffect(() => {
    const savedProfiles = localStorage.getItem('dreambook_profiles');
    const savedBooks = localStorage.getItem('dreambook_books');
    const savedCurrentProfile = localStorage.getItem('dreambook_current_profile');

    if (savedProfiles) {
      try {
        setProfiles(JSON.parse(savedProfiles));
      } catch (e) {
        console.error(e);
      }
    }
    if (savedBooks) {
      try {
        setBooks(JSON.parse(savedBooks));
      } catch (e) {
        console.error(e);
      }
    }
    if (savedCurrentProfile) {
      setCurrentProfileId(savedCurrentProfile);
    }
    setMounted(true);
  }, []);

  // LocalStorage 저장
  const saveToStorage = (newProfiles: ChildProfile[], newBooks: Book[], newProfileId: string) => {
    localStorage.setItem('dreambook_profiles', JSON.stringify(newProfiles));
    localStorage.setItem('dreambook_books', JSON.stringify(newBooks));
    localStorage.setItem('dreambook_current_profile', newProfileId);
  };

  const addProfile = (name: string, avatar: string, color: string) => {
    const newProfile: ChildProfile = {
      id: Date.now().toString(),
      name,
      avatar,
      color,
    };
    const updatedProfiles = [...profiles, newProfile];
    setProfiles(updatedProfiles);
    saveToStorage(updatedProfiles, books, currentProfileId);
  };

  const deleteProfile = (id: string) => {
    const updatedProfiles = profiles.filter((p) => p.id !== id);
    setProfiles(updatedProfiles);
    
    let nextProfileId = currentProfileId;
    if (currentProfileId === id && updatedProfiles.length > 0) {
      nextProfileId = updatedProfiles[0].id;
      setCurrentProfileId(nextProfileId);
    }
    
    saveToStorage(updatedProfiles, books, nextProfileId);
  };

  const selectProfile = (id: string) => {
    setCurrentProfileId(id);
    localStorage.setItem('dreambook_current_profile', id);
  };

  const addBook = (bookData: Omit<Book, 'id'>) => {
    const newBook: Book = {
      ...bookData,
      id: 'book_' + Date.now().toString(),
    };
    const updatedBooks = [newBook, ...books];
    setBooks(updatedBooks);
    saveToStorage(profiles, updatedBooks, currentProfileId);
  };

  const updateBook = (updatedBook: Book) => {
    const updatedBooks = books.map((b) => (b.id === updatedBook.id ? updatedBook : b));
    setBooks(updatedBooks);
    saveToStorage(profiles, updatedBooks, currentProfileId);
  };

  const deleteBook = (id: string) => {
    const updatedBooks = books.filter((b) => b.id !== id);
    setBooks(updatedBooks);
    saveToStorage(profiles, updatedBooks, currentProfileId);
  };

  const currentProfile = profiles.find((p) => p.id === currentProfileId);

  return (
    <BookContext.Provider
      value={{
        profiles,
        currentProfileId,
        books,
        currentProfile,
        addProfile,
        deleteProfile,
        selectProfile,
        addBook,
        updateBook,
        deleteBook,
        mounted,
      }}
    >
      {children}
    </BookContext.Provider>
  );
};

export const useBook = () => {
  const context = useContext(BookContext);
  if (!context) {
    throw new Error('useBook must be used within a BookProvider');
  }
  return context;
};
