import { NativeModule, requireNativeModule } from 'expo-modules-core';

declare class ActivityLoggerModule extends NativeModule {
  exportLogs(logsJson: string): Promise<string>;
  saveSetting(key: string, value: string): Promise<void>;
  getSetting(key: string): Promise<string | null>;
}

let ActivityLogger: ActivityLoggerModule;
try {
  ActivityLogger = requireNativeModule('ActivityLogger');
} catch (e) {
  // Fallback for Expo Go / Web
  ActivityLogger = {
    exportLogs: async () => {
      console.warn('Native ActivityLogger not found. Mocking log export.');
      return 'mock-path';
    },
    saveSetting: async (key, value) => {
      console.warn(`Native ActivityLogger not found. Mocking save: ${key}=${value}`);
      // In Expo Go, we can fallback to nothing or a simple memory store
    },
    getSetting: async (key) => {
      console.warn(`Native ActivityLogger not found. Mocking get: ${key}`);
      return null;
    }
  } as any;
}

export default ActivityLogger;
