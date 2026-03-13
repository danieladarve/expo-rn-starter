import type { ApiResponse, AuthTokens, User } from '@/types';

const MOCK_USER: User = {
  id: '1',
  email: 'demo@example.com',
  name: 'Demo User',
  avatarUrl: null,
  createdAt: '2025-01-15T00:00:00Z',
};

const MOCK_TOKENS: AuthTokens = {
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
};

type MockHandler = (body: Record<string, unknown>) => unknown;

const MOCK_ROUTES: Record<string, MockHandler> = {
  'POST /auth/login': (body) => {
    if (!body.email || !body.password) {
      throw { status: 422, message: 'Validation failed', errors: { email: ['Email is required'], password: ['Password is required'] } };
    }
    if (body.password === 'wrong') {
      throw { status: 401, message: 'Invalid credentials' };
    }
    return {
      success: true,
      message: 'Login successful',
      data: {
        user: { ...MOCK_USER, email: body.email as string },
        tokens: MOCK_TOKENS,
      },
    } satisfies ApiResponse<{ user: User; tokens: AuthTokens }>;
  },

  'POST /auth/register': (body) => {
    if (!body.email || !body.password || !body.name) {
      throw { status: 422, message: 'Validation failed', errors: { email: ['Email is required'] } };
    }
    return {
      success: true,
      message: 'Registration successful',
      data: {
        user: {
          ...MOCK_USER,
          name: body.name as string,
          email: body.email as string,
        },
        tokens: MOCK_TOKENS,
      },
    } satisfies ApiResponse<{ user: User; tokens: AuthTokens }>;
  },

  'POST /auth/forgot-password': () => ({
    success: true,
    message: 'Reset link sent',
    data: null,
  }),

  'GET /auth/me': () => ({
    data: MOCK_USER,
  }),

  'POST /push-tokens': () => ({
    success: true,
    message: 'Token registered',
    data: null,
  }),
};

export function isMockEnabled(): boolean {
  return process.env.EXPO_PUBLIC_MOCK_API === 'true';
}

export async function mockApiClient<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  const method = (options.method ?? 'GET').toUpperCase();
  const routeKey = `${method} ${endpoint}`;
  const handler = MOCK_ROUTES[routeKey];

  if (!handler) {
    console.warn(`[Mock API] No handler for ${routeKey}, returning empty`);
    return { success: true, data: null, message: 'OK' } as T;
  }

  const body = options.body ? JSON.parse(options.body as string) : {};

  try {
    const result = handler(body);
    return result as T;
  } catch (thrown: unknown) {
    const err = thrown as { status: number; message: string; errors?: Record<string, string[]> };
    const { ApiError } = await import('@/lib/api-client');
    throw new ApiError(err.status, err.message, err.errors);
  }
}