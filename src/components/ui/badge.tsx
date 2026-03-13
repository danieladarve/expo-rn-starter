import { Text, View } from 'react-native';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
  className?: string;
}

const variantStyles = {
  default: 'bg-gray-100',
  success: 'bg-green-100',
  warning: 'bg-yellow-100',
  error: 'bg-red-100',
} as const;

const textStyles = {
  default: 'text-gray-700',
  success: 'text-green-700',
  warning: 'text-yellow-700',
  error: 'text-red-700',
} as const;

export function Badge({
  label,
  variant = 'default',
  className = '',
}: BadgeProps) {
  return (
    <View
      className={`px-2 py-0.5 rounded-full self-start ${variantStyles[variant]} ${className}`}
      testID="badge"
    >
      <Text className={`text-xs font-medium ${textStyles[variant]}`}>
        {label}
      </Text>
    </View>
  );
}