export type HabitFrequency = 'daily' | 'weekly' | 'custom';
export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone_number?: string;
  profile_picture?: string;
  created_at: string;
  xp: number;
}

export interface Habit {
  habit_id: string;
  user_id: string;
  habit_name: string;
  category: string;
  frequency: HabitFrequency;
  goal: number;
  streak: number;
  best_streak: number;
  created_at: string;
  reminder_time?: string; // HH:mm
  reminder_enabled?: boolean;
  reminder_days?: number[]; // 0-6 (Sunday-Saturday)
}

export interface Completion {
  completion_id: string;
  habit_id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  value: number;
}

export interface FocusSession {
  session_id: string;
  user_id: string;
  habit_id: string;
  start_time: string;
  end_time: string;
  duration: number; // in minutes
  completed: boolean;
}
