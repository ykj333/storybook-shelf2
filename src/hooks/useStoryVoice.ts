'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { TtsVoice } from '@/types/storybook';

export interface UseStoryVoiceReturn {
  speak: (
    key: string,
    text: string,
    voice?: TtsVoice | string,
    style?: string,
    userApiKey?: string
  ) => Promise<void>;
  stop: () => void;
  activeKey: string | null;
  loadingKey: string | null;
  error: string | null;
  clearError: () => void;
  startRecording: () => Promise<boolean>;
  stopRecording: () => Promise<string | null>;
  cancelRecording: () => void;
  isRecording: boolean;
  isTranscribing: boolean;
}

function pickSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined') {
    return 'audio/webm';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    if (
      typeof MediaRecorder.isTypeSupported === 'function' &&
      MediaRecorder.isTypeSupported(mime)
    ) {
      return mime;
    }
  }
  return '';
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('녹음 데이터를 변환하지 못했습니다.'));
      }
    };
    reader.onerror = () => {
      reject(new Error('녹음 데이터를 읽는 중 오류가 발생했습니다.'));
    };
    reader.readAsDataURL(blob);
  });
}

function getOptionalStoredUserKey(): string {
  if (typeof window === 'undefined') {
    return '';
  }
  try {
    return (
      window.localStorage.getItem('storybook_gemini_api_key')?.trim() || ''
    );
  } catch {
    return '';
  }
}

