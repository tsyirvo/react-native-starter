import { useEffect, useMemo, useRef } from 'react';

import type { DebouncedFunction, DebounceOptions } from '@/shared/utils';
import { debounce } from '@/shared/utils';

export const useDebouncedFunction = <Args extends unknown[]>(
  fn: (...args: Args) => unknown,
  { wait = 500, leading = true, trailing = false }: Partial<DebounceOptions> = {},
): DebouncedFunction<Args> => {
  const fnRef = useRef(fn);

  useEffect(() => {
    fnRef.current = fn;
  }, [fn]);

  const debounced = useMemo(() => {
    const debouncedRun = debounce((run: () => unknown) => run(), { leading, trailing, wait });
    const debouncedFn = (...args: Args) => debouncedRun(() => fnRef.current(...args));

    debouncedFn.cancel = debouncedRun.cancel;

    return debouncedFn;
  }, [leading, trailing, wait]);

  useEffect(() => debounced.cancel, [debounced]);

  return debounced;
};
