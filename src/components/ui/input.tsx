import { Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';

interface InputProps extends Omit<TextInputProps, 'className'> {
  label?: string;
  error?: string;
  className?: string;
}

export function Input({
  label,
  error,
  className = '',
  ...props
}: InputProps) {
  return (
    <View className={`mb-4 ${className}`}>
      {label ? (
        <Text className="text-sm font-medium text-gray-700 mb-1">{label}</Text>
      ) : null}
      <TextInput
        className={`border rounded-xl px-4 py-3 text-base text-gray-900 ${
          error
            ? 'border-red-500 bg-red-50'
            : 'border-gray-300 bg-white focus:border-blue-500'
        }`}
        placeholderTextColor="#9ca3af"
        testID="input"
        {...props}
      />
      {error ? (
        <Text className="text-sm text-red-500 mt-1" testID="input-error">
          {error}
        </Text>
      ) : null}
    </View>
  );
}