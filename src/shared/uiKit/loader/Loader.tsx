import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { useA11yLoadingProps } from '@/shared/a11y';
import type { ThemeColors } from '@/shared/theme';

interface LoaderProps {
  color?: ThemeColors;
  delay?: number;
  size?: 'large' | 'small';
  testID?: string;
}

const SMALL_SIZE = 20;
const LARGE_SIZE = 36;
const DEFAULT_DELAY = 500;

export const Loader = ({
  delay = DEFAULT_DELAY,
  size = 'large',
  color = 'content_primary',
  testID = 'Loader',
}: LoaderProps) => {
  const [isShowingLoading, setIsShowingLoading] = useState(false);

  const { theme } = useUnistyles();

  const a11yProps = useA11yLoadingProps();

  const minHeight = size === 'large' ? LARGE_SIZE : SMALL_SIZE;

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsShowingLoading(true);
    }, delay);

    return () => {
      clearTimeout(timeout);
    };
  }, [delay]);

  if (isShowingLoading) {
    return (
      <ActivityIndicator
        {...a11yProps}
        color={theme.colors[color]}
        size={size}
        testID={`${testID}ActivityIndicator`}
      />
    );
  }

  return <View style={{ height: minHeight }} testID={testID} />;
};
