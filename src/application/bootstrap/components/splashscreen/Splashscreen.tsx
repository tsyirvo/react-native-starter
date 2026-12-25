import type { ReactNode } from 'react';

import { Box } from '@/shared/uiKit/primitives';

import { useBootstrapApp } from '../../hooks/useBootstrapApp';

interface SplashscreenProps {
  children: ReactNode;
}

export const Splashscreen = ({ children }: SplashscreenProps) => {
  const { isInfraReady, onLayoutRootView } = useBootstrapApp();

  return <Box onLayout={onLayoutRootView}>{isInfraReady ? children : null}</Box>;
};
