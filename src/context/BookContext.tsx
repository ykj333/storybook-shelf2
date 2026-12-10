'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import type { Book, ChildProfile, QuotaStatus } from '@/types/storybook';

const CURRENT_PROFILE_STORAGE_KEY = 'storybook_shelf2_current_profile';
const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export interface CreateProfileInput {
  name: string;
  avatar: string;
  color: string;
  ageGroup?: string;
  className?: string;
}

export type CreateBookInput = Omit<
  Book,
  'id' | 'createdAt' | 'updatedAt' | 'aiQuestions' | 'ttsVoice' | 'startDate' | 'completedDate'
> & {
  aiQuestions?: Book['aiQuestions'];
  ttsVoice?: Book['ttsVoice'];
  startDate?: string;
  completedDate?: string;
};

export interface BookContextType {
  profiles: ChildProfile[];
  books: Book[];
  currentProfileId: string;
  currentProfile: ChildProfile | undefined;
  mounted: boolean;
  loading: boolean;
  syncError: string | null;
  quotaStatus: QuotaStatus | null;
  refreshQuota: () => Promise<QuotaStatus | null>;
  refreshData: () => Promise<void>;
  selectProfile: (id: string) => void;
  addProfile: (
    input: CreateProfileInput | string,
    avatar?: string,
    color?: string,
    ageGroup?: string,
    className?: string
  ) => Promise<ChildProfile | null>;
  deleteProfile: (id: string) => Promise<boolean>;
  addBook: (bookData: CreateBookInput) => Promise<Book | null>;
  updateBook: (updatedBook: Book) => Promise<Book | null>;
  deleteBook: (id: string) => Promise<boolean>;
}

const BookContext = createContext<BookContextType | undefined>(undefined);

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string; message?: string };
    return data.error || data.message || fallback;
  } catch {
    return fallback;
  }
}

