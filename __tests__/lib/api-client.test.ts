import * as SecureStore from 'expo-secure-store';

import { apiClient, ApiError } from '@/lib/api-client';

// Mock fetch globally
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('apiClient', () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it('attaches Bearer token when token exists', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(
      'my-token',
    );
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ data: 'result' }),
    });

    await apiClient('/test');

    expect(mockFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer my-token',
        }),
      }),
    );
  });

  it('omits Authorization header when no token', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ data: 'result' }),
    });

    await apiClient('/test');

    const headers = mockFetch.mock.calls[0][1].headers;
    expect(headers.Authorization).toBeUndefined();
  });

  it('returns parsed JSON on success', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ success: true, data: { id: 1 } }),
    });

    const result = await apiClient('/test');
    expect(result).toEqual({ success: true, data: { id: 1 } });
  });

  it('throws ApiError on non-2xx response', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: () =>
        Promise.resolve({
          message: 'Validation failed',
          errors: { email: ['Email is required'] },
        }),
    });

    await expect(apiClient('/test')).rejects.toThrow(ApiError);

    try {
      await apiClient('/test');
    } catch (error) {
      // re-setup mock for second call
    }
  });

  it('handles non-JSON error responses', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: () => Promise.reject(new Error('not json')),
    });

    await expect(apiClient('/test')).rejects.toThrow('Network error');
  });
});