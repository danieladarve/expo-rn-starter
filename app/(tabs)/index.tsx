import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/stores/auth';
import { Card } from '@/components/ui';

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-gray-50">
      <ScrollView contentContainerClassName="p-6">
        <Text className="text-2xl font-bold text-gray-900 mb-1">
          Hello, {user?.name ?? 'there'}
        </Text>
        <Text className="text-base text-gray-500 mb-6">
          Welcome to your app
        </Text>

        <Card className="mb-4">
          <Text className="text-lg font-semibold text-gray-900 mb-2">
            Getting Started
          </Text>
          <Text className="text-gray-600 leading-6">
            This is your home screen. Customize it by editing{' '}
            <Text className="font-mono text-sm text-blue-600">
              app/(tabs)/index.tsx
            </Text>
          </Text>
        </Card>

        <Card>
          <Text className="text-lg font-semibold text-gray-900 mb-2">
            Features
          </Text>
          <View className="gap-2">
            <Text className="text-gray-600">
              • Expo Router file-based navigation
            </Text>
            <Text className="text-gray-600">
              • NativeWind (Tailwind CSS) styling
            </Text>
            <Text className="text-gray-600">
              • Zustand state management
            </Text>
            <Text className="text-gray-600">
              • TanStack Query for data fetching
            </Text>
            <Text className="text-gray-600">
              • Secure token storage
            </Text>
            <Text className="text-gray-600">
              • Push notifications
            </Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}