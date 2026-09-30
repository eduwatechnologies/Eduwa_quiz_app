import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/lib/api/auth';
import { usersApi } from '@/lib/api/users';
import { subjectsApi } from '@/lib/api/subjects';
import { questionsApi } from '@/lib/api/questions';
import { quizzesApi } from '@/lib/api/quizzes';
import { resultsApi } from '@/lib/api/results';
import { aiApi } from '@/lib/api/ai';
import { tokensApi } from '@/lib/api/tokens';
import { progressApi } from '@/lib/api/progress';
import { notificationsApi } from '@/lib/api/notifications';
import { homeApi } from '@/lib/api/home';
import { adsApi } from '@/lib/api/ads';
import {
  SignupRequest,
  SignupResponse,
  SigninRequest,
  SigninResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  UserProfile,
  UpdateProfileRequest,
  ChangePasswordRequest,
  NotificationPreferences,
  UpdateNotificationPreferencesRequest,
  UserSettings,
  UpdateSettingsRequest,
  OnboardingCompleteResponse,
  Subject,
  SubjectDetail,
  ListQuestionsRequest,
  ListQuestionsResponse,
  StartQuizRequest,
  StartQuizResponse,
  StartAiQuizRequest,
  StartAiQuizResponse,
  CompleteQuizRequest,
  CompleteQuizResponse,
  ListResultsRequest,
  ListResultsResponse,
  CoachSuggestion,
  StartCoachSessionRequest,
  StartCoachSessionResponse,
  CoachMessageResponse,
  TokenBalance,
  BuyTokensRequest,
  BuyTokensResponse,
  ListTransactionsResponse,
  ProgressSummary,
  SubjectProgressEntry,
  NotificationPreferences as NotificationPrefs,
  UpdateNotificationPreferencesRequest as UpdateNotificationPrefsRequest,
  ListNotificationsResponse,
  HomeResponse,
  AdBannerResponse,
} from '@/lib/api/types';

export const QUERY_KEYS = {
  auth: ['auth'] as const,
  user: ['user'] as const,
  userProfile: ['user', 'me'] as const,
  userSettings: ['user', 'settings'] as const,
  subjects: ['subjects'] as const,
  subject: (id: string) => ['subject', id] as const,
  questions: (params: ListQuestionsRequest) => ['questions', params] as const,
  quizSession: (id: string) => ['quiz', id] as const,
  results: ['results'] as const,
  result: (id: string) => ['result', id] as const,
  aiSuggestions: ['ai', 'suggestions'] as const,
  coachSession: (id: string) => ['coach', id] as const,
  tokenWallet: ['tokens'] as const,
  tokenTransactions: ['tokens', 'transactions'] as const,
  progressSummary: ['progress', 'summary'] as const,
  progressSubjects: ['progress', 'subjects'] as const,
  notificationPrefs: ['notifications', 'preferences'] as const,
  notifications: ['notifications'] as const,
  home: ['home'] as const,
  adBanner: (placement: string) => ['ads', 'banner', placement] as const,
};

export function useAuth() {
  return {
    signup: useMutation<SignupResponse, Error, SignupRequest>({
      mutationFn: (data) => authApi.signup(data),
    }),
    signin: useMutation<SigninResponse, Error, SigninRequest>({
      mutationFn: (data) => authApi.signin(data),
      onSuccess: () => {
        void authApi.refresh;
      },
    }),
    signout: useMutation<void, Error, void>({
      mutationFn: () => authApi.signout(),
    }),
    forgotPassword: useMutation<ForgotPasswordResponse, Error, ForgotPasswordRequest>({
      mutationFn: (data) => authApi.forgotPassword(data),
    }),
    resetPassword: useMutation<ResetPasswordResponse, Error, ResetPasswordRequest>({
      mutationFn: (data) => authApi.resetPassword(data),
    }),
  };
}

export function useUserProfile() {
  return useQuery<UserProfile, Error>({
    queryKey: QUERY_KEYS.userProfile,
    queryFn: () => usersApi.getMe(),
    staleTime: 60_000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation<UserProfile, Error, UpdateProfileRequest>({
    mutationFn: (data) => usersApi.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userProfile });
    },
  });
}

export function useChangePassword() {
  return useMutation<void, Error, ChangePasswordRequest>({
    mutationFn: (data) => usersApi.changePassword(data),
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  return useMutation<{ avatarUrl: string }, Error, FormData>({
    mutationFn: (formData) => usersApi.uploadAvatar(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userProfile });
    },
  });
}

export function useCompleteOnboarding() {
  const queryClient = useQueryClient();
  return useMutation<OnboardingCompleteResponse, Error, void>({
    mutationFn: () => usersApi.completeOnboarding(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userProfile });
    },
  });
}

export function useNotificationPreferences() {
  return useQuery<NotificationPrefs, Error>({
    queryKey: QUERY_KEYS.notificationPrefs,
    queryFn: () => notificationsApi.getPreferences(),
    staleTime: 60_000,
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();
  return useMutation<NotificationPreferences, Error, UpdateNotificationPrefsRequest>({
    mutationFn: (data) => notificationsApi.updatePreferences(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notificationPrefs });
    },
  });
}

