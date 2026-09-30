export type ID = string;
export type SubjectId = string;
export type QuestionId = string;
export type AttemptId = string;
export type SessionId = string;
export type CoachSessionId = string;
export type TransactionId = string;

export type QuizMode = 'past' | 'ai';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type PaymentProvider = 'paystack' | 'flutterwave';
export type IconName =
  | 'book-open'
  | 'edit-3'
  | 'zap'
  | 'box'
  | 'activity'
  | 'globe'
  | 'phone'
  | 'award'
  | 'trending-up'
  | 'map'
  | 'target'
  | 'calendar'
  | 'sun'
  | 'bell'
  | 'bar-chart-2'
  | 'flame'
  | 'mic'
  | 'mail'
  | 'lock'
  | 'user'
  | 'eye'
  | 'eye-off'
  | 'check'
  | 'check-circle'
  | 'x-circle'
  | 'arrow-left'
  | 'arrow-right'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-up'
  | 'chevron-down'
  | 'info'
  | 'alert-circle'
  | 'shopping-bag'
  | 'plus'
  | 'log-out'
  | 'refresh-cw'
  | 'rotate-ccw'
  | 'search'
  | 'filter'
  | 'settings'
  | 'volume-2'
  | 'smartphone'
  | 'grid'
  | 'edit-2'
  | 'save'
  | 'shield'
  | 'menu'
  | 'x'
  | 'minus'
  | 'trending-up';

export interface ApiErrorResponse {
  error: {
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  count: number;
}

export class ApiError extends Error {
  readonly status: number;
  readonly details?: ApiErrorResponse['error']['details'];
  readonly isApiError = true;

  constructor(status: number, message: string, details?: ApiErrorResponse['error']['details']) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }

