import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiClient, ApiError } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth';
import { Button, Input } from '@/components/ui';
import type { ApiResponse, AuthTokens, User } from '@/types';

interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const setAuth = useAuthStore((s) => s.setAuth);

  const loginMutation = useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      apiClient<ApiResponse<LoginResponse>>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),
    onSuccess: async (response) => {
      if (response.data) {
        await setAuth(response.data.user, response.data.tokens);
      }
    },
    onError: (error: unknown) => {
      if (error instanceof ApiError && error.errors) {
        const mapped: Record<string, string> = {};
        for (const [key, messages] of Object.entries(error.errors)) {
          mapped[key] = messages[0];
        }
        setFieldErrors(mapped);
      }
    },
  });

  function handleLogin() {
    setFieldErrors({});

    const errors: Record<string, string> = {};
    if (!email.trim()) errors.email = 'Email is required';
    if (!password) errors.password = 'Password is required';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    loginMutation.mutate({ email: email.trim(), password });
  }

  const serverError =
    loginMutation.isError && !(loginMutation.error instanceof ApiError)
      ? 'Something went wrong. Please try again.'
      : loginMutation.isError &&
          loginMutation.error instanceof ApiError &&
          !loginMutation.error.errors
        ? loginMutation.error.message
        : null;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1">
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6"
          keyboardShouldPersistTaps="handled">
          <View className="mb-8">
            <Text className="mb-2 text-3xl font-bold text-gray-900">Welcome back</Text>
            <Text className="text-base text-gray-500">Sign in to your account</Text>
          </View>

          {serverError ? (
            <View className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3">
              <Text className="text-sm text-red-600">{serverError}</Text>
            </View>
          ) : null}

          <Input
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            error={fieldErrors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <Input
            label="Password"
            placeholder="Your password"
            value={password}
            onChangeText={setPassword}
            error={fieldErrors.password}
            secureTextEntry
            autoComplete="password"
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loginMutation.isPending}
            disabled={loginMutation.isPending}
          />

          <View className="mt-6 flex-row justify-between">
            <Link href="/(auth)/forgot-password">
              <Text className="text-sm font-medium text-blue-500">Forgot Password?</Text>
            </Link>
            <Link href="/(auth)/register">
              <Text className="text-sm font-medium text-blue-500">Create Account</Text>
            </Link>
          </View>

          <View className="mt-8 flex-row justify-center gap-4">
            <Link href="/privacy-policy">
              <Text className="text-xs text-gray-400">Privacy Policy</Text>
            </Link>
            <Link href="/terms-of-service">
              <Text className="text-xs text-gray-400">Terms of Service</Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
