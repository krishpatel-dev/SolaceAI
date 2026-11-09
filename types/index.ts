export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export interface MoodEntry {
  id: string;
  userId: string;
  moodLevel: MoodLevel;
  note?: string;
  tag?: string;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  lastMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  streakDays: number;
  totalSessions: number;
  joinedAt: string;
  lastActiveDate?: string;
  notificationsEnabled: boolean;
  companionTone?: 'gentle' | 'direct' | 'playful';
  morningReminderTime?: string;
  eveningReminderTime?: string;
}

export interface BreathingPattern {
  id: string;
  name: string;
  description: string;
  inhale: number;
  hold1: number;
  exhale: number;
  hold2: number;
  cycles: number;
  color: string[];
}

export interface Affirmation {
  id: string;
  text: string;
  category: string;
}
