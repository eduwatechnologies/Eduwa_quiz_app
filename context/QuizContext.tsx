import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiError } from '@/lib/api';
import { addAuthListener, clearTokens, getAccessToken, loadTokens, saveTokens } from '@/lib/api/client';
import { authApi } from '@/lib/api/auth';
import { quizzesApi } from '@/lib/api/quizzes';
import { usersApi } from '@/lib/api/users';
import { subjectsApi } from '@/lib/api/subjects';
import { resultsApi } from '@/lib/api/results';
import {
  CompleteQuizResponse,
  Difficulty,
  QuizMode,
  QuizSession,
  ResultSummary,
  StartAiQuizResponse,
  StartQuizResponse,
  Subject,
  UserProfile,
} from '@/lib/api/types';

type StartQuizOptions = {
  subjectId: string;
  topic: string;
  mode: QuizMode;
  year?: number;
  difficulty?: string;
};

type QuizContextValue = {
  subjects: Subject[];
  activeQuiz: QuizSession | null;
  history: ResultSummary[];
  canUseAi: boolean;
  canUseCoach: boolean;
  remainingTokens: number;
  hasSeenOnboarding: boolean;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  startQuiz: (options: StartQuizOptions) => Promise<QuizSession>;
  generateQuiz: (options: Omit<StartQuizOptions, 'mode'>) => Promise<QuizSession>;
  completeQuiz: (answers: Record<string, string>) => Promise<CompleteQuizResponse | null>;
  refreshUserProfile: () => Promise<void>;
  refreshSubjects: () => Promise<void>;
  refreshResults: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (
    name: string,
    email: string,
    password: string,
    confirmPassword: string,
    course: string,
    examYear: string,
  ) => Promise<boolean>;
  signOut: () => Promise<void>;
};

