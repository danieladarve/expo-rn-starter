import { Text, View } from 'react-native';
import { Image } from 'expo-image';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: { container: 'w-8 h-8', text: 'text-xs', pixels: 32 },
  md: { container: 'w-12 h-12', text: 'text-lg', pixels: 48 },
  lg: { container: 'w-20 h-20', text: 'text-2xl', pixels: 80 },
} as const;

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function Avatar({
  uri,
  name = '',
  size = 'md',
  className = '',
}: AvatarProps) {
  const dimensions = sizeMap[size];

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: dimensions.pixels, height: dimensions.pixels }}
        className={`rounded-full ${className}`}
        contentFit="cover"
        testID="avatar-image"
      />
    );
  }

  return (
    <View
      className={`${dimensions.container} rounded-full bg-blue-500 items-center justify-center ${className}`}
      testID="avatar-fallback"
    >
      <Text className={`${dimensions.text} font-semibold text-white`}>
        {getInitials(name)}
      </Text>
    </View>
  );
}