import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

/**
 * Handles deep links to mobileplatformhomework://agent?prompt=...
 * Sets the prefilled prompt, opens the flyout, then redirects to tabs.
 *
 * useLocalSearchParams is used instead of useGlobalSearchParams so the
 * params are read from this route's own URL before the redirect clears them.
 */
export default function AgentDeepLinkHandler() {
  const { prompt } = useLocalSearchParams<{ prompt: string }>();
  const router = useRouter();

  useEffect(() => {
    // Always redirect back to tabs — this screen is never visible
    const redirect = () => router.replace('/(tabs)');

    if (prompt) {
      // Set store state first, then redirect after a tick so AgentFlyout
      // has time to pick up the new values before this screen unmounts
      useAppStore.getState().setPrefilledPrompt(decodeURIComponent(prompt));
      useAppStore.getState().setIsFlyoutOpen(true);
      setTimeout(redirect, 50);
    } else {
      redirect();
    }
  }, []);

  return null;
}