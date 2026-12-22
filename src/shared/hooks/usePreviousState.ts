import { useState } from 'react';

export const usePreviousState = <T>(value: T) => {
  const [history, setHistory] = useState({ current: value, previous: value });

  if (Object.is(value, history.current)) {
    return history.previous;
  }

  setHistory({ current: value, previous: history.current });

  return history.current;
};
