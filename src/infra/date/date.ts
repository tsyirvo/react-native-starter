import dayjs from 'dayjs';
import dayjsLocalizedFormat from 'dayjs/plugin/localizedFormat';
import relativeTime from 'dayjs/plugin/relativeTime';
import dayjsUtc from 'dayjs/plugin/utc';

import type { DateFormat } from './date.types';

import 'dayjs/locale/fr';
import 'dayjs/locale/en';

/* ***** *****  Pluging config  ***** ***** */

dayjs.extend(dayjsLocalizedFormat);
dayjs.extend(dayjsUtc);
dayjs.extend(relativeTime);

/* ***** *****  Initialization  ***** ***** */

export const initDateLocale = (locale: string) => dayjs.locale(locale);

/* ***** *****  Formatting  ***** ***** */

export const formatDate = ({
  date,
  format,
  locale,
}: {
  date: dayjs.ConfigType;
  format: DateFormat;
  locale: string;
}) => dayjs.utc(date).locale(locale).format(format);

export const formatDateRelative = ({
  date,
  locale,
  withoutSuffix,
}: {
  date: dayjs.ConfigType;
  locale: string;
  withoutSuffix?: boolean;
}) => dayjs.utc(date).locale(locale).fromNow(withoutSuffix);

/* ***** *****  Getters  ***** ***** */

export const getDateInfo = ({
  date,
  informationToGet,
}: {
  date: dayjs.ConfigType;
  informationToGet: dayjs.UnitType;
}) => dayjs.utc(date).get(informationToGet);
