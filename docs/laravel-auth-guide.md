# Laravel Authentication Guide

This guide covers how to set up a Laravel backend that works with the Expo RN Starter authentication flow. The mobile app expects a token-based API using bearer authentication with JSON responses.

## Table of Contents

- [Overview](#overview)
- [Requirements](#requirements)
- [Laravel Project Setup](#laravel-project-setup)
- [Database Schema](#database-schema)
- [API Routes](#api-routes)
- [Authentication Controller](#authentication-controller)
- [User Resource](#user-resource)
- [API Response Format](#api-response-format)
- [Middleware](#middleware)
- [Push Notification Tokens](#push-notification-tokens)
- [Password Reset](#password-reset)
- [CORS Configuration](#cors-configuration)
- [Testing the API](#testing-the-api)
- [Production Considerations](#production-considerations)

## Overview

The mobile app uses these authentication endpoints:

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/login` | No | Email + password login |
| `POST` | `/auth/register` | No | Create a new account |
| `POST` | `/auth/forgot-password` | No | Send password reset email |
| `GET` | `/auth/me` | Bearer | Get authenticated user |
| `POST` | `/push-tokens` | Bearer | Register Expo push token |

All responses use a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Login successful",
  "data": { ... },
  "errors": null
}
```

## Requirements

- PHP 8.2+
- Laravel 11+
- [Laravel Sanctum](https://laravel.com/docs/sanctum) (included by default in Laravel 11)
- MySQL / PostgreSQL / SQLite

## Laravel Project Setup

```bash
# Create a new Laravel project
composer create-project laravel/laravel expo-rn-api
cd expo-rn-api

# Sanctum is included by default in Laravel 11+
# If using an older version:
# composer require laravel/sanctum
# php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

# Run migrations
php artisan migrate
```

### Environment Configuration

```env
# .env
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000

# For Expo push notifications (optional)
EXPO_ACCESS_TOKEN=your-expo-access-token
```

## Database Schema

### Users Table (default Laravel migration)

The default Laravel `users` table works with minor additions:

```bash
php artisan make:migration add_avatar_url_to_users_table
```

```php
// database/migrations/xxxx_add_avatar_url_to_users_table.php

public function up(): void
{
    Schema::table('users', function (Blueprint $table) {
        $table->string('avatar_url')->nullable()->after('email');
    });
}
```

### Push Tokens Table

```bash
php artisan make:migration create_push_tokens_table
```

```php
// database/migrations/xxxx_create_push_tokens_table.php

public function up(): void
{
    Schema::create('push_tokens', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->cascadeOnDelete();
        $table->string('token')->unique();
        $table->string('platform')->nullable(); // ios, android
        $table->timestamps();
    });
}
```

```bash
php artisan migrate
```

### User Model

```php
// app/Models/User.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'avatar_url',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function pushTokens(): HasMany
    {
        return $this->hasMany(PushToken::class);
    }
}
```

### PushToken Model

```bash
php artisan make:model PushToken
```

```php
// app/Models/PushToken.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PushToken extends Model
{
    protected $fillable = [
        'user_id',
        'token',
        'platform',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
```

## API Routes

```php
// routes/api.php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PushTokenController;
use Illuminate\Support\Facades\Route;

// Public auth routes
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
});

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/push-tokens', [PushTokenController::class, 'store']);
    Route::delete('/push-tokens', [PushTokenController::class, 'destroy']);
});
```

## Authentication Controller

```bash
php artisan make:controller AuthController
```

```php
// app/Http/Controllers/AuthController.php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        $accessToken = $user->createToken('access')->plainTextToken;
        $refreshToken = $user->createToken('refresh', expiresAt: now()->addDays(30))->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Registration successful',
            'data' => [
                'user' => new UserResource($user),
                'tokens' => [
                    'accessToken' => $accessToken,
                    'refreshToken' => $refreshToken,
                ],
            ],
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid credentials',
                'data' => null,
            ], 401);
        }

        // Revoke existing tokens for this device
        $user->tokens()->delete();

        $accessToken = $user->createToken('access')->plainTextToken;
        $refreshToken = $user->createToken('refresh', expiresAt: now()->addDays(30))->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'data' => [
                'user' => new UserResource($user),
                'tokens' => [
                    'accessToken' => $accessToken,
                    'refreshToken' => $refreshToken,
                ],
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'User retrieved',
            'data' => new UserResource($request->user()),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out',
            'data' => null,
        ]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'email'],
        ]);

        $status = Password::sendResetLink(
            $request->only('email')
        );

        // Always return success to prevent email enumeration
        return response()->json([
            'success' => true,
            'message' => 'If an account exists with that email, a reset link has been sent.',
            'data' => null,
        ]);
    }
}
```

## User Resource

```bash
php artisan make:resource UserResource
```

```php
// app/Http/Resources/UserResource.php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'email' => $this->email,
            'name' => $this->name,
            'avatarUrl' => $this->avatar_url,
            'createdAt' => $this->created_at->toIso8601String(),
        ];
    }
}
```

The resource maps Laravel's snake_case columns to the camelCase format expected by the mobile app:

| Laravel Column | JSON Key | TypeScript Type |
|---|---|---|
| `id` | `id` | `string` |
| `email` | `email` | `string` |
| `name` | `name` | `string` |
| `avatar_url` | `avatarUrl` | `string \| null` |
| `created_at` | `createdAt` | `string` (ISO 8601) |

## API Response Format

The mobile app expects this JSON structure for all responses:

### Success Response

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "1",
      "email": "user@example.com",
      "name": "John Doe",
      "avatarUrl": null,
      "createdAt": "2026-01-15T00:00:00+00:00"
    },
    "tokens": {
      "accessToken": "1|abc123...",
      "refreshToken": "2|def456..."
    }
  }
}
```

### Validation Error (422)

Laravel's default validation error format works with the mobile app's `ApiError` handler:

```json
{
  "message": "The email field is required.",
  "errors": {
    "email": ["The email field is required."],
    "password": ["The password field must be at least 8 characters."]
  }
}
```

To standardize all error responses, add an exception handler:

```php
// bootstrap/app.php

use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Validation\ValidationException;

->withExceptions(function (Exceptions $exceptions) {
    $exceptions->render(function (ValidationException $e) {
        return response()->json([
            'success' => false,
            'message' => $e->getMessage(),
            'data' => null,
            'errors' => $e->errors(),
        ], 422);
    });
})
```

## Middleware

### Sanctum Configuration

In Laravel 11+, Sanctum is configured in `config/sanctum.php`:

```php
// config/sanctum.php

return [
    'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', '')),

    'guard' => ['web'],

    'expiration' => 60 * 24, // 24 hours for access tokens

    'token_prefix' => env('SANCTUM_TOKEN_PREFIX', ''),
];
```

### Force JSON Responses

Since the mobile app always expects JSON, add middleware to force JSON responses for API routes:

```bash
php artisan make:middleware ForceJsonResponse
```

```php
// app/Http/Middleware/ForceJsonResponse.php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ForceJsonResponse
{
    public function handle(Request $request, Closure $next): Response
    {
        $request->headers->set('Accept', 'application/json');

        return $next($request);
    }
}
```

Register it for API routes in `bootstrap/app.php`:

```php
// bootstrap/app.php

->withMiddleware(function (Middleware $middleware) {
    $middleware->api(prepend: [
        \App\Http\Middleware\ForceJsonResponse::class,
    ]);
})
```

## Push Notification Tokens

```bash
php artisan make:controller PushTokenController
```

```php
// app/Http/Controllers/PushTokenController.php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PushTokenController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'platform' => ['nullable', 'string', 'in:ios,android'],
        ]);

        $request->user()->pushTokens()->updateOrCreate(
            ['token' => $validated['token']],
            ['platform' => $validated['platform'] ?? null],
        );

        return response()->json([
            'success' => true,
            'message' => 'Token registered',
            'data' => null,
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
        ]);

        $request->user()->pushTokens()
            ->where('token', $validated['token'])
            ->delete();

        return response()->json([
            'success' => true,
            'message' => 'Token removed',
            'data' => null,
        ]);
    }
}
```

### Sending Push Notifications

To send Expo push notifications from Laravel, use the Expo Push API:

```bash
composer require exponent/exponent-server-sdk-php
```

```php
// app/Services/PushNotificationService.php

namespace App\Services;

use App\Models\User;
use ExponentPhpSDK\Expo;

class PushNotificationService
{
    public function sendToUser(User $user, string $title, string $body, array $data = []): void
    {
        $tokens = $user->pushTokens()->pluck('token')->toArray();

        if (empty($tokens)) {
            return;
        }

        $expo = Expo::normalSetup();

        foreach ($tokens as $token) {
            $expo->notify([$token], [
                'title' => $title,
                'body' => $body,
                'data' => $data,
            ]);
        }
    }
}
```

## Password Reset

Laravel's built-in password reset uses email notifications. Configure the mail driver and customize the reset URL to use the app's deep link scheme:

```php
// app/Providers/AppServiceProvider.php

use Illuminate\Auth\Notifications\ResetPassword;

public function boot(): void
{
    ResetPassword::createUrlUsing(function (object $notifiable, string $token) {
        // Deep link into the mobile app
        return "expo-rn-starter://reset-password?token={$token}&email={$notifiable->getEmailForPasswordReset()}";
    });
}
```

This generates a deep link that opens the mobile app directly. You will need to add a `reset-password` route in the Expo Router app to handle this.

## CORS Configuration

For development, configure CORS to allow requests from your Expo development server:

```php
// config/cors.php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => [
        'http://localhost:8081',    // Expo Metro bundler
        'http://localhost:19006',   // Expo web
    ],
    'allowed_origins_patterns' => [
        '#^http://192\.168\.\d+\.\d+:\d+$#', // Local network (Expo Go)
    ],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];
```

> **Note:** CORS is only relevant for web builds. Native iOS/Android apps are not subject to CORS restrictions, but configuring it ensures the web build works during development.

## Testing the API

### Manual Testing with cURL

```bash
# Start the Laravel server
php artisan serve

# Register
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "password_confirmation": "password123"
  }'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'

# Get current user (replace TOKEN with the accessToken from login response)
curl http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer TOKEN" \
  -H "Accept: application/json"

# Register push token
curl -X POST http://localhost:8000/api/push-tokens \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"token": "ExponentPushToken[xxxxx]", "platform": "ios"}'
```

### Connecting the Mobile App

1. Start the Laravel server:
   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```

2. Update the mobile app `.env`:
   ```env
   EXPO_PUBLIC_API_URL=http://YOUR_LOCAL_IP:8000/api
   EXPO_PUBLIC_MOCK_API=false
   ```

3. Restart the Expo dev server:
   ```bash
   pnpm start-clear
   ```

> **Tip:** Use `ifconfig | grep "inet "` (macOS) or `ip addr` (Linux) to find your local IP address. The mobile app running on a simulator or physical device needs to reach the Laravel server over the network.

### Laravel Feature Tests

```php
// tests/Feature/AuthTest.php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'user' => ['id', 'email', 'name', 'avatarUrl', 'createdAt'],
                    'tokens' => ['accessToken', 'refreshToken'],
                ],
            ]);

        $this->assertDatabaseHas('users', ['email' => 'john@example.com']);
    }

    public function test_user_can_login(): void
    {
        $user = User::factory()->create([
            'password' => bcrypt('password123'),
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'password123',
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'data' => [
                    'user' => ['id', 'email', 'name'],
                    'tokens' => ['accessToken', 'refreshToken'],
                ],
            ]);
    }

    public function test_login_fails_with_wrong_password(): void
    {
        $user = User::factory()->create();

        $response = $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $response->assertStatus(401)
            ->assertJsonPath('success', false);
    }

    public function test_user_can_get_profile(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->getJson('/api/auth/me');

        $response->assertOk()
            ->assertJsonPath('data.email', $user->email);
    }

    public function test_unauthenticated_user_cannot_access_profile(): void
    {
        $response = $this->getJson('/api/auth/me');

        $response->assertStatus(401);
    }

    public function test_register_validates_required_fields(): void
    {
        $response = $this->postJson('/api/auth/register', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'password']);
    }

    public function test_register_validates_unique_email(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $response = $this->postJson('/api/auth/register', [
            'name' => 'John',
            'email' => 'taken@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }
}
```

## Production Considerations

### Token Expiration

Configure Sanctum token expiration in `config/sanctum.php`:

```php
'expiration' => 60 * 24, // Access tokens expire after 24 hours
```

The mobile app stores both an access token and a refresh token. To implement token refresh, add a refresh endpoint:

```php
// routes/api.php
Route::post('/auth/refresh', [AuthController::class, 'refresh']);

// In AuthController
public function refresh(Request $request): JsonResponse
{
    $request->validate(['refreshToken' => 'required|string']);

    // Find the token, verify it's a refresh token, issue new pair
    // Implementation depends on your refresh token strategy
}
```

### Rate Limiting

Apply rate limiting to auth endpoints to prevent brute-force attacks:

```php
// bootstrap/app.php

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;

->withMiddleware(function (Middleware $middleware) {
    //
})
->booted(function () {
    RateLimiter::for('auth', function (Request $request) {
        return Limit::perMinute(5)->by($request->ip());
    });
})
```

```php
// routes/api.php
Route::prefix('auth')->middleware('throttle:auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
});
```

### HTTPS

Always use HTTPS in production. Update the mobile app `.env`:

```env
EXPO_PUBLIC_API_URL=https://api.yourapp.com/api
EXPO_PUBLIC_MOCK_API=false
```

### Email Verification

To require email verification before allowing login, add the `MustVerifyEmail` interface to the User model and check verification status in the login method:

```php
// app/Models/User.php
use Illuminate\Contracts\Auth\MustVerifyEmail;

class User extends Authenticatable implements MustVerifyEmail
{
    // ...
}

// In AuthController::login(), after credential check:
if (! $user->hasVerifiedEmail()) {
    return response()->json([
        'success' => false,
        'message' => 'Please verify your email address.',
        'data' => null,
    ], 403);
}
```