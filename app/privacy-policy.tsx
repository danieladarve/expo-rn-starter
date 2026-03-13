import { ScrollView, Text } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PrivacyPolicyScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Privacy Policy' }} />
      <SafeAreaView edges={['bottom']} className="flex-1 bg-white">
        <ScrollView contentContainerClassName="p-6">
          <Text className="text-2xl font-bold text-gray-900 mb-4">
            Privacy Policy
          </Text>
          <Text className="text-sm text-gray-500 mb-6">
            Last updated: April 1, 2026
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            1. Information We Collect
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            We collect information you provide directly, such as your name,
            email address, and profile information when you create an account.
            We also collect usage data, device information, and push
            notification tokens to deliver our services.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            2. How We Use Your Information
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            We use your information to provide, maintain, and improve our
            services, send you notifications you have opted into, and
            communicate with you about your account.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            3. Data Sharing
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            We do not sell your personal data. We may share information with
            service providers who assist in operating our app, subject to
            confidentiality obligations.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            4. Data Security
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            We use industry-standard encryption and secure storage to protect
            your data. Authentication tokens are stored securely on your device.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            5. Your Rights
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            You may request access to, correction of, or deletion of your
            personal data at any time by contacting us or through your account
            settings.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            6. Contact Us
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            If you have questions about this Privacy Policy, please contact us
            at privacy@yourcompany.com.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}