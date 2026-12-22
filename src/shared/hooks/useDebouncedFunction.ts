import { useCallback, useEffect, useMemo, useRef } from 'react';

import type { DebounceOptions } from '@/shared/utils';
import { debounce } from '@/shared/utils';

export const useDebouncedFunction = <Args extends unknown[]>(
  fn: (...args: Args) => unknown,
  { wait = 500, leading = true, trailing = false }: Partial<DebounceOptions> = {},
) => {
  const fnRef = useRef(fn);

  useEffect(() => {
    fnRef.current = fn;
  }, [fn]);

  const debouncedRun = useMemo(
    () => debounce((run: () => unknown) => run(), { leading, trailing, wait }),
    [leading, trailing, wait],
  );

  useEffect(() => debouncedRun.cancel, [debouncedRun]);

  return useCallback((...args: Args) => debouncedRun(() => fnRef.current(...args)), [debouncedRun]);
};
