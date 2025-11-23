

export type TaskStatus = string;

export const DEFAULT_STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'Done'];

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id:string;
  title: string;
  description?: string;
  status: TaskStatus;
  subtasks: Subtask[];
  // New Pomodoro fields
  estimatedPomodoros: number; // User's estimate (1-5+)
  completedPomodoros: number; // Actual full sessions finished
  totalTimeSpent: number; // Total minutes spent in focus mode
}

export interface TimerState {
  isActive: boolean;
  timeRemaining: number;
  mode: 'work' | 'break';
  workDuration: number;
  breakDuration: number;
  taskId: string | null;
  lastTick: number | null; // To track partial time on pause
}

// Budget Types
export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'AMD';

// Changed from enum to string to support custom categories
export type BudgetCategory = string; 

export const DEFAULT_CATEGORIES: string[] = [
    'Food',
    'Home',
    'Clothes',
    'Entertainment',
    'Money to Parents',
];

export interface IncomeSettings {
    amount: number;
    dayOfMonth: number;
}

export type BudgetPlan = Record<string, number>;

export interface BudgetState {
    isSetup: boolean;
    currentBalance: number;
    totalSavings: number;
    currency: Currency;
    income: IncomeSettings;
    categories: string[]; // List of active categories
    plan: BudgetPlan;
    lastIncomeAppliedMonth: string | null;
}

export interface Transaction {
    id: string;
    date: string; // ISO string
    description: string;
    amount: number;
    category: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string; // Emoji or icon name
  color: string; // Tailwind CSS color class
  notes?: string;
}

// Maps a date string 'YYYY-MM-DD' to an array of completed habit IDs
export type HabitCompletions = Record<string, string[]>;