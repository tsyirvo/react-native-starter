import { useUnistyles } from 'react-native-unistyles';

import type { IconName } from '@/shared/icons';
import { Icon } from '@/shared/icons';

import type { ButtonVariant } from '../constants/buttonVariants';
import { getIconSize, getTextColor } from '../utils/buttonStyling.utils';

interface InnerIconProps {
  iconName: IconName;
  isLoading?: boolean;
  parentVariant: ButtonVariant;
  testID?: string;
}

export const InnerIcon = ({
  parentVariant,
  iconName,
  isLoading = false,
  testID = 'InnerIcon',
}: InnerIconProps) => {
  const { theme } = useUnistyles();

  if (isLoading) {
    return null;
  }

  const iconSize = getIconSize(parentVariant);

  return (
    <Icon
      color={theme.colors[getTextColor(parentVariant)]}
      name={iconName}
      size={iconSize}
      testID={testID}
    />
  );
};
