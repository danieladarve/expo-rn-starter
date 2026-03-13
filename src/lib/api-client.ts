import * as SecureStore from 'expo-secure-store';

import { isMockEnabled, mockApiClient } from '@/lib/mock-api';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.example.com';

async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync('accessToken');
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiClient<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  if (isMockEnabled()) {
    return mockApiClient<T>(endpoint, options);
  }

  const token = await getToken();

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Network error' }));
    throw new ApiError(response.status, error.message, error.errors);
  }

  return response.json();
}
