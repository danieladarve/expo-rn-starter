import { ActivityIndicator, Text, View } from 'react-native';

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message }: LoadingScreenProps) {
  return (
    <View
      className="flex-1 items-center justify-center bg-white"
      testID="loading-screen"
    >
      <ActivityIndicator size="large" color="#3b82f6" />
      {message ? (
        <Text className="text-gray-500 mt-4 text-base">{message}</Text>
      ) : null}
    </View>
  );
}