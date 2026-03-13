import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View className="flex-1 items-center justify-center bg-white p-6">
        <Text className="mb-2 text-2xl font-bold text-gray-900">Page Not Found</Text>
        <Text className="mb-6 text-center text-gray-500">
          The screen you're looking for doesn't exist.
        </Text>
        <Link href="/" className="text-base font-semibold text-blue-500">
          Go to Home
        </Link>
      </View>
    </>
  );
}
