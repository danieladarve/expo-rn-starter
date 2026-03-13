import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, Badge } from '@/components/ui';

const SAMPLE_ITEMS = [
  { id: '1', title: 'React Native', tag: 'Framework', variant: 'default' as const },
  { id: '2', title: 'Expo SDK 54', tag: 'Platform', variant: 'success' as const },
  { id: '3', title: 'NativeWind', tag: 'Styling', variant: 'warning' as const },
  { id: '4', title: 'TypeScript', tag: 'Language', variant: 'error' as const },
] as const;

export default function ExploreScreen() {
  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-gray-50">
      <ScrollView contentContainerClassName="p-6">
        <Text className="text-2xl font-bold text-gray-900 mb-1">Explore</Text>
        <Text className="text-base text-gray-500 mb-6">
          Discover what's included in this starter
        </Text>

        <View className="gap-4">
          {SAMPLE_ITEMS.map((item) => (
            <Card key={item.id}>
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-semibold text-gray-900">
                  {item.title}
                </Text>
                <Badge label={item.tag} variant={item.variant} />
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}