import type { ToastShowParams } from 'react-native-toast-message';
import Toast from 'react-native-toast-message';

interface ToasterType extends ToastShowParams {
  type?: 'success' | 'error' | 'info';
}

export const Toaster = {
  hide: () => {
    Toast.hide();
  },

  show: (showParams: ToasterType) => {
    Toast.show({
      topOffset: 50,
      type: 'error',
      visibilityTime: 5000,
      ...showParams,
    });
  },
};
