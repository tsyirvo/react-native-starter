import type dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import { formatDate, formatDateRelative } from '../date';
import type { DateFormat } from '../date.types';

export const useFormatDate = ({
  date,
  format,
}: {
  date: dayjs.ConfigType;
  format: DateFormat;
}): string => {
  const { i18n } = useTranslation();

  return formatDate({ date, format, locale: i18n.language });
};

export const useFormatDateRelative = ({
  date,
  withoutSuffix,
}: {
  date: dayjs.ConfigType;
  withoutSuffix?: boolean;
}): string => {
  const { i18n } = useTranslation();

  return formatDateRelative({ date, locale: i18n.language, withoutSuffix });
};
