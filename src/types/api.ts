export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}


export interface GoalsResponse {
  goals: Goal[];
}

export interface OnboardingPreferences {
  name?: string;
  age?: number;
  activity_level?: string;
  sleep_hours?: string;
  stress_sources?: string[];
  enable_notifications?: boolean;
  enable_reminders?: boolean;
  [key: string]: any;
}

export interface OnboardingSubmitData {
  selected_goals: string[];
  initial_mood: 'great' | 'good' | 'okay' | 'low' | 'difficult';
  initial_sleep_hours: number;
  initial_stress_level: number;
  preferences?: OnboardingPreferences;
}

export interface OnboardingData {
  id: number;
  user_id: number;
  selected_goals: string[];
  initial_mood: string;
  initial_sleep_hours: number;
  initial_stress_level: number;
  preferences: OnboardingPreferences | null;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OnboardingResponse {
  message: string;
  data: OnboardingData;
  goals?: Goal[];
}
// ─────────────────────────────────────────────────────────────────────
// USER TYPES
// ─────────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
  avatar: string | null;
  auth_provider: 'email' | 'google';
  google_id?: string | null;
  email_verified_at: string | null;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
  preferences?: UserPreferences;
  goals?: Goal[];
}

export interface Profile {
  id: number;
  user_id: number;
  bio: string | null;
  date_of_birth: string | null;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
  location: string | null;
  timezone: string | null;
  language: string;
  interests: string[];
  streak_days: number;
  total_check_ins: number;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  id: number;
  user_id: number;
  notifications_enabled: boolean;
  email_notifications: boolean;
  push_notifications: boolean;
  daily_reminder_time: string | null;
  notification_types: string[];
  data_sharing_enabled: boolean;
  theme: 'light' | 'dark' | 'auto';
  app_language: string;
  analytics_enabled: boolean;
  privacy_settings: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// ─────────────────────────────────────────────────────────────────────
// AUTH TYPES
// ─────────────────────────────────────────────────────────────────────

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface GoogleAuthData {
  google_id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  message: string;
  has_completed_onboarding: boolean;
}

// ─────────────────────────────────────────────────────────────────────
// CHECK-IN TYPES
// ─────────────────────────────────────────────────────────────────────

export type MoodType = 'great' | 'good' | 'okay' | 'low' | 'difficult';
export type SleepQuality = 'excellent' | 'good' | 'fair' | 'poor';

export interface CheckIn {
  id: number;
  user_id: number;
  check_in_date: string;
  mood: MoodType;
  energy_level: number | null;
  stress_level: number | null;
  anxiety_level: number | null;
  sleep_hours: number | null;
  sleep_quality: SleepQuality | null;
  notes: string | null;
  activities: string[];
  symptoms: string[];
  meditation_completed: boolean;
  meditation_minutes: number;
  exercise_completed: boolean;
  exercise_minutes: number;
  water_glasses: number;
  created_at: string;
  updated_at: string;
}

export interface CheckInFormData {
  check_in_date: string;
  mood: MoodType;
  energy_level?: number;
  stress_level?: number;
  anxiety_level?: number;
  sleep_hours?: number;
  sleep_quality?: SleepQuality;
  notes?: string;
  activities?: string[];
  symptoms?: string[];
  meditation_completed?: boolean;
  meditation_minutes?: number;
  exercise_completed?: boolean;
  exercise_minutes?: number;
  water_glasses?: number;
}

// ─────────────────────────────────────────────────────────────────────
// PULSE SCORE TYPES
// ─────────────────────────────────────────────────────────────────────

export type TrendDirection = 'up' | 'down' | 'stable';

export interface PulseScore {
  id: number;
  user_id: number;
  score_date: string;
  total_score: number;
  mood_score: number;
  sleep_score: number;
  stress_score: number;
  energy_score: number;
  activity_score: number;
  trend: TrendDirection;
  insights: string | null;
  created_at: string;
  updated_at: string;
}

export interface ScoreBreakdown {
  total_score: number;
  date: string;
  trend: TrendDirection;
  insights: string | null;
  breakdown: {
    category: string;
    score: number;
    percentage: number;
    color: string;
  }[];
}

export interface ScoreTrends {
  data: {
    date: string;
    total: number;
    mood: number;
    sleep: number;
    stress: number;
    energy: number;
    activity: number;
  }[];
  stats: {
    average: number;
    trend: 'improving' | 'declining' | 'stable';
  };
}

// ─────────────────────────────────────────────────────────────────────
// GOAL TYPES
// ─────────────────────────────────────────────────────────────────────

export type GoalStatus = 'active' | 'completed' | 'paused';

export interface Goal {
  id: number;
  key: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  pivot?: {
    progress: number;
    status: GoalStatus;
    started_at: string;
    completed_at: string | null;
  };
}

// ─────────────────────────────────────────────────────────────────────
// COACHING TYPES
// ─────────────────────────────────────────────────────────────────────

export type CoachingStatus = 'active' | 'completed' | 'archived';
export type MessageSender = 'user' | 'ai';

export interface CoachingSession {
  id: number;
  user_id: number;
  title: string;
  topic: string;
  status: CoachingStatus;
  started_at: string;
  ended_at: string | null;
  message_count: number;
  created_at: string;
  updated_at: string;
  coach_type: string ; 
  messages?: CoachingMessage[];
}

export interface CoachingMessage {
  id: number;
  coaching_session_id: number;
  sender: MessageSender;
  message: string;
  suggested_actions: string[];
  resources: {
    type: string;
    title: string;
    url?: string;
  }[];
  created_at: string;
  updated_at: string;
}

export interface CreateSessionData {
  topic: string;
  title?: string;
  coach_type: string ;
  initial_message: string | null;
}

// ─────────────────────────────────────────────────────────────────────
// COMMUNITY TYPES
// ─────────────────────────────────────────────────────────────────────

export type PostType = 'share' | 'question' | 'achievement' | 'support';

export interface CommunityPost {
  [x: string]: any;
  id: number;
  user_id: number;
  title: string | null;
  content: string;
  post_type: PostType;
  tags: string[];
  image_url: string | null;
  is_anonymous: boolean;
  is_published: boolean;
  published_at: string | null;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
  user?: User;
  is_liked?: boolean;
  author_name?: string;
  author_avatar?: string;
  comments?: PostComment[];
}

export interface PostComment {
  id: number;
  community_post_id: number;
  user_id: number;
  parent_id: number | null;
  content: string;
  is_anonymous: boolean;
  created_at: string;
  updated_at: string;
  user?: User;
  author_name?: string;
  author_avatar?: string;
  replies?: PostComment[];
}

export interface CreatePostData {
  title?: string;
  content: string;
  post_type: PostType;
  tags?: string[];
  image?: any;
  image_url?: string;
  is_anonymous?: boolean;
}

export interface CreateCommentData {
  content: string;
  parent_id?: number | null;
  is_anonymous?: boolean;
}

// ─────────────────────────────────────────────────────────────────────
// NOTIFICATION TYPES
// ─────────────────────────────────────────────────────────────────────

export type NotificationType = 
  | 'check_in_reminder'
  | 'achievement'
  | 'comment'
  | 'like'
  | 'coaching'
  | 'goal'
  | 'system';

export interface Notification {
  id: number;
  user_id: number;
  type: NotificationType;
  title: string;
  message: string;
  data: Record<string, any>;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
  updated_at: string;
}

// ─────────────────────────────────────────────────────────────────────
// ONBOARDING TYPES
// ─────────────────────────────────────────────────────────────────────


// ─────────────────────────────────────────────────────────────────────
// STATS TYPES
// ─────────────────────────────────────────────────────────────────────

export interface UserStats {
  total_check_ins: number;
  current_streak: number;
  total_coaching_sessions: number;
  total_posts: number;
  total_comments: number;
  total_likes_given: number;
  total_likes_received: number;
  active_goals: number;
  completed_goals: number;
  average_pulse_score: number;
  member_since: string;
}