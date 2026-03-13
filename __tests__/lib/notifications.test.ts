import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

import { registerForPushNotifications } from '@/lib/notifications';

describe('registerForPushNotifications', () => {
  it('returns null when not on device', async () => {
    Object.defineProperty(Device, 'isDevice', { value: false });

    const result = await registerForPushNotifications();
    expect(result).toBeNull();

    // Restore
    Object.defineProperty(Device, 'isDevice', { value: true });
  });

  it('returns null when permission denied', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'denied',
    });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'denied',
    });

    const result = await registerForPushNotifications();
    expect(result).toBeNull();
  });

  it('returns token when permission granted', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'granted',
    });

    const result = await registerForPushNotifications();
    expect(result).toBe('ExponentPushToken[mock-token]');
  });

  it('requests permission when not already granted', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'undetermined',
    });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'granted',
    });

    const result = await registerForPushNotifications();
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();
    expect(result).toBe('ExponentPushToken[mock-token]');
  });
});