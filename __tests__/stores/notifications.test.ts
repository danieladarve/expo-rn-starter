import { useNotificationStore } from '@/stores/notifications';

describe('useNotificationStore', () => {
  beforeEach(() => {
    useNotificationStore.setState({
      expoPushToken: null,
      permissionGranted: false,
    });
  });

  it('starts with null token and permission false', () => {
    const state = useNotificationStore.getState();
    expect(state.expoPushToken).toBeNull();
    expect(state.permissionGranted).toBe(false);
  });

  it('sets expo push token', () => {
    useNotificationStore.getState().setExpoPushToken('test-token');
    expect(useNotificationStore.getState().expoPushToken).toBe('test-token');
  });

  it('sets permission granted', () => {
    useNotificationStore.getState().setPermissionGranted(true);
    expect(useNotificationStore.getState().permissionGranted).toBe(true);
  });
});