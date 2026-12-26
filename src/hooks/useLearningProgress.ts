import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DailyActivityEntry,
  LearningProgressState,
  QuizCategory,
  QuizResultRecord,
} from '../types/learning';
import { HIJAIYAH_LETTERS } from '../data/hijaiyahData';
import { GRAMMAR_TOPICS, VOCAB_ITEMS } from '../data/curriculumData';

const STORAGE_KEY = 'arabicgo_learning_progress_v1';

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildStarterLogs(): Record<string, DailyActivityEntry> {
  const logs: Record<string, DailyActivityEntry> = {};
  const today = new Date();
  const sampleMinutes = [18, 22, 15, 25, 20, 16, 12]; // 6 past days + today starter (12/20 min)

  for (let i = 6; i >= 0; i--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    const key = getLocalDateKey(dt);
    const mins = sampleMinutes[6 - i];
    logs[key] = {
      date: key,
      minutes: mins,
      xp: mins * 5,
      quizzesCompleted: i === 0 ? 1 : 2,
      lessonsCompleted: i === 0 ? 2 : 3,
    };
  }
  return logs;
}

const INITIAL_STATE: LearningProgressState = {
  userName: 'Ahmad',
  userGoal: 'Bisa membaca Al-Qur’an',
  dailyMinuteTarget: 20,
  streakDays: 7,
  totalXp: 640,
  hasCompletedOnboarding: false,
  studiedHijaiyahIds: Array.from({ length: 22 }, (_, i) => i + 1), // ~79% starter matching reference ~80%
  practicedWritingIds: [1, 2, 3, 21, 24],
  masteredVocabIds: VOCAB_ITEMS.slice(0, 18).map((v) => v.id), // ~64% starter matching reference ~65%
  favoriteVocabIds: ['v1'],
  completedDialogIds: ['d1'],
  completedGrammarIds: ['g1'],
  completedReadingIds: ['r1'],
  bookmarkedIslamicIds: ['i3'],
  dailyLogs: buildStarterLogs(),
  quizHistory: [
    {
      id: 'init-q1',
      date: getLocalDateKey(),
      category: 'Hijaiyah',
      score: 4,
      total: 5,
      xpEarned: 40,
    },
  ],
};

