import type { ReactNode } from 'react';

import { useAppAvailability } from '../../hooks/useAppAvailability';
import { AppUpdateNeeded } from '../appUpdateNeeded/AppUpdateNeeded';
import { MaintenanceMode } from '../maintenanceMode/MaintenanceMode';

interface AppAvailabilityGateProps {
  children: ReactNode;
}

export const AppAvailabilityGate = ({ children }: AppAvailabilityGateProps) => {
  const appAvailability = useAppAvailability();

  if (appAvailability === 'maintenance') {
    return <MaintenanceMode />;
  }

  if (appAvailability === 'updateRequired') {
    return <AppUpdateNeeded />;
  }

  return children;
};
