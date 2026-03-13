import { useState } from 'react';
import { Dimensions, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useOnboardingStore } from '@/stores/onboarding';
import { Button } from '@/components/ui';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    icon: 'rocket-outline' as const,
    title: 'Welcome',
    description:
      'Your new app is ready. Built with Expo, React Native, and TypeScript for a fast, reliable experience.',
  },
  {
    icon: 'shield-checkmark-outline' as const,
    title: 'Secure by Default',
    description:
      'Your data is protected with encrypted storage and secure authentication out of the box.',
  },
  {
    icon: 'notifications-outline' as const,
    title: 'Stay Updated',
    description:
      'Enable push notifications to get real-time updates and never miss what matters.',
  },
] as const;

export default function OnboardingScreen() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const completeOnboarding = useOnboardingStore((s) => s.completeOnboarding);
  const router = useRouter();

  const slide = SLIDES[currentSlide];
  const isLast = currentSlide === SLIDES.length - 1;

  async function handleNext() {
    if (isLast) {
      await completeOnboarding();
      router.replace('/');
    } else {
      setCurrentSlide((prev) => prev + 1);
    }
  }

  async function handleSkip() {
    await completeOnboarding();
    router.replace('/');
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center px-8">
        <View
          className="w-24 h-24 rounded-full bg-blue-50 items-center justify-center mb-8"
        >
          <Ionicons name={slide.icon} size={48} color="#3b82f6" />
        </View>

        <Text className="text-3xl font-bold text-gray-900 mb-3 text-center">
          {slide.title}
        </Text>
        <Text className="text-base text-gray-500 text-center leading-6 max-w-xs">
          {slide.description}
        </Text>
      </View>

      <View className="px-6 pb-4">
        <View className="flex-row justify-center gap-2 mb-8">
          {SLIDES.map((_, index) => (
            <View
              key={index}
              className={`h-2 rounded-full ${
                index === currentSlide
                  ? 'w-8 bg-blue-500'
                  : 'w-2 bg-gray-200'
              }`}
            />
          ))}
        </View>

        <Button
          title={isLast ? 'Get Started' : 'Next'}
          onPress={handleNext}
          className="mb-3"
        />

        {!isLast ? (
          <Button title="Skip" variant="ghost" onPress={handleSkip} />
        ) : null}
      </View>
    </SafeAreaView>
  );
}