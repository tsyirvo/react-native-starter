import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import type { A11yProps } from '../types';
import { announce } from '../utils/announce';
import { busyLabel, busyRole, busyState } from '../utils/busyState';

interface A11yButtonParams {
  hint?: string;
  isDisabled: boolean;
  isLoading: boolean;
  label: string;
}

export const useA11yButtonProps = ({
  hint,
  isDisabled,
  isLoading,
  label,
}: A11yButtonParams): A11yProps<
  'accessibilityHint' | 'accessibilityRole' | 'accessibilityState'
> => {
  const { t, i18n } = useTranslation();

  const wasLoadingRef = useRef(isLoading);

  useEffect(() => {
    if (wasLoadingRef.current && !isLoading) {
      announce(t('a11y.loadingComplete'));
    }

    wasLoadingRef.current = isLoading;
  }, [isLoading, t]);

  return {
    accessibilityHint: hint,
    accessibilityLabel: busyLabel({ busyText: t('a11y.busy'), isBusy: isLoading, label }),
    accessibilityLanguage: i18n.language,
    accessibilityRole: busyRole(isLoading, 'button'),
    accessibilityState: busyState(isLoading, {
      disabled: isDisabled || isLoading,
    }),
    accessible: true,
  };
};
