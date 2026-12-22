import { changeLanguage } from '@/infra/i18n';
import { act, renderHook } from '@/testing';

import { DateFormats } from '../../date.types';
import { useFormatDate, useFormatDateRelative } from '../useDates';

jest.unmock('i18next');
jest.unmock('react-i18next');
jest.mock('@/infra/analytics', () => ({ Analytics: { setUserProperty: jest.fn() } }));
jest.mock('@/infra/toaster', () => ({ Toaster: { show: jest.fn() } }));

const NOW = new Date('2026-01-11T15:30:00Z');

describe('useDates', () => {
  beforeEach(async () => {
    jest.useFakeTimers({ now: NOW });
    await changeLanguage('en');
  });

  afterEach(() => jest.useRealTimers());

  it('formats a date again when the language changes', async () => {
    const { result } = await renderHook(() =>
      useFormatDate({ date: NOW, format: DateFormats.LONG_DATE }),
    );
    expect(result.current).toBe('January 11, 2026');

    await act(() => changeLanguage('fr'));

    expect(result.current).toBe('11 janvier 2026');
  });

  it('formats a relative date again when the language changes', async () => {
    const { result } = await renderHook(() =>
      useFormatDateRelative({ date: '2026-01-10T15:30:00Z' }),
    );
    expect(result.current).toBe('a day ago');

    await act(() => changeLanguage('fr'));

    expect(result.current).toBe('il y a un jour');
  });
});
