import { client } from '../client';
import type { FlagValues } from './flags';

// Replaces every flag. A flag that is not in `values` has no answer, so the app uses its default.
export const setFlags = (values: Partial<FlagValues> = {}): void => {
  const entries = Object.entries(values);

  client.updateFlags(
    Object.fromEntries(entries.map(([key, value]) => [key, value !== false])),
    Object.fromEntries(entries.filter(([, value]) => typeof value === 'object')),
  );
};