export const BookProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profiles, setProfiles] = useState<ChildProfile[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [currentProfileId, setCurrentProfileId] = useState<string>('');
  const mounted = useSyncExternalStore(emptySubscribe, getClientMounted, getServerMounted);
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [quotaStatus, setQuotaStatus] = useState<QuotaStatus | null>(null);

  const refreshQuota = useCallback(async (): Promise<QuotaStatus | null> => {
    try {
      const response = await fetch('/api/quota-status', { cache: 'no-store' });
      if (!response.ok) return null;
      const data = (await response.json()) as QuotaStatus;
      setQuotaStatus(data);
      return data;
    } catch {
      return null;
    }
  }, []);

  const loadFromCloud = useCallback(async (isCancelled?: () => boolean): Promise<void> => {
    try {
      const [profilesRes, booksRes, quotaRes] = await Promise.all([
        fetch('/api/profiles', { cache: 'no-store' }),
        fetch('/api/books', { cache: 'no-store' }),
        fetch('/api/quota-status', { cache: 'no-store' }).catch(() => null),
      ]);

      if (isCancelled?.()) return;

      if (!profilesRes.ok) {
        throw new Error(
          await parseErrorMessage(profilesRes, '아이 프로필 목록을 불러오지 못했습니다.')
        );
      }
      if (!booksRes.ok) {
        throw new Error(
          await parseErrorMessage(booksRes, '그림책 목록을 불러오지 못했습니다.')
        );
      }

      const [nextProfiles, nextBooks] = (await Promise.all([
        profilesRes.json(),
        booksRes.json(),
      ])) as [ChildProfile[], Book[]];

      if (isCancelled?.()) return;

      const safeProfiles = Array.isArray(nextProfiles) ? nextProfiles : [];
      const safeBooks = Array.isArray(nextBooks) ? nextBooks : [];

      setProfiles(safeProfiles);
      setBooks(safeBooks);
      setSyncError(null);

      const savedProfileId =
        typeof window !== 'undefined'
          ? window.localStorage.getItem(CURRENT_PROFILE_STORAGE_KEY)
          : null;

      setCurrentProfileId((prevId) => {
        const candidateId = prevId || savedProfileId || '';
        const hasCandidate = safeProfiles.some((p) => p.id === candidateId);
        const resolvedId = hasCandidate ? candidateId : (safeProfiles[0]?.id ?? '');
        if (typeof window !== 'undefined' && resolvedId) {
          window.localStorage.setItem(CURRENT_PROFILE_STORAGE_KEY, resolvedId);
        }
        return resolvedId;
      });

      if (quotaRes && quotaRes.ok) {
        const quotaData = (await quotaRes.json()) as QuotaStatus;
        if (!isCancelled?.()) {
          setQuotaStatus(quotaData);
        }
      }
    } catch (error) {
      if (!isCancelled?.()) {
        const message =
          error instanceof Error ? error.message : '클라우드 데이터 동기화에 실패했습니다.';
        setSyncError(message);
      }
    } finally {
      if (!isCancelled?.()) {
        setLoading(false);
      }
    }
  }, []);

  const refreshData = useCallback(async (): Promise<void> => {
    setLoading(true);
    setSyncError(null);
    await loadFromCloud();
  }, [loadFromCloud]);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => loadFromCloud(() => cancelled));
    return () => {
      cancelled = true;
    };
  }, [loadFromCloud]);

  const selectProfile = useCallback((id: string) => {
    setCurrentProfileId(id);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CURRENT_PROFILE_STORAGE_KEY, id);
    }
  }, []);

  const addProfile = useCallback(
    async (
      input: CreateProfileInput | string,
      avatar?: string,
      color?: string,
      ageGroup?: string,
      className?: string
    ): Promise<ChildProfile | null> => {
      const payload: CreateProfileInput =
        typeof input === 'string'
          ? {
              name: input,
              avatar: avatar ?? '🦁',
              color: color ?? 'brand-peach',
              ageGroup: ageGroup ?? '만 4세',
              className: className ?? '꽃잎반',
            }
          : {
              name: input.name,
              avatar: input.avatar,
              color: input.color,
              ageGroup: input.ageGroup ?? '만 4세',
              className: input.className ?? '꽃잎반',
            };

      const tempId = `temp_profile_${Date.now()}`;
      const optimisticProfile: ChildProfile = {
        id: tempId,
        name: payload.name,
        avatar: payload.avatar,
        color: payload.color,
        ageGroup: payload.ageGroup ?? '만 4세',
        className: payload.className ?? '꽃잎반',
      };

      setSyncError(null);
      setProfiles((prev) => [...prev, optimisticProfile]);

      try {
        const response = await fetch('/api/profiles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(
            await parseErrorMessage(response, '새 아이 프로필을 저장하지 못했습니다.')
          );
        }

        const created = (await response.json()) as ChildProfile;
        setProfiles((prev) => prev.map((p) => (p.id === tempId ? created : p)));
        setCurrentProfileId((prevId) => {
          if (!prevId) {
            if (typeof window !== 'undefined') {
              window.localStorage.setItem(CURRENT_PROFILE_STORAGE_KEY, created.id);
            }
            return created.id;
          }
          return prevId;
        });

        return created;
      } catch (error) {
        setProfiles((prev) => prev.filter((p) => p.id !== tempId));
        setSyncError(
          error instanceof Error ? error.message : '새 아이 프로필 저장에 실패했습니다.'
        );
        return null;
      }
    },
    []
  );

  const deleteProfile = useCallback(
    async (id: string): Promise<boolean> => {
      if (profiles.length <= 1) {
        setSyncError('최소 1명의 아이 프로필이 남아 있어야 합니다.');
        return false;
      }

      const deletedProfile = profiles.find((p) => p.id === id);
      if (!deletedProfile) return false;

      const deletedBooks = books.filter((b) => b.profileId === id);
      const prevCurrentId = currentProfileId;
      const nextRemaining = profiles.filter((p) => p.id !== id);
      const nextCurrentId =
        currentProfileId === id ? (nextRemaining[0]?.id ?? '') : currentProfileId;

      setSyncError(null);
      setProfiles(nextRemaining);
      setBooks((prev) => prev.filter((b) => b.profileId !== id));
      if (nextCurrentId !== currentProfileId) {
        setCurrentProfileId(nextCurrentId);
        if (typeof window !== 'undefined' && nextCurrentId) {
          window.localStorage.setItem(CURRENT_PROFILE_STORAGE_KEY, nextCurrentId);
        }
      }

      try {
        const response = await fetch(`/api/profiles?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error(
            await parseErrorMessage(response, '아이 프로필을 삭제하지 못했습니다.')
          );
        }

        return true;
      } catch (error) {
        setProfiles((prev) =>
          prev.some((p) => p.id === id) ? prev : [...prev, deletedProfile]
        );
        setBooks((prev) => [...prev, ...deletedBooks]);
        setCurrentProfileId(prevCurrentId);
        if (typeof window !== 'undefined' && prevCurrentId) {
          window.localStorage.setItem(CURRENT_PROFILE_STORAGE_KEY, prevCurrentId);
        }
        setSyncError(
          error instanceof Error ? error.message : '아이 프로필 삭제에 실패했습니다.'
        );
        return false;
      }
    },
    [books, currentProfileId, profiles]
  );

  const addBook = useCallback(async (bookData: CreateBookInput): Promise<Book | null> => {
    const tempId = `temp_book_${Date.now()}`;
    const normalizedPayload: Omit<Book, 'id' | 'createdAt' | 'updatedAt'> = {
      profileId: bookData.profileId,
      title: bookData.title,
      author: bookData.author || '작가 미상',
      coverUrl: bookData.coverUrl || '',
      status: bookData.status || 'wish',
      rating: bookData.rating ?? 0,
      review: bookData.review || '',
      childReview: bookData.childReview || '',
      aiQuestions: bookData.aiQuestions ?? [],
      ttsVoice: bookData.ttsVoice || 'Kore',
      startDate: bookData.startDate || '',
      completedDate: bookData.completedDate || '',
    };

    const optimisticBook: Book = {
      ...normalizedPayload,
      id: tempId,
    };

    setSyncError(null);
    setBooks((prev) => [optimisticBook, ...prev]);

    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalizedPayload),
      });

      if (!response.ok) {
        throw new Error(await parseErrorMessage(response, '그림책을 저장하지 못했습니다.'));
      }

      const created = (await response.json()) as Book;
      setBooks((prev) => prev.map((b) => (b.id === tempId ? created : b)));
      return created;
    } catch (error) {
      setBooks((prev) => prev.filter((b) => b.id !== tempId));
      setSyncError(error instanceof Error ? error.message : '그림책 등록에 실패했습니다.');
      return null;
    }
  }, []);

  const updateBook = useCallback(
    async (updatedBook: Book): Promise<Book | null> => {
      const previousBook = books.find((b) => b.id === updatedBook.id);

      setSyncError(null);
      setBooks((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)));

      try {
        const response = await fetch('/api/books', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedBook),
        });

        if (!response.ok) {
          throw new Error(
            await parseErrorMessage(response, '그림책 정보를 수정하지 못했습니다.')
          );
        }

        const saved = (await response.json()) as Book;
        setBooks((prev) => prev.map((b) => (b.id === saved.id ? saved : b)));
        return saved;
      } catch (error) {
        if (previousBook) {
          setBooks((prev) =>
            prev.map((b) => (b.id === updatedBook.id ? previousBook : b))
          );
        }
        setSyncError(
          error instanceof Error ? error.message : '그림책 정보 수정에 실패했습니다.'
        );
        return null;
      }
    },
    [books]
  );

  const deleteBook = useCallback(
    async (id: string): Promise<boolean> => {
      const previousBook = books.find((b) => b.id === id);

      setSyncError(null);
      setBooks((prev) => prev.filter((b) => b.id !== id));

      try {
        const response = await fetch(`/api/books?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error(await parseErrorMessage(response, '그림책을 삭제하지 못했습니다.'));
        }

        return true;
      } catch (error) {
        if (previousBook) {
          setBooks((prev) =>
            prev.some((b) => b.id === id) ? prev : [previousBook, ...prev]
          );
        }
        setSyncError(error instanceof Error ? error.message : '그림책 삭제에 실패했습니다.');
        return false;
      }
    },
    [books]
  );

  const currentProfile = useMemo(
    () => profiles.find((p) => p.id === currentProfileId) ?? profiles[0],
    [profiles, currentProfileId]
  );

  return (
    <BookContext.Provider
      value={{
        profiles,
        books,
        currentProfileId,
        currentProfile,
        mounted,
        loading,
        syncError,
        quotaStatus,
        refreshQuota,
        refreshData,
        selectProfile,
        addProfile,
        deleteProfile,
        addBook,
        updateBook,
        deleteBook,
      }}
    >
      {children}
    </BookContext.Provider>
  );
};

export const useBook = (): BookContextType => {
  const context = useContext(BookContext);
  if (!context) {
    throw new Error('useBook must be used within a BookProvider');
  }
  return context;
};
