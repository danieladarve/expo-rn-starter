import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';

import { registerForPushNotifications } from '@/lib/notifications';
import { apiClient } from '@/lib/api-client';
import { useNotificationStore } from '@/stores/notifications';

export function useNotifications() {
  const router = useRouter();
  const { setExpoPushToken, setPermissionGranted } = useNotificationStore();
  const notificationListener =
    useRef<Notifications.EventSubscription | null>(null);
  const responseListener =
    useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    registerForPushNotifications().then((token) => {
      if (token) {
        setExpoPushToken(token);
        setPermissionGranted(true);
        apiClient('/push-tokens', {
          method: 'POST',
          body: JSON.stringify({ token }),
        }).catch(() => {});
      }
    });

    notificationListener.current =
      Notifications.addNotificationReceivedListener(() => {});

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const url = response.notification.request.content.data?.url as
          | string
          | undefined;
        if (url) {
          router.push(url);
        }
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);
}