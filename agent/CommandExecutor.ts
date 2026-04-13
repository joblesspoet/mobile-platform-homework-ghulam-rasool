import { router } from 'expo-router';
import ActivityLogger from '../modules/activity-logger';
import { useAppStore } from '../store/useAppStore';

export class CommandExecutor {
  static execute(command: string, params: any) {
    const store = useAppStore.getState();

    switch (command) {
      case 'navigate': {
        const { screen } = params;
        if (screen === 'home') {
          router.push('/');
        } else {
          router.push(`/${screen}` as any);
        }
        store.setIsFlyoutOpen(false);
        break;
      }

      case 'applyExploreFilter': {
        store.setExploreFilter(params.filter);
        break;
      }

      case 'setPreference': {
        if (params.key === 'theme') {
          store.setTheme(params.value);
        }
        break;
      }

      case 'exportAuditLog': {
        const logs = JSON.stringify(store.activityLog);
        ActivityLogger.exportLogs(logs)
          .then(path => console.log(`Logs exported to: ${path}`))
          .catch(err => console.error('Export failed', err));
        break;
      }

      case 'showCapabilities': {
        // Handled entirely in AgentFlyout UI — no state side-effect, skip logging
        return;
      }
      
      case 'openFlyout': {
        // If already open, do nothing — don't re-log a no-op
        if (store.isFlyoutOpen) return;
        store.setIsFlyoutOpen(true);
        break;
      }
      
      case 'closeFlyout': {
        store.setIsFlyoutOpen(false);
        break;
      }
      
      case 'showAlert': {
        const { title, message } = params;
        require('react-native').Alert.alert(title, message);
        break;
      }

      default:
        console.warn(`No executor for command: ${command}`);
    }

    // Always log successful execution
    store.addLogEntry({
      command,
      params,
      status: 'EXECUTED',
    });
  }
}