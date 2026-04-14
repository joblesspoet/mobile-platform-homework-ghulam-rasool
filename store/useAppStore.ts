import { create } from 'zustand';
import ActivityLogger from '../modules/activity-logger';

export type CommandStatus = 'PENDING_CONFIRMATION' | 'EXECUTED' | 'REJECTED' | 'FAILED';

export interface ActivityLogEntry {
  id: string;
  timestamp: number;
  command: string;
  params: any;
  status: CommandStatus;
  reason?: string;
}

export interface PendingAction {
  command: string;
  params: any;
  resolve: (value: boolean) => void;
}

interface AppState {
  theme: 'light' | 'dark';
  exploreFilter: string;
  activityLog: ActivityLogEntry[];
  isFlyoutOpen: boolean;
  prefilledPrompt: string | null;
  
  // Actions
  setTheme: (theme: 'light' | 'dark') => void;
  setExploreFilter: (filter: string) => void;
  addLogEntry: (entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>) => void;
  setIsFlyoutOpen: (isOpen: boolean) => void;
  setPrefilledPrompt: (prompt: string | null) => void;
  clearLog: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  theme: 'dark', // Default
  exploreFilter: 'all',
  activityLog: [],
  isFlyoutOpen: false,
  prefilledPrompt: null,

  setTheme: (theme) => {
    set({ theme });
    // Manually persist to native
    ActivityLogger.saveSetting('theme', theme);
  },
  
  setExploreFilter: (exploreFilter) => set({ exploreFilter }),
  
  addLogEntry: (entry) => set((state) => ({
    activityLog: [
      ...state.activityLog,
      {
        ...entry,
        id: Math.random().toString(36).substring(7),
        timestamp: Date.now(),
      },
    ],
  })),
  
  setIsFlyoutOpen: (isFlyoutOpen) => set({ isFlyoutOpen }),
  
  setPrefilledPrompt: (prefilledPrompt) => set({ prefilledPrompt }),
  
  clearLog: () => set({ activityLog: [] }),
}));