function loadInitialProgress(): LearningProgressState {
  if (typeof window === 'undefined') return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    const todayKey = getLocalDateKey();
    const mergedLogs = { ...buildStarterLogs(), ...(parsed.dailyLogs || {}) };
    if (!mergedLogs[todayKey]) {
      mergedLogs[todayKey] = {
        date: todayKey,
        minutes: 0,
        xp: 0,
        quizzesCompleted: 0,
        lessonsCompleted: 0,
      };
    }
    return {
      ...INITIAL_STATE,
      ...parsed,
      dailyLogs: mergedLogs,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgressState>(loadInitialProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const todayKey = getLocalDateKey();
  const todayActivity: DailyActivityEntry = progress.dailyLogs[todayKey] ?? {
    date: todayKey,
    minutes: 0,
    xp: 0,
    quizzesCompleted: 0,
    lessonsCompleted: 0,
  };

  const logActivity = useCallback(
    (delta: { minutes?: number; xp?: number; quizzes?: number; lessons?: number }) => {
      setProgress((prev) => {
        const key = getLocalDateKey();
        const existing = prev.dailyLogs[key] ?? {
          date: key,
          minutes: 0,
          xp: 0,
          quizzesCompleted: 0,
          lessonsCompleted: 0,
        };
        const updatedMinutes = existing.minutes + (delta.minutes ?? 0);
        const updatedXp = existing.xp + (delta.xp ?? 0);
        const reachedGoalNow =
          existing.minutes < prev.dailyMinuteTarget && updatedMinutes >= prev.dailyMinuteTarget;

        return {
          ...prev,
          totalXp: prev.totalXp + (delta.xp ?? 0),
          streakDays: reachedGoalNow ? prev.streakDays + 1 : prev.streakDays,
          dailyLogs: {
            ...prev.dailyLogs,
            [key]: {
              date: key,
              minutes: updatedMinutes,
              xp: updatedXp,
              quizzesCompleted: existing.quizzesCompleted + (delta.quizzes ?? 0),
              lessonsCompleted: existing.lessonsCompleted + (delta.lessons ?? 0),
            },
          },
        };
      });
    },
    []
  );

  const completeOnboarding = useCallback(() => {
    setProgress((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  }, []);

  const reopenOnboarding = useCallback(() => {
    setProgress((prev) => ({ ...prev, hasCompletedOnboarding: false }));
  }, []);

  const markHijaiyahStudied = useCallback(
    (letterId: number) => {
      setProgress((prev) => {
        const already = prev.studiedHijaiyahIds.includes(letterId);
        if (already) return prev;
        const key = getLocalDateKey();
        const existing = prev.dailyLogs[key] ?? {
          date: key,
          minutes: 0,
          xp: 0,
          quizzesCompleted: 0,
          lessonsCompleted: 0,
        };
        return {
          ...prev,
          totalXp: prev.totalXp + 15,
          studiedHijaiyahIds: [...prev.studiedHijaiyahIds, letterId],
          dailyLogs: {
            ...prev.dailyLogs,
            [key]: {
              ...existing,
              minutes: existing.minutes + 2,
              xp: existing.xp + 15,
              lessonsCompleted: existing.lessonsCompleted + 1,
            },
          },
        };
      });
    },
    []
  );

  const markWritingPracticed = useCallback((letterId: number) => {
    setProgress((prev) => {
      const already = prev.practicedWritingIds.includes(letterId);
      const key = getLocalDateKey();
      const existing = prev.dailyLogs[key] ?? {
        date: key,
        minutes: 0,
        xp: 0,
        quizzesCompleted: 0,
        lessonsCompleted: 0,
      };
      return {
        ...prev,
        totalXp: prev.totalXp + 10,
        practicedWritingIds: already ? prev.practicedWritingIds : [...prev.practicedWritingIds, letterId],
        dailyLogs: {
          ...prev.dailyLogs,
          [key]: {
            ...existing,
            minutes: existing.minutes + 2,
            xp: existing.xp + 10,
            lessonsCompleted: existing.lessonsCompleted + 1,
          },
        },
      };
    });
  }, []);

  const markVocabMastered = useCallback((vocabId: string) => {
    setProgress((prev) => {
      if (prev.masteredVocabIds.includes(vocabId)) return prev;
      const key = getLocalDateKey();
      const existing = prev.dailyLogs[key] ?? {
        date: key,
        minutes: 0,
        xp: 0,
        quizzesCompleted: 0,
        lessonsCompleted: 0,
      };
      return {
        ...prev,
        totalXp: prev.totalXp + 10,
        masteredVocabIds: [...prev.masteredVocabIds, vocabId],
        dailyLogs: {
          ...prev.dailyLogs,
          [key]: {
            ...existing,
            minutes: existing.minutes + 1,
            xp: existing.xp + 10,
            lessonsCompleted: existing.lessonsCompleted + 1,
          },
        },
      };
    });
  }, []);

  const toggleFavoriteVocab = useCallback((vocabId: string) => {
    setProgress((prev) => {
      const exists = prev.favoriteVocabIds.includes(vocabId);
      return {
        ...prev,
        favoriteVocabIds: exists
          ? prev.favoriteVocabIds.filter((id) => id !== vocabId)
          : [...prev.favoriteVocabIds, vocabId],
      };
    });
  }, []);

  const markDialogCompleted = useCallback((dialogId: string) => {
    setProgress((prev) => {
      const already = prev.completedDialogIds.includes(dialogId);
      const key = getLocalDateKey();
      const existing = prev.dailyLogs[key] ?? {
        date: key,
        minutes: 0,
        xp: 0,
        quizzesCompleted: 0,
        lessonsCompleted: 0,
      };
      return {
        ...prev,
        totalXp: prev.totalXp + 20,
        completedDialogIds: already ? prev.completedDialogIds : [...prev.completedDialogIds, dialogId],
        dailyLogs: {
          ...prev.dailyLogs,
          [key]: {
            ...existing,
            minutes: existing.minutes + 3,
            xp: existing.xp + 20,
            lessonsCompleted: existing.lessonsCompleted + 1,
          },
        },
      };
    });
  }, []);

  const markGrammarCompleted = useCallback((grammarId: string) => {
    setProgress((prev) => {
      if (prev.completedGrammarIds.includes(grammarId)) return prev;
      const key = getLocalDateKey();
      const existing = prev.dailyLogs[key] ?? {
        date: key,
        minutes: 0,
        xp: 0,
        quizzesCompleted: 0,
        lessonsCompleted: 0,
      };
      return {
        ...prev,
        totalXp: prev.totalXp + 25,
        completedGrammarIds: [...prev.completedGrammarIds, grammarId],
        dailyLogs: {
          ...prev.dailyLogs,
          [key]: {
            ...existing,
            minutes: existing.minutes + 4,
            xp: existing.xp + 25,
            lessonsCompleted: existing.lessonsCompleted + 1,
          },
        },
      };
    });
  }, []);

  const markReadingCompleted = useCallback((readingId: string) => {
    setProgress((prev) => {
      if (prev.completedReadingIds.includes(readingId)) return prev;
      const key = getLocalDateKey();
      const existing = prev.dailyLogs[key] ?? {
        date: key,
        minutes: 0,
        xp: 0,
        quizzesCompleted: 0,
        lessonsCompleted: 0,
      };
      return {
        ...prev,
        totalXp: prev.totalXp + 20,
        completedReadingIds: [...prev.completedReadingIds, readingId],
        dailyLogs: {
          ...prev.dailyLogs,
          [key]: {
            ...existing,
            minutes: existing.minutes + 3,
            xp: existing.xp + 20,
            lessonsCompleted: existing.lessonsCompleted + 1,
          },
        },
      };
    });
  }, []);

  const toggleIslamicBookmark = useCallback((itemId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIslamicIds.includes(itemId);
      return {
        ...prev,
        bookmarkedIslamicIds: exists
          ? prev.bookmarkedIslamicIds.filter((id) => id !== itemId)
          : [...prev.bookmarkedIslamicIds, itemId],
      };
    });
  }, []);

  const recordQuizResult = useCallback((category: QuizCategory, score: number, total: number) => {
    const xpEarned = score * 15 + (score === total ? 25 : 0);
    setProgress((prev) => {
      const key = getLocalDateKey();
      const existing = prev.dailyLogs[key] ?? {
        date: key,
        minutes: 0,
        xp: 0,
        quizzesCompleted: 0,
        lessonsCompleted: 0,
      };
      const record: QuizResultRecord = {
        id: `quiz-${Date.now()}`,
        date: key,
        category,
        score,
        total,
        xpEarned,
      };
      const newMinutes = existing.minutes + 3;
      const crossedGoal =
        existing.minutes < prev.dailyMinuteTarget && newMinutes >= prev.dailyMinuteTarget;

      return {
        ...prev,
        totalXp: prev.totalXp + xpEarned,
        streakDays: crossedGoal ? prev.streakDays + 1 : prev.streakDays,
        quizHistory: [record, ...prev.quizHistory].slice(0, 20),
        dailyLogs: {
          ...prev.dailyLogs,
          [key]: {
            ...existing,
            minutes: newMinutes,
            xp: existing.xp + xpEarned,
            quizzesCompleted: existing.quizzesCompleted + 1,
          },
        },
      };
    });
    return xpEarned;
  }, []);

  const updateProfileTarget = useCallback(
    (updates: { userName?: string; userGoal?: string; dailyMinuteTarget?: number }) => {
      setProgress((prev) => ({
        ...prev,
        ...updates,
      }));
    },
    []
  );

  const resetProgress = useCallback(() => {
    setProgress({ ...INITIAL_STATE, hasCompletedOnboarding: true });
  }, []);

  const metrics = useMemo(() => {
    const hijaiyahPct = Math.min(
      100,
      Math.round((progress.studiedHijaiyahIds.length / HIJAIYAH_LETTERS.length) * 100)
    );
    const vocabPct = Math.min(
      100,
      Math.round((progress.masteredVocabIds.length / VOCAB_ITEMS.length) * 100)
    );
    const grammarPct = Math.min(
      100,
      Math.round((progress.completedGrammarIds.length / GRAMMAR_TOPICS.length) * 100)
    );
    const dialogPct = Math.min(
      100,
      Math.round((progress.completedDialogIds.length / 3) * 100)
    );
    const overallGoalPct = Math.round((hijaiyahPct + vocabPct + grammarPct + dialogPct) / 4);

    const levelName =
      progress.totalXp >= 1500
        ? 'Mahir'
        : progress.totalXp >= 900
        ? 'Menengah'
        : 'Pemula';

    const dailyCompletionPct = Math.min(
      100,
      Math.round((todayActivity.minutes / Math.max(1, progress.dailyMinuteTarget)) * 100)
    );

    // Build 7-day rolling window ending today
    const weekDays = Array.from({ length: 7 }, (_, idx) => {
      const dt = new Date();
      dt.setDate(dt.getDate() - (6 - idx));
      const key = getLocalDateKey(dt);
      const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      const entry = progress.dailyLogs[key] ?? {
        date: key,
        minutes: 0,
        xp: 0,
        quizzesCompleted: 0,
        lessonsCompleted: 0,
      };
      return {
        key,
        dayShort: dayLabels[dt.getDay()],
        dayNumber: dt.getDate(),
        isToday: idx === 6,
        ...entry,
        goalMet: entry.minutes >= progress.dailyMinuteTarget,
      };
    });

    return {
      hijaiyahPct,
      vocabPct,
      grammarPct,
      dialogPct,
      overallGoalPct,
      levelName,
      dailyCompletionPct,
      weekDays,
    };
  }, [progress, todayActivity]);

  return {
    progress,
    todayActivity,
    metrics,
    logActivity,
    completeOnboarding,
    reopenOnboarding,
    markHijaiyahStudied,
    markWritingPracticed,
    markVocabMastered,
    toggleFavoriteVocab,
    markDialogCompleted,
    markGrammarCompleted,
    markReadingCompleted,
    toggleIslamicBookmark,
    recordQuizResult,
    updateProfileTarget,
    resetProgress,
  };
}
