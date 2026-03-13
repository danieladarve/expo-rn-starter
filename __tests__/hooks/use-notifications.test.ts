import { renderHook } from '@testing-library/react-native';

import { useNotifications } from '@/hooks/use-notifications';
import * as notificationLib from '@/lib/notifications';

jest.mock('@/lib/notifications', () => ({
  registerForPushNotifications: jest.fn(() =>
    Promise.resolve('ExponentPushToken[test]'),
  ),
}));

jest.mock('@/lib/api-client', () => ({
  apiClient: jest.fn(() => Promise.resolve()),
}));

jest.mock('@/stores/notifications', () => ({
  useNotificationStore: jest.fn(() => ({
    setExpoPushToken: jest.fn(),
    setPermissionGranted: jest.fn(),
  })),
}));

describe('useNotifications', () => {
  it('calls registerForPushNotifications on mount', () => {
    renderHook(() => useNotifications());
    expect(notificationLib.registerForPushNotifications).toHaveBeenCalled();
  });

  it('handles null token gracefully', () => {
    (
      notificationLib.registerForPushNotifications as jest.Mock
    ).mockResolvedValueOnce(null);
    expect(() => renderHook(() => useNotifications())).not.toThrow();
  });
});