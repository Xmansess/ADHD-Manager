

export type TaskStatus = string;

// New interface for Column management
export interface Column {
    id: string;
    title: string;
    color: string; // Hex code
    isDefault: boolean;
}

export const DEFAULT_STATUSES: string[] = ['To Do', 'In Progress', 'Done'];

// Default column configuration for fresh installs or migration
export const DEFAULT_COLUMNS: Column[] = [
    { id: 'todo', title: 'To Do', color: '#6366f1', isDefault: true },
    { id: 'inprogress', title: 'In Progress', color: '#f59e0b', isDefault: true },
    { id: 'done', title: 'Done', color: '#10b981', isDefault: true }
];

export type TaskPriority = 1 | 2 | 3 | 4 | 5;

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
  priority?: TaskPriority;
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

export interface BackupData {
    tasks: Task[];
    columns: Column[];
    budgetState: BudgetState;
    transactions: Transaction[];
    habits: Habit[];
    habitCompletions: HabitCompletions;
    theme: string;
    timestamp: number;
}