export function useStoryVoice(): UseStoryVoiceReturn {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);
  const playSessionRef = useRef(0);
  const activeKeyRef = useRef<string | null>(null);
  const loadingKeyRef = useRef<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingMimeRef = useRef<string>('audio/webm');
  const recordingCancelledRef = useRef(false);

  useEffect(() => {
    activeKeyRef.current = activeKey;
  }, [activeKey]);

  useEffect(() => {
    loadingKeyRef.current = loadingKey;
  }, [loadingKey]);

  const stopPlaybackResources = useCallback(() => {
    playSessionRef.current += 1;

    if (fetchAbortRef.current) {
      fetchAbortRef.current.abort();
      fetchAbortRef.current = null;
    }

    if (audioRef.current) {
      const audio = audioRef.current;
      audio.onended = null;
      audio.onerror = null;
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // Ignore cleanup errors on detached audio elements.
      }
      audioRef.current = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speechSynthesis cancel errors.
      }
    }
  }, []);

  const stop = useCallback(() => {
    stopPlaybackResources();
    setLoadingKey(null);
    setActiveKey(null);
  }, [stopPlaybackResources]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const speakWithWebSpeechFallback = useCallback(
    (key: string, text: string, voice: string, sessionId: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        if (playSessionRef.current === sessionId) {
          setLoadingKey(null);
          setActiveKey(null);
          setError('네트워크 연결에 실패해 음성을 재생할 수 없습니다.');
        }
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ko-KR';
        utterance.rate = 0.95;
        utterance.pitch =
          voice === 'Puck' ? 1.15 : voice === 'Aoede' ? 0.96 : 1.05;

        utterance.onend = () => {
          if (playSessionRef.current === sessionId) {
            setActiveKey(null);
          }
        };
        utterance.onerror = () => {
          if (playSessionRef.current === sessionId) {
            setActiveKey(null);
            setError('브라우저 음성 재생에 실패했습니다.');
          }
        };

        if (playSessionRef.current !== sessionId) {
          return;
        }
        setLoadingKey(null);
        setActiveKey(key);
        window.speechSynthesis.speak(utterance);
      } catch {
        if (playSessionRef.current === sessionId) {
          setLoadingKey(null);
          setActiveKey(null);
          setError('네트워크 연결에 실패해 음성을 재생할 수 없습니다.');
        }
      }
    },
    []
  );

  const speak = useCallback(
    async (
      key: string,
      text: string,
      voice: TtsVoice | string = 'Kore',
      style?: string,
      userApiKey?: string
    ) => {
      if (activeKeyRef.current === key || loadingKeyRef.current === key) {
        stop();
        return;
      }

      const trimmed = text.trim();
      if (!trimmed) {
        setError('읽어줄 한국어 문장이 없습니다.');
        return;
      }

      stopPlaybackResources();
      const sessionId = playSessionRef.current;
      const controller = new AbortController();
      fetchAbortRef.current = controller;

      setError(null);
      setActiveKey(null);
      setLoadingKey(key);

      let response: Response;
      try {
        const resolvedPersonalKey =
          typeof userApiKey === 'string' && userApiKey.trim()
            ? userApiKey.trim()
            : getOptionalStoredUserKey();

        response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: trimmed,
            voice,
            ...(style ? { style } : {}),
            ...(resolvedPersonalKey
              ? { userApiKey: resolvedPersonalKey }
              : {}),
          }),
          signal: controller.signal,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (playSessionRef.current !== sessionId) {
          return;
        }
        // Fallback to Web Speech ONLY when network request fails.
        speakWithWebSpeechFallback(key, trimmed, voice, sessionId);
        return;
      } finally {
        if (fetchAbortRef.current === controller) {
          fetchAbortRef.current = null;
        }
      }

      if (playSessionRef.current !== sessionId) {
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        audioDataUrl?: string;
        message?: string;
      } | null;

      if (playSessionRef.current !== sessionId) {
        return;
      }

      if (!response.ok || !payload?.success || !payload.audioDataUrl) {
        setLoadingKey(null);
        setActiveKey(null);
        setError(payload?.message || '한국어 음성 합성에 실패했습니다.');
        return;
      }

      const audio = new Audio(payload.audioDataUrl);
      audioRef.current = audio;

      audio.onended = () => {
        if (playSessionRef.current === sessionId) {
          audioRef.current = null;
          setActiveKey(null);
        }
      };

      audio.onerror = () => {
        if (playSessionRef.current === sessionId) {
          audioRef.current = null;
          setActiveKey(null);
          setError('생성된 오디오를 재생하지 못했습니다.');
        }
      };

      setLoadingKey(null);
      setActiveKey(key);

      try {
        await audio.play();
      } catch (playErr) {
        if (playSessionRef.current !== sessionId) {
          return;
        }
        audioRef.current = null;
        setActiveKey(null);
        setError(
          playErr instanceof Error && playErr.name === 'NotAllowedError'
            ? '브라우저에서 오디오 자동 재생이 차단되었습니다. 버튼을 다시 눌러주세요.'
            : '오디오 재생을 시작하지 못했습니다.'
        );
      }
    },
    [speakWithWebSpeechFallback, stop, stopPlaybackResources]
  );

  const releaseMediaStream = useCallback(() => {
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors.
        }
      }
      mediaStreamRef.current = null;
    }
  }, []);

  const cancelRecording = useCallback(() => {
    recordingCancelledRef.current = true;
    const recorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;

    if (recorder && recorder.state !== 'inactive') {
      recorder.ondataavailable = null;
      recorder.onstop = null;
      recorder.onerror = null;
      try {
        recorder.stop();
      } catch {
        // Ignore stop errors during cancellation.
      }
    }

    recordedChunksRef.current = [];
    releaseMediaStream();
    setIsRecording(false);
  }, [releaseMediaStream]);

  const startRecording = useCallback(async (): Promise<boolean> => {
    if (isRecording || isTranscribing) {
      return false;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setError('이 브라우저에서는 마이크 녹음을 지원하지 않습니다.');
      return false;
    }

    setError(null);
    recordingCancelledRef.current = false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredMime = pickSupportedAudioMimeType();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      recordingMimeRef.current =
        recorder.mimeType || preferredMime || 'audio/webm';
      recordedChunksRef.current = [];

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      return true;
    } catch {
      releaseMediaStream();
      mediaRecorderRef.current = null;
      setIsRecording(false);
      setError('마이크 사용 권한이 필요하거나 장치를 찾을 수 없습니다.');
      return false;
    }
  }, [isRecording, isTranscribing, releaseMediaStream]);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      releaseMediaStream();
      mediaRecorderRef.current = null;
      setIsRecording(false);
      return null;
    }

    const audioBlob = await new Promise<Blob | null>((resolve) => {
      recorder.onstop = () => {
        const chunks = recordedChunksRef.current;
        recordedChunksRef.current = [];
        const mimeType = recordingMimeRef.current || 'audio/webm';
        resolve(chunks.length > 0 ? new Blob(chunks, { type: mimeType }) : null);
      };
      recorder.onerror = () => {
        recordedChunksRef.current = [];
        resolve(null);
      };
      try {
        recorder.stop();
      } catch {
        resolve(null);
      }
    });

    mediaRecorderRef.current = null;
    releaseMediaStream();
    setIsRecording(false);

    if (recordingCancelledRef.current) {
      return null;
    }

    if (!audioBlob || audioBlob.size === 0) {
      setError('녹음된 소리가 없습니다. 마이크에 대고 다시 말씀해 주세요.');
      return null;
    }

    setIsTranscribing(true);
    setError(null);

    try {
      const audioBase64 = await blobToDataUrl(audioBlob);
      const mimeType =
        (recordingMimeRef.current || audioBlob.type || 'audio/webm')
          .split(';')[0]
          .trim() || 'audio/webm';
      const userApiKey = getOptionalStoredUserKey();

      const res = await fetch('/api/stt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType,
          ...(userApiKey ? { userApiKey } : {}),
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        transcript?: string;
        message?: string;
      } | null;

      if (!res.ok || !data?.success || !data.transcript?.trim()) {
        setError(
          data?.message || '인식된 한국어 음성이 없습니다. 다시 말씀해 주세요.'
        );
        return null;
      }

      return data.transcript.trim();
    } catch {
      setError('음성 인식 서버와 통신하는 중 오류가 발생했습니다.');
      return null;
    } finally {
      setIsTranscribing(false);
    }
  }, [releaseMediaStream]);

  useEffect(() => {
    return () => {
      stopPlaybackResources();
      cancelRecording();
    };
  }, [cancelRecording, stopPlaybackResources]);

  return {
    speak,
    stop,
    activeKey,
    loadingKey,
    error,
    clearError,
    startRecording,
    stopRecording,
    cancelRecording,
    isRecording,
    isTranscribing,
  };
}
