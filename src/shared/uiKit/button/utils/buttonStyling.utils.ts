import type { ThemeColors } from '@/shared/theme';
import { COMPACT_ICON_SIZE, DEFAULT_ICON_SIZE } from '@/shared/uiKit/constants';

import type { ButtonVariant } from '../constants/buttonVariants';

const LOADING_OPACITY = 0;
const REGULAR_OPACITY = 1;

export const getTextOpacity = (isLoading?: boolean) =>
  isLoading ? LOADING_OPACITY : REGULAR_OPACITY;

export const getTextColor = (variant: ButtonVariant): ThemeColors => {
  switch (variant) {
    case 'outline':
    case 'text':
      return 'content_primary';
    case 'text_compact':
      return 'core_primary';
    case 'outline_compact':
      return 'core_secondary';
    default:
      return 'clear';
  }
};

export const getTextVariant = (variant: ButtonVariant) => {
  switch (variant) {
    case 'primary_compact':
    case 'outline_compact':
    case 'text_compact':
      return 'regular';
    default:
      return 'medium';
  }
};

export const getLoaderColor = (variant: ButtonVariant): ThemeColors => {
  switch (variant) {
    case 'outline':
    case 'outline_compact':
    case 'text':
    case 'text_compact':
      return 'content_primary';
    default:
      return 'clear';
  }
};

export const getIconSize = (variant: ButtonVariant) => {
  switch (variant) {
    case 'primary_compact':
    case 'outline_compact':
    case 'text_compact':
      return COMPACT_ICON_SIZE;
    default:
      return DEFAULT_ICON_SIZE;
  }
};
