import { create } from 'zustand';

import type { PushNotificationState } from '@/types';

interface NotificationStore extends PushNotificationState {
  setExpoPushToken: (token: string) => void;
  setPermissionGranted: (granted: boolean) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  expoPushToken: null,
  permissionGranted: false,

  setExpoPushToken: (token) => set({ expoPushToken: token }),
  setPermissionGranted: (granted) => set({ permissionGranted: granted }),
}));