export function useSettings() {
  return useQuery<UserSettings, Error>({
    queryKey: QUERY_KEYS.userSettings,
    queryFn: () => usersApi.getSettings(),
    staleTime: 60_000,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation<UserSettings, Error, UpdateSettingsRequest>({
    mutationFn: (data) => usersApi.updateSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userSettings });
    },
  });
}

export function useSubjects() {
  return useQuery<Subject[], Error>({
    queryKey: QUERY_KEYS.subjects,
    queryFn: () => subjectsApi.listSubjects(),
    staleTime: 60_000,
  });
}

export function useSubject(subjectId: string) {
  return useQuery<SubjectDetail, Error>({
    queryKey: QUERY_KEYS.subject(subjectId),
    queryFn: () => subjectsApi.getSubject(subjectId),
    staleTime: 60_000,
    enabled: !!subjectId,
  });
}

export function useQuestions(params: ListQuestionsRequest) {
  return useQuery<ListQuestionsResponse, Error>({
    queryKey: QUERY_KEYS.questions(params),
    queryFn: () => questionsApi.listQuestions(params),
    staleTime: 30_000,
    enabled: !!params.subjectId,
  });
}

export function useStartQuiz() {
  const queryClient = useQueryClient();
  return useMutation<StartQuizResponse, Error, StartQuizRequest>({
    mutationFn: (data) => quizzesApi.startQuiz(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.results });
    },
  });
}

export function useGenerateAiQuiz() {
  const queryClient = useQueryClient();
  return useMutation<StartAiQuizResponse, Error, StartAiQuizRequest>({
    mutationFn: (data) => quizzesApi.generateAiQuiz(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.results });
    },
  });
}

export function useCompleteQuiz() {
  const queryClient = useQueryClient();
  return useMutation<CompleteQuizResponse, Error, { sessionId: string; answers: CompleteQuizRequest['answers'] }>({
    mutationFn: ({ sessionId, answers }) => quizzesApi.completeQuiz(sessionId, { answers }),
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.result(data.id), data);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.results });
    },
  });
}

export function useResults(params?: ListResultsRequest) {
  return useQuery<ListResultsResponse, Error>({
    queryKey: QUERY_KEYS.results,
    queryFn: () => resultsApi.listResults(params),
    staleTime: 30_000,
  });
}

export function useResult(attemptId: string) {
  return useQuery<CompleteQuizResponse, Error>({
    queryKey: QUERY_KEYS.result(attemptId),
    queryFn: () => resultsApi.getResult(attemptId),
    staleTime: 60_000,
    enabled: !!attemptId,
  });
}

export function useCoachSuggestions() {
  return useQuery<CoachSuggestion[], Error>({
    queryKey: QUERY_KEYS.aiSuggestions,
    queryFn: () => aiApi.getCoachSuggestions(),
    staleTime: 60_000,
  });
}

export function useStartCoachSession() {
  return useMutation<StartCoachSessionResponse, Error, StartCoachSessionRequest>({
    mutationFn: (data) => aiApi.startCoachSession(data),
  });
}

export function useSendCoachMessage() {
  return useMutation<CoachMessageResponse, Error, { sessionId: string; text: string }>({
    mutationFn: ({ sessionId, text }) => aiApi.sendCoachMessageText(sessionId, text),
  });
}

export function useTokenWallet() {
  return useQuery<TokenBalance, Error>({
    queryKey: QUERY_KEYS.tokenWallet,
    queryFn: () => tokensApi.getWallet(),
    staleTime: 30_000,
  });
}

export function useBuyTokens() {
  const queryClient = useQueryClient();
  return useMutation<BuyTokensResponse, Error, BuyTokensRequest>({
    mutationFn: (data) => tokensApi.buyTokens(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tokenWallet });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tokenTransactions });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userProfile });
    },
  });
}

export function useTokenTransactions() {
  return useQuery<ListTransactionsResponse, Error>({
    queryKey: QUERY_KEYS.tokenTransactions,
    queryFn: () => tokensApi.listTransactions(),
    staleTime: 30_000,
  });
}

export function useProgressSummary() {
  return useQuery<ProgressSummary, Error>({
    queryKey: QUERY_KEYS.progressSummary,
    queryFn: () => progressApi.getProgressSummary(),
    staleTime: 60_000,
  });
}

export function useSubjectProgress() {
  return useQuery<SubjectProgressEntry[], Error>({
    queryKey: QUERY_KEYS.progressSubjects,
    queryFn: () => progressApi.getSubjectProgress(),
    staleTime: 60_000,
  });
}

export function useNotifications() {
  return useQuery<ListNotificationsResponse, Error>({
    queryKey: QUERY_KEYS.notifications,
    queryFn: () => notificationsApi.listNotifications(),
    staleTime: 30_000,
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, void>({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications });
    },
  });
}

export function useHome() {
  return useQuery<HomeResponse, Error>({
    queryKey: QUERY_KEYS.home,
    queryFn: () => homeApi.getHome(),
    staleTime: 30_000,
    retry: 1,
  });
}

export function useAdBanner(placement = 'home') {
  return useQuery<AdBannerResponse, Error>({
    queryKey: QUERY_KEYS.adBanner(placement),
    queryFn: () => adsApi.getBanner(placement),
    staleTime: 60_000,
    retry: 1,
  });
}