  static isApiError(err: unknown): err is ApiError {
    return err instanceof ApiError || (err != null && typeof err === 'object' && (err as ApiError).isApiError === true);
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isPaymentRequired(): boolean {
    return this.status === 402;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isConflict(): boolean {
    return this.status === 409;
  }

  get isValidationError(): boolean {
    return this.status === 422;
  }
}

export interface PublicUser {
  id: ID;
  name: string;
  email: string;
  course: string;
  examYear: string;
  avatarUrl: string | null;
  createdAt: string;
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  course: string;
  examYear: string;
}

export interface SignupResponse {
  user: PublicUser;
  session: SessionTokens;
  onboarding: { completed: boolean };
}

export interface SigninRequest {
  email: string;
  password: string;
}

export type SigninResponse = SignupResponse;

export interface RefreshRequest {
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface SignoutRequest {
  refreshToken?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}

export interface AdminSigninRequest {
  email: string;
  password: string;
}

export type AdminSigninResponse = SigninResponse;

export interface UserStats {
  questionsAnswered: number;
  averageScore: number;
  currentStreak: number;
  sessionsCompleted: number;
}

/**
 * Server-computed access state. AI features (Smart Practice and the voice
 * coach) are unlocked by token balance, not a subscription, so this is what the
 * client gates on instead of any plan state.
 */
export interface AccessInfo {
  canUseAi: boolean;
  canUseCoach: boolean;
  aiQuizTokenCost: number;
  coachMessageTokenCost: number;
}

export interface TokenBalance {
  total: number;
  used: number;
  remaining: number;
}

export interface UserProfile {
  id: ID;
  name: string;
  email: string;
  course: string;
  examYear: string;
  avatarUrl: string | null;
  createdAt: string;
  stats: UserStats;
  tokens: TokenBalance;
  access: AccessInfo;
  onboarding: { completed: boolean };
}

export interface UpdateProfileRequest {
  name?: string;
  email?: string;
  course?: string;
  examYear?: string;
  avatarUrl?: string | null;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface PushDeviceToken {
  token: string;
  platform: 'android' | 'ios';
}

export interface NotificationPreferences {
  dailyReminder: boolean;
  streakAlerts: boolean;
  weeklySummary: boolean;
  examCountdown: boolean;
  reminderTime: string;
  timezone: string;
  pushDeviceTokens: PushDeviceToken[];
}

export type UpdateNotificationPreferencesRequest = Partial<
  Omit<NotificationPreferences, 'reminderTime'> & {
    reminderTime?: string;
  }
>;

export interface UserSettings {
  soundEffects: boolean;
  haptics: boolean;
  sponsoredContent: boolean;
  reducedMotion: boolean;
  dailyGoal: 10 | 20 | 30;
  appVersion: string;
  contentVersion: string;
}

export type UpdateSettingsRequest = Partial<
  Pick<
    UserSettings,
    'soundEffects' | 'haptics' | 'sponsoredContent' | 'reducedMotion' | 'dailyGoal'
  >
>;

export interface OnboardingCompleteResponse {
  completed: boolean;
}

export interface SubjectProgress {
  completed: number;
  total: number;
}

export interface Subject {
  id: SubjectId;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  topics: string[];
  progress: SubjectProgress;
}

export interface SubjectDetail extends Subject {
  availableYears: number[];
}

export interface Question {
  id: QuestionId;
  subjectId: SubjectId;
  topic: string;
  year: number | null;
  text: string;
  options: string[];
  difficulty: Difficulty;
  correctAnswer: string;
  explanation: string;
}

export interface ListQuestionsRequest {
  subjectId: SubjectId;
  topic?: string;
  year?: number;
  limit?: number;
  offset?: number;
}

export interface ListQuestionsResponse extends PaginatedResponse<Question> {}

export interface StartQuizRequest {
  subjectId: SubjectId;
  topic?: string;
  year?: number;
  questionCount?: number;
}

export interface StartQuizResponse {
  id: SessionId;
  subjectId: SubjectId;
  subjectName: string;
  topic: string | null;
  mode: 'past';
  year: number | null;
  startedAt: string;
  questions: Question[];
}

/**
 * Client-side representation of the quiz currently in progress. Produced by
 * QuizContext from either a past-question or an AI start response so the quiz
 * screen can treat both modes uniformly.
 */
export interface QuizSession {
  id: SessionId;
  subjectId: SubjectId;
  subjectName: string;
  topic: string;
  mode: QuizMode;
  year?: number;
  difficulty?: string;
  questions: Question[];
}

export interface StartAiQuizRequest {
  subjectId: SubjectId;
  topic: string;
  difficulty?: Difficulty;
  questionCount?: number;
}

export interface StartAiQuizResponse {
  id: SessionId;
  mode: 'ai';
  questions: Question[];
}

export interface CompleteQuizRequest {
  answers: Record<QuestionId, string>;
}

export interface ReviewItem {
  questionId: QuestionId;
  userAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
}

export interface CompleteQuizResponse {
  id: AttemptId;
  subjectName: string;
  topic: string | null;
  mode: QuizMode;
  questions: Question[];
  answers: Record<QuestionId, string>;
  score: number;
  percentage: number;
  completedAt: string;
  review: ReviewItem[];
}

export interface ResultSummary {
  id: AttemptId;
  subjectName: string;
  topic: string | null;
  mode: QuizMode;
  questionsCount: number;
  score: number;
  percentage: number;
  completedAt: string;
}

export interface ListResultsRequest {
  subjectId?: SubjectId;
  limit?: number;
  offset?: number;
}

export interface ListResultsResponse extends PaginatedResponse<ResultSummary> {}

export interface CoachSuggestion {
  icon: string;
  label: string;
  samplePrompt: string;
}

export interface StartCoachSessionRequest {
  voiceProfileId?: string;
}

export interface StartCoachSessionResponse {
  sessionId: CoachSessionId;
  tokenCostPerInteraction: number;
  available: boolean;
}

export interface CoachMessageResponse {
  transcribedText?: string;
  replyText: string;
  replyAudioUrl: string | null;
  tokensUsed: number;
  remainingTokens: number;
  suggestions: string[];
}

export interface TokenTransaction {
  id: TransactionId;
  type: 'purchase' | 'spend';
  amount: number;
  balanceAfter: number;
  reason: string;
  createdAt: string;
}

export interface ListTransactionsResponse extends PaginatedResponse<TokenTransaction> {}

export type BuyTokensRequest = {
  packId: 'pack-500' | 'pack-1500' | 'pack-5000';
  paymentReference: string;
  provider: PaymentProvider;
};

export interface BuyTokensResponse {
  success: boolean;
  tokensAdded: number;
  newTotal: number;
  newRemaining: number;
  transactionId: TransactionId;
}

export interface ProgressOverview {
  questionsAnswered: number;
  accuracy: number;
  sessionsCompleted: number;
  currentStreakDays: number;
  longestStreakDays: number;
}

export interface WeeklyPerformanceEntry {
  day: string;
  correct: number;
  total: number;
}

export interface SubjectProgressEntry {
  subjectId: SubjectId;
  subjectName: string;
  accuracy: number;
  questionsAnswered: number;
  completed: number;
  total: number;
}

export interface WeakestTopic {
  subjectId: SubjectId;
  topic: string;
  accuracy: number;
}

export interface ProgressSummary {
  overview: ProgressOverview;
  weeklyPerformance: WeeklyPerformanceEntry[];
  bySubject: SubjectProgressEntry[];
  weakestTopics: WeakestTopic[];
  nextFocusSuggestion: { subjectId: SubjectId; reason: string } | null;
}

export interface NotificationItem {
  id: ID;
  icon: string;
  colorKey: string;
  title: string;
  text: string;
  time: string;
  read: boolean;
  deepLink: string | null;
}

export interface ListNotificationsResponse {
  items: NotificationItem[];
  hasUnread: boolean;
}

export interface HeroContinueSubject {
  id: SubjectId;
  topic: string | null;
  ofTotal: string;
  progress: number;
}

export interface HomeStats {
  questionsDone: number;
  averageScore: string;
  streak: string;
}

export interface SmartPracticePromo {
  ctaText: string;
  subText: string;
}

export interface DailyGoalProgress {
  target: number;
  completed: number;
}

export interface HomeResponse {
  greeting: string;
  examPlan: string;
  streak: number;
  heroContinueSubject: HeroContinueSubject | null;
  stats: HomeStats;
  smartPracticePromo: SmartPracticePromo;
  dailyGoalProgress: DailyGoalProgress;
}

export interface AdBannerResponse {
  skip: boolean;
  id?: string;
  title?: string;
  subtitle?: string;
  cta?: string;
  url?: string;
  imageUrl?: string;
}

export interface AdminSubject {
  id: SubjectId;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  topics: string[];
}

export interface AdminQuestion extends Question {
  source: 'past' | 'generated';
  generatedForUserId?: ID | null;
  generatedAt?: string;
}

export interface AdminUserSummary {
  id: ID;
  name: string;
  email: string;
  course: string;
  examYear: string;
  avatarUrl: string | null;
  role: 'user' | 'admin';
  status: 'active' | 'unverified' | 'blocked';
  createdAt: string;
  stats: UserStats;
}

export interface AdminAttemptSummary extends ResultSummary {}

export interface AdminAdCampaign {
  id: ID;
  placement: string;
  title: string;
  subtitle: string;
  cta: string;
  url: string;
  imageUrl: string;
  active: boolean;
  weight: number;
}

export interface UsageSummary {
  dau: number;
  mau: number;
  totalUsers: number;
  tokensSoldRevenueNGN: number;
  tokensPurchased: number;
  tokensSpent: number;
  generatedAt: string;
}
