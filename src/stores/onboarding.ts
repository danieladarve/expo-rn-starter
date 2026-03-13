import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const ONBOARDING_KEY = 'hasCompletedOnboarding';

interface OnboardingState {
  hasCompleted: boolean | null;
  isLoading: boolean;
  loadOnboardingStatus: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  hasCompleted: null,
  isLoading: true,

  loadOnboardingStatus: async () => {
    const value = await SecureStore.getItemAsync(ONBOARDING_KEY);
    set({ hasCompleted: value === 'true', isLoading: false });
  },

  completeOnboarding: async () => {
    await SecureStore.setItemAsync(ONBOARDING_KEY, 'true');
    set({ hasCompleted: true });
  },
}));