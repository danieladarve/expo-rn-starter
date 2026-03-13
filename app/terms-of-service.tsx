import { ScrollView, Text } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TermsOfServiceScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Terms of Service' }} />
      <SafeAreaView edges={['bottom']} className="flex-1 bg-white">
        <ScrollView contentContainerClassName="p-6">
          <Text className="text-2xl font-bold text-gray-900 mb-4">
            Terms of Service
          </Text>
          <Text className="text-sm text-gray-500 mb-6">
            Last updated: April 1, 2026
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            1. Acceptance of Terms
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            By accessing or using this application, you agree to be bound by
            these Terms of Service. If you do not agree, do not use the app.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            2. Account Registration
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            You must provide accurate and complete information when creating an
            account. You are responsible for maintaining the security of your
            account credentials.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            3. Acceptable Use
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            You agree not to misuse our services, attempt unauthorized access,
            or interfere with the operation of the app. We reserve the right to
            suspend accounts that violate these terms.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            4. Intellectual Property
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            All content, features, and functionality of this app are owned by
            us and protected by copyright, trademark, and other intellectual
            property laws.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            5. Limitation of Liability
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            This app is provided "as is" without warranties of any kind. We
            shall not be liable for any indirect, incidental, or consequential
            damages arising from your use of the app.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            6. Changes to Terms
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            We may update these terms from time to time. Continued use of the
            app after changes constitutes acceptance of the updated terms.
          </Text>

          <Text className="text-base font-semibold text-gray-900 mb-2">
            7. Contact Us
          </Text>
          <Text className="text-base text-gray-600 leading-6 mb-4">
            For questions about these Terms, contact us at
            legal@yourcompany.com.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}