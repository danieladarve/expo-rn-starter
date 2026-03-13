import * as SecureStore from 'expo-secure-store';

import { useOnboardingStore } from '@/stores/onboarding';

describe('useOnboardingStore', () => {
  beforeEach(() => {
    useOnboardingStore.setState({
      hasCompleted: null,
      isLoading: true,
    });
  });

  describe('loadOnboardingStatus', () => {
    it('sets hasCompleted true when storage has value', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce('true');

      await useOnboardingStore.getState().loadOnboardingStatus();

      const state = useOnboardingStore.getState();
      expect(state.hasCompleted).toBe(true);
      expect(state.isLoading).toBe(false);
    });

    it('sets hasCompleted false when storage is empty', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);

      await useOnboardingStore.getState().loadOnboardingStatus();

      const state = useOnboardingStore.getState();
      expect(state.hasCompleted).toBe(false);
      expect(state.isLoading).toBe(false);
    });
  });

  describe('completeOnboarding', () => {
    it('persists to storage and sets hasCompleted true', async () => {
      await useOnboardingStore.getState().completeOnboarding();

      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'hasCompletedOnboarding',
        'true',
      );
      expect(useOnboardingStore.getState().hasCompleted).toBe(true);
    });
  });
});