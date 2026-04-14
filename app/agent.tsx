import { useEffect } from 'react';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import { useAppStore } from '../store/useAppStore';

/**
 * Handles deep links to mobileplatformhomework://agent?prompt=...
 * Opens the agent flyout and pre-fills the prompt message.
 */
export default function AgentDeepLinkHandler() {
  const { prompt } = useGlobalSearchParams<{ prompt: string }>();
  const setPrefilledPrompt = useAppStore(state => state.setPrefilledPrompt);
  const setIsFlyoutOpen = useAppStore(state => state.setIsFlyoutOpen);
  const router = useRouter();

  useEffect(() => {
    if (prompt) {
      setPrefilledPrompt(prompt);
      setIsFlyoutOpen(true);
    }
    
    // Redirect back to the main tabs immediately
    // Use replace to keep history clean
    router.replace('/(tabs)');
  }, [prompt]);

  return null;
}
