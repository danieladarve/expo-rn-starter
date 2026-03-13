import { View } from 'react-native';

interface SeparatorProps {
  className?: string;
}

export function Separator({ className = '' }: SeparatorProps) {
  return <View className={`h-px bg-gray-200 ${className}`} testID="separator" />;
}