const QuizContext = createContext<QuizContextValue | null>(null);

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const [isHydrating, setIsHydrating] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<QuizSession | null>(null);
  const [history, setHistory] = useState<ResultSummary[]>([]);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [canUseAi, setCanUseAi] = useState(false);
  const [canUseCoach, setCanUseCoach] = useState(false);
  const [remainingTokens, setRemainingTokens] = useState(0);

  const signOutLocal = useCallback(() => {
    setActiveQuiz(null);
    setHistory([]);
    setProfile(null);
    setIsAuthenticated(false);
    setHasSeenOnboarding(false);
    setCanUseAi(false);
    setCanUseCoach(false);
    setRemainingTokens(0);
  }, []);

  const fetchUserProfile = useCallback(async () => {
    try {
      const data = await usersApi.getMe();
      setProfile(data);
      setCanUseAi(data.access?.canUseAi ?? false);
      setCanUseCoach(data.access?.canUseCoach ?? false);
      setRemainingTokens(data.tokens?.remaining ?? 0);
      setHasSeenOnboarding(data.onboarding?.completed ?? false);
    } catch (err) {
      if (ApiError.isApiError(err) && err.isUnauthorized) {
        signOutLocal();
      }
      throw err;
    }
  }, [signOutLocal]);

  const fetchSubjects = useCallback(async () => {
    try {
      setSubjects(await subjectsApi.listSubjects());
    } catch {
      setSubjects([]);
    }
  }, []);

  const fetchResults = useCallback(async () => {
    try {
      const data = await resultsApi.listResults();
      setHistory(data.items);
    } catch {
      setHistory([]);
    }
  }, []);

  const refreshUserProfile = useCallback(async () => {
    await fetchUserProfile();
  }, [fetchUserProfile]);

  const refreshSubjects = useCallback(async () => {
    await fetchSubjects();
  }, [fetchSubjects]);

  const refreshResults = useCallback(async () => {
    await fetchResults();
  }, [fetchResults]);

  useEffect(() => {
    let cancelled = false;
    let subscriptionActive = false;

    async function bootstrap() {
      setIsHydrating(true);
      try {
        await loadTokens();
        if (cancelled) return;

        if (getAccessToken()) {
          setIsAuthenticated(true);
          await Promise.all([fetchUserProfile(), fetchSubjects(), fetchResults()]);
        }
      } catch {
        if (!cancelled) setIsAuthenticated(false);
      } finally {
        if (!cancelled) {
          setIsHydrating(false);
          subscriptionActive = true;
        }
      }
    }

    const unsubscribe = addAuthListener(({ isAuthenticated: authed }) => {
      if (!subscriptionActive || cancelled) return;
      if (authed) {
        setIsAuthenticated(true);
      } else {
        signOutLocal();
      }
    });

    void bootstrap();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [fetchUserProfile, fetchSubjects, fetchResults, signOutLocal]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      try {
        const response = await authApi.signin({ email, password });
        await saveTokens(
          response.session.accessToken,
          response.session.refreshToken,
          response.session.expiresAt,
        );

        setHasSeenOnboarding(response.onboarding?.completed ?? false);

        await Promise.all([fetchUserProfile(), fetchSubjects(), fetchResults()]);
        return true;
      } catch {
        return false;
      }
    },
    [fetchUserProfile, fetchSubjects, fetchResults],
  );

  const signUp = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      confirmPassword: string,
      course: string,
      examYear: string,
    ): Promise<boolean> => {
      const response = await authApi.signup({
        name,
        email,
        password,
        confirmPassword,
        course,
        examYear,
      });
      await saveTokens(
        response.session.accessToken,
        response.session.refreshToken,
        response.session.expiresAt,
      );

      setHasSeenOnboarding(response.onboarding?.completed ?? false);

      await Promise.all([fetchUserProfile(), fetchSubjects(), fetchResults()]);
      return true;
    },
    [fetchUserProfile, fetchSubjects, fetchResults],
  );

  const signOut = useCallback(async () => {
    try {
      await authApi.signout();
    } catch {
      /* ignore transport errors; tokens are cleared regardless */
    }
    await clearTokens();
    signOutLocal();
  }, [signOutLocal]);

  const startQuiz = useCallback(async (options: StartQuizOptions): Promise<QuizSession> => {
    const response: StartQuizResponse = await quizzesApi.startQuiz({
      subjectId: options.subjectId,
      topic: options.topic,
      year: options.year,
      questionCount: 10,
    });

    const session: QuizSession = {
      id: response.id,
      subjectId: response.subjectId,
      subjectName: response.subjectName,
      topic: response.topic ?? '',
      mode: 'past',
      year: response.year ?? undefined,
      questions: response.questions,
    };
    setActiveQuiz(session);
    return session;
  }, []);

  const generateQuiz = useCallback(
    async (options: Omit<StartQuizOptions, 'mode'>): Promise<QuizSession> => {
      const response: StartAiQuizResponse = await quizzesApi.generateAiQuiz({
        subjectId: options.subjectId,
        topic: options.topic,
        difficulty: (options.difficulty as Difficulty) || 'Medium',
        questionCount: 5,
      });

      const session: QuizSession = {
        id: response.id,
        subjectId: options.subjectId,
        subjectName: subjects.find((s) => s.id === options.subjectId)?.name ?? options.subjectId,
        topic: options.topic,
        mode: 'ai',
        difficulty: options.difficulty,
        questions: response.questions,
      };
      setActiveQuiz(session);
      return session;
    },
    [subjects],
  );

  const completeQuiz = useCallback(
    async (answers: Record<string, string>): Promise<CompleteQuizResponse | null> => {
      if (!activeQuiz) return null;

      const response = await quizzesApi.completeQuiz(activeQuiz.id, { answers });
      setActiveQuiz(null);

      setHistory((prev) => [
        {
          id: response.id,
          subjectName: response.subjectName,
          topic: response.topic,
          mode: response.mode,
          questionsCount: response.questions.length,
          score: response.score,
          percentage: response.percentage,
          completedAt: response.completedAt,
        },
        ...prev,
      ]);

      return response;
    },
    [activeQuiz],
  );

  const completeOnboarding = useCallback(async () => {
    const response = await usersApi.completeOnboarding();
    setHasSeenOnboarding(response.completed);
  }, []);

  const value = useMemo<QuizContextValue>(
    () => ({
      subjects,
      activeQuiz,
      history,
      canUseAi,
      canUseCoach,
      remainingTokens,
      hasSeenOnboarding,
      profile,
      isAuthenticated,
      isHydrating,
      startQuiz,
      generateQuiz,
      completeQuiz,
      refreshUserProfile,
      refreshSubjects,
      refreshResults,
      completeOnboarding,
      signIn,
      signUp,
      signOut,
    }),
    [
      subjects,
      activeQuiz,
      history,
      canUseAi,
      canUseCoach,
      remainingTokens,
      hasSeenOnboarding,
      profile,
      isAuthenticated,
      isHydrating,
      startQuiz,
      generateQuiz,
      completeQuiz,
      refreshUserProfile,
      refreshSubjects,
      refreshResults,
      completeOnboarding,
      signIn,
      signUp,
      signOut,
    ],
  );

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) throw new Error('useQuiz must be used inside QuizProvider');
  return context;
}
