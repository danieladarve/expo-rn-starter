import { Alert, ScrollView, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/stores/auth';
import { Avatar, Button, Card, Separator } from '@/components/ui';

export default function ProfileScreen() {
  const { user, clearAuth } = useAuthStore();

  function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => clearAuth() },
    ]);
  }

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-gray-50">
      <ScrollView contentContainerClassName="p-6">
        <Card className="mb-6">
          <View className="items-center py-4">
            <Avatar uri={user?.avatarUrl} name={user?.name ?? ''} size="lg" />
            <Text className="mt-4 text-xl font-bold text-gray-900">{user?.name}</Text>
            <Text className="mt-1 text-gray-500">{user?.email}</Text>
          </View>
        </Card>

        <Card className="mb-6">
          <Text className="mb-3 text-sm font-medium text-gray-500">ACCOUNT</Text>

          <View className="flex-row justify-between py-2">
            <Text className="text-gray-700">Name</Text>
            <Text className="font-medium text-gray-900">{user?.name}</Text>
          </View>

          <Separator className="my-2" />

          <View className="flex-row justify-between py-2">
            <Text className="text-gray-700">Email</Text>
            <Text className="font-medium text-gray-900">{user?.email}</Text>
          </View>

          <Separator className="my-2" />

          <View className="flex-row justify-between py-2">
            <Text className="text-gray-700">Member since</Text>
            <Text className="font-medium text-gray-900">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
            </Text>
          </View>
        </Card>

        <Button title="Edit Profile" variant="secondary" onPress={() => {}} className="mb-3" />

        <Button title="Sign Out" variant="ghost" onPress={handleSignOut} />

        <View className="mt-8 flex-row justify-center gap-4">
          <Link href="/privacy-policy">
            <Text className="text-xs text-gray-400">Privacy Policy</Text>
          </Link>
          <Link href="/terms-of-service">
            <Text className="text-xs text-gray-400">Terms of Service</Text>
          </Link>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
