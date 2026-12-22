import { useState } from 'react';

import { isDeepEqual } from '@/shared/utils';

export const usePreviousState = <T>(value: T) => {
  const [history, setHistory] = useState({ current: value, previous: value });

  if (isDeepEqual(value, history.current)) {
    return history.previous;
  }

  setHistory({ current: value, previous: history.current });

  return history.current;
};
