# Expo RN Starter

A production-ready React Native starter template built with Expo, featuring authentication flows, onboarding, push notifications, and a modern development stack.

## Features

- **Authentication** -- Login, registration, and password reset with token-based auth
- **Onboarding** -- Multi-slide carousel with skip and completion tracking
- **Push Notifications** -- Expo push token registration with deep link handling
- **Tab Navigation** -- Home, Explore, and Profile screens with Expo Router
- **Secure Storage** -- Encrypted token storage via `expo-secure-store`
- **Mock API** -- Built-in mock API for offline development
- **NativeWind** -- Tailwind CSS styling for React Native
- **Type Safety** -- Full TypeScript with strict mode and path aliases
- **Testing** -- Jest + React Testing Library with component, store, hook, and integration tests
- **CI/CD** -- GitHub Actions with EAS Build and App Store / Play Store submission

## Tech Stack

| Category | Technology |
|---|---|
| Framework | [Expo SDK 54](https://expo.dev) / React Native 0.81 |
| Navigation | [Expo Router v4](https://docs.expo.dev/router/introduction/) (file-based) |
| Styling | [NativeWind v4](https://www.nativewind.dev/) / Tailwind CSS 3 |
| State | [Zustand 5](https://zustand-demo.pmnd.rs/) |
| Data Fetching | [TanStack Query v5](https://tanstack.com/query) |
| Storage | [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/) |
| Notifications | [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) |
| Images | [Expo Image](https://docs.expo.dev/versions/latest/sdk/image/) |
| Animations | [React Native Reanimated 4](https://docs.swmansion.com/react-native-reanimated/) |
| Testing | [Jest](https://jestjs.io/) + [React Testing Library](https://testing-library.com/docs/react-native-testing-library/intro/) |
| CI/CD | GitHub Actions + [EAS Build](https://docs.expo.dev/build/introduction/) |

## Getting Started

### Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [pnpm](https://pnpm.io/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- iOS Simulator (macOS) or Android Emulator

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/expo-rn-starter.git
cd expo-rn-starter

# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env
```

### Running the App

```bash
# Start development server
pnpm start

# Start with cache cleared
pnpm start-clear

# Run on iOS simulator
pnpm ios

# Run on Android emulator
pnpm android

# Run on web
pnpm web
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run with coverage report
pnpm test:coverage
```

## Project Structure

```
expo-rn-starter/
├── app/                           # Expo Router file-based routes
│   ├── _layout.tsx                # Root layout (auth guard, providers)
│   ├── +not-found.tsx             # 404 fallback
│   ├── onboarding.tsx             # Onboarding carousel
│   ├── privacy-policy.tsx         # Legal page
│   ├── terms-of-service.tsx       # Legal page
│   ├── (auth)/                    # Auth group (stack navigation)
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── forgot-password.tsx
│   └── (tabs)/                    # Main app (tab navigation)
│       ├── _layout.tsx
│       ├── index.tsx              # Home
│       ├── explore.tsx            # Explore
│       └── profile.tsx            # Profile
├── src/
│   ├── components/
│   │   ├── ui/                    # Reusable UI components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── separator.tsx
│   │   │   └── loading-screen.tsx
│   │   └── error-boundary.tsx
│   ├── hooks/
│   │   └── use-notifications.ts   # Push notification setup
│   ├── lib/
│   │   ├── api-client.ts          # HTTP client with bearer auth
│   │   ├── query-client.ts        # TanStack Query config
│   │   ├── notifications.ts       # Expo Notifications helpers
│   │   └── mock-api.ts            # Mock API for development
│   ├── stores/
│   │   ├── auth.ts                # Authentication state
│   │   ├── onboarding.ts          # Onboarding completion
│   │   └── notifications.ts       # Push notification state
│   └── types/
│       ├── user.ts                # User, AuthTokens, Credentials
│       ├── api.ts                 # ApiResponse, PaginatedResponse
│       └── notification.ts        # PushNotificationState
├── __tests__/                     # Test suite
│   ├── components/                # UI component tests
│   ├── stores/                    # Zustand store tests
│   ├── hooks/                     # Hook tests
│   ├── lib/                       # Library tests
│   └── integration/               # Integration tests
└── .github/workflows/
    └── eas-build.yml              # CI/CD pipeline
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | Backend API base URL | `https://api.example.com` |
| `EXPO_PUBLIC_MOCK_API` | Enable mock API for development | `true` |

Set `EXPO_PUBLIC_MOCK_API=true` to develop without a backend. The mock API simulates login, registration, password reset, and user profile endpoints with a 500ms delay.

## Authentication Flow

The app uses a token-based authentication flow:

1. **Login / Register** -- User credentials are sent to the API
2. **Token Storage** -- Access and refresh tokens are stored in `expo-secure-store`
3. **Auto-Attach** -- The API client automatically attaches the bearer token to requests
4. **Session Restore** -- On app launch, stored tokens are validated via `GET /auth/me`
5. **Logout** -- Tokens are cleared from secure storage and state is reset

For a complete guide on integrating with a Laravel backend, see [docs/laravel-auth-guide.md](docs/laravel-auth-guide.md).

### Route Protection

The root layout (`app/_layout.tsx`) handles navigation guards:

- **Not onboarded** -- Redirects to `/onboarding`
- **Not authenticated** -- Redirects to `/(auth)/login`
- **Authenticated** -- Redirects to `/(tabs)`

## API Contract

The app expects a consistent JSON envelope from the backend:

```typescript
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  errors?: Record<string, string[]>; // field-level validation errors
}
```

### Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/login` | Authenticate user, returns user + tokens |
| `POST` | `/auth/register` | Create account, returns user + tokens |
| `POST` | `/auth/forgot-password` | Send password reset email |
| `GET` | `/auth/me` | Get current authenticated user |
| `POST` | `/push-tokens` | Register Expo push notification token |

## UI Components

All components are in `src/components/ui/` and styled with NativeWind:

| Component | Props |
|---|---|
| `Button` | `title`, `variant` (primary/secondary/ghost), `size` (sm/md/lg), `loading`, `disabled` |
| `Input` | `label`, `error`, extends `TextInputProps` |
| `Card` | `children`, `className` |
| `Avatar` | `uri`, `name`, `size` (sm/md/lg) |
| `Badge` | `label`, `variant` (default/success/warning/error) |
| `Separator` | `className` |
| `LoadingScreen` | `message` |

## EAS Build

The project includes three build profiles in `eas.json`:

| Profile | Purpose | Distribution |
|---|---|---|
| `development` | Local development with dev client | Simulator / internal |
| `preview` | Testing builds for stakeholders | Internal |
| `production` | App Store / Play Store release | Store |

```bash
# Development build (iOS simulator)
eas build --profile development --platform ios

# Preview build
eas build --profile preview --platform all

# Production build
eas build --profile production --platform all
```

## CI/CD Pipeline

GitHub Actions runs on push to `main` and version tags:

1. **Test** -- Runs `pnpm test:coverage`
2. **Build** -- Triggers EAS production build for all platforms
3. **Submit** -- On version tags (`v*`), submits to App Store and Play Store

Required secret: `EXPO_TOKEN` (from your Expo account).

## Customization

1. Update `app.json` with your app name, bundle identifiers, and EAS project ID
2. Replace assets in `assets/` (icon, splash screen, adaptive icon)
3. Update `eas.json` with your Apple Team ID, App Store Connect ID, and Google service account
4. Set `EXPO_PUBLIC_API_URL` to your backend URL and `EXPO_PUBLIC_MOCK_API=false`

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.