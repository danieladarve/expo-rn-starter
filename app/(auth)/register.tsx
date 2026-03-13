import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiClient, ApiError } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth';
import { Button, Input } from '@/components/ui';
import type { ApiResponse, AuthTokens, User } from '@/types';

interface RegisterResponse {
  user: User;
  tokens: AuthTokens;
}

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const setAuth = useAuthStore((s) => s.setAuth);

  const registerMutation = useMutation({
    mutationFn: (credentials: {
      name: string;
      email: string;
      password: string;
      password_confirmation: string;
    }) =>
      apiClient<ApiResponse<RegisterResponse>>('/auth/register', {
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

  function handleRegister() {
    setFieldErrors({});

    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = 'Name is required';
    if (!email.trim()) errors.email = 'Email is required';
    if (!password) errors.password = 'Password is required';
    if (password.length < 8)
      errors.password = 'Password must be at least 8 characters';
    if (password !== passwordConfirmation)
      errors.passwordConfirmation = 'Passwords do not match';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    registerMutation.mutate({
      name: name.trim(),
      email: email.trim(),
      password,
      password_confirmation: passwordConfirmation,
    });
  }

  const serverError =
    registerMutation.isError && !(registerMutation.error instanceof ApiError)
      ? 'Something went wrong. Please try again.'
      : registerMutation.isError &&
          registerMutation.error instanceof ApiError &&
          !registerMutation.error.errors
        ? registerMutation.error.message
        : null;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6"
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-8">
            <Text className="text-3xl font-bold text-gray-900 mb-2">
              Create Account
            </Text>
            <Text className="text-base text-gray-500">
              Sign up to get started
            </Text>
          </View>

          {serverError ? (
            <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
              <Text className="text-red-600 text-sm">{serverError}</Text>
            </View>
          ) : null}

          <Input
            label="Name"
            placeholder="Your name"
            value={name}
            onChangeText={setName}
            error={fieldErrors.name}
            autoCapitalize="words"
            autoComplete="name"
          />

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
            placeholder="At least 8 characters"
            value={password}
            onChangeText={setPassword}
            error={fieldErrors.password}
            secureTextEntry
            autoComplete="new-password"
          />

          <Input
            label="Confirm Password"
            placeholder="Repeat your password"
            value={passwordConfirmation}
            onChangeText={setPasswordConfirmation}
            error={fieldErrors.passwordConfirmation}
            secureTextEntry
            autoComplete="new-password"
          />

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={registerMutation.isPending}
            disabled={registerMutation.isPending}
          />

          <View className="flex-row justify-center mt-6">
            <Text className="text-gray-500 text-sm">
              Already have an account?{' '}
            </Text>
            <Link href="/(auth)/login">
              <Text className="text-blue-500 text-sm font-medium">
                Sign In
              </Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}