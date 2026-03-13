import { ActivityIndicator, Pressable, Text } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

const variantStyles = {
  primary: 'bg-blue-500 active:bg-blue-600',
  secondary: 'bg-gray-200 dark:bg-gray-700 active:bg-gray-300',
  ghost: 'bg-transparent active:bg-gray-100 dark:active:bg-gray-800',
} as const;

const sizeStyles = {
  sm: 'px-3 py-2',
  md: 'px-5 py-3',
  lg: 'px-7 py-4',
} as const;

const textStyles = {
  primary: 'text-white font-semibold',
  secondary: 'text-gray-900 dark:text-gray-100 font-semibold',
  ghost: 'text-blue-500 font-semibold',
} as const;

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`rounded-xl items-center justify-center flex-row ${variantStyles[variant]} ${sizeStyles[size]} ${disabled ? 'opacity-50' : ''} ${className}`}
      testID="button"
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? '#fff' : '#3b82f6'}
          testID="button-loading"
        />
      ) : (
        <Text className={textStyles[variant]}>{title}</Text>
      )}
    </Pressable>
  );
}