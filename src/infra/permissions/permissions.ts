import type { Permission, PermissionStatus } from 'react-native-permissions';
import {
  check,
  checkNotifications,
  openSettings,
  RESULTS,
  requestNotifications as requestNotificationsPermission,
  request as requestPermission,
} from 'react-native-permissions';

const decodeStatus = (status: PermissionStatus) => {
  switch (status) {
    case RESULTS.UNAVAILABLE:
      return { isAvailable: false, isGranted: false, isRequestable: false };
    case RESULTS.DENIED:
      return { isAvailable: true, isGranted: false, isRequestable: true };
    case RESULTS.BLOCKED:
      // Is never returned on Android. A call to request will return it
      return { isAvailable: true, isGranted: false, isRequestable: false };
    case RESULTS.GRANTED:
    case RESULTS.LIMITED:
      return { isAvailable: true, isGranted: true, isRequestable: false };
    default:
      return { isAvailable: false, isGranted: false, isRequestable: false };
  }
};

const openSystemSettings = async (type?: 'application' | 'alarms' | 'notifications') => {
  await openSettings(type);
};

const checkStatus = async (permission: Permission) => {
  const status = await check(permission);

  return decodeStatus(status);
};

const request = async (permission: Permission) => {
  const requestStatus = await requestPermission(permission);

  return decodeStatus(requestStatus);
};

const checkNotificationsStatus = async () => {
  const { status } = await checkNotifications();

  return decodeStatus(status);
};

const requestNotifications = async () => {
  const { status } = await requestNotificationsPermission(['alert', 'badge', 'sound']);

  return decodeStatus(status);
};

export const Permissions = {
  checkNotificationsStatus,
  checkStatus,
  openSystemSettings,
  request,
  requestNotifications,
};
