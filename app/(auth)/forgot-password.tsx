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
import { Button, Input } from '@/components/ui';
import type { ApiResponse } from '@/types';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const forgotMutation = useMutation({
    mutationFn: (data: { email: string }) =>
      apiClient<ApiResponse<null>>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => setSent(true),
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

  function handleSubmit() {
    setFieldErrors({});

    if (!email.trim()) {
      setFieldErrors({ email: 'Email is required' });
      return;
    }

    forgotMutation.mutate({ email: email.trim() });
  }

  const serverError =
    forgotMutation.isError && !(forgotMutation.error instanceof ApiError)
      ? 'Something went wrong. Please try again.'
      : forgotMutation.isError &&
          forgotMutation.error instanceof ApiError &&
          !forgotMutation.error.errors
        ? forgotMutation.error.message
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
              Reset Password
            </Text>
            <Text className="text-base text-gray-500">
              Enter your email and we'll send you a reset link
            </Text>
          </View>

          {sent ? (
            <View className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
              <Text className="text-green-700 text-sm font-medium">
                Check your email for a password reset link.
              </Text>
            </View>
          ) : (
            <>
              {serverError ? (
                <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                  <Text className="text-red-600 text-sm">{serverError}</Text>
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

              <Button
                title="Send Reset Link"
                onPress={handleSubmit}
                loading={forgotMutation.isPending}
                disabled={forgotMutation.isPending}
              />
            </>
          )}

          <View className="flex-row justify-center mt-6">
            <Link href="/(auth)/login">
              <Text className="text-blue-500 text-sm font-medium">
                Back to Sign In
              </Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}