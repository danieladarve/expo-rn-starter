import * as SecureStore from 'expo-secure-store';

import { useAuthStore } from '@/stores/auth';
import type { AuthTokens, User } from '@/types';

// Mock the api-client module
jest.mock('@/lib/api-client', () => {
  class MockApiError extends Error {
    statusCode: number;
    errors?: Record<string, string[]>;
    constructor(statusCode: number, msg: string, errors?: Record<string, string[]>) {
      super(msg);
      this.name = 'ApiError';
      this.statusCode = statusCode;
      this.errors = errors;
    }
  }
  return {
    apiClient: jest.fn(),
    ApiError: MockApiError,
  };
});

const mockApiClient = jest.requireMock('@/lib/api-client').apiClient as jest.Mock;

const mockUser: User = {
  id: '1',
  email: 'test@example.com',
  name: 'Test User',
  avatarUrl: null,
  createdAt: '2024-01-01T00:00:00Z',
};

const mockTokens: AuthTokens = {
  accessToken: 'access-token-123',
  refreshToken: 'refresh-token-456',
};

describe('useAuthStore', () => {
  beforeEach(() => {
    // Reset Zustand store state
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: true,
    });
  });

  describe('setAuth', () => {
    it('stores tokens and sets user', async () => {
      await useAuthStore.getState().setAuth(mockUser, mockTokens);

      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('accessToken', 'access-token-123');
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('refreshToken', 'refresh-token-456');

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
    });
  });

  describe('clearAuth', () => {
    it('removes tokens and resets state', async () => {
      // Set up authenticated state first
      useAuthStore.setState({
        user: mockUser,
        isAuthenticated: true,
        isLoading: false,
      });

      await useAuthStore.getState().clearAuth();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('accessToken');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('refreshToken');

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
    });
  });

  describe('loadStoredAuth', () => {
    it('sets isLoading false when no token exists', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);

      await useAuthStore.getState().loadStoredAuth();

      const state = useAuthStore.getState();
      expect(state.isLoading).toBe(false);
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
    });

    it('hydrates user when token exists and API succeeds', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce('stored-token');
      mockApiClient.mockResolvedValueOnce({ data: mockUser });

      await useAuthStore.getState().loadStoredAuth();

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
    });

    it('clears state when token exists but API fails', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce('stored-token');
      mockApiClient.mockRejectedValueOnce(new Error('Unauthorized'));

      await useAuthStore.getState().loadStoredAuth();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('accessToken');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('refreshToken');

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
    });
  });
});
