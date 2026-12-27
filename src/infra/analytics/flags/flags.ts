import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { z } from 'zod';

import { analyticsSetup } from '../analytics.setup';
import { client } from '../client';
import type { Flag } from './flag';
import { flagRegistry } from './flags.registry';

const LOAD_TIMEOUT_MS = 2000;

type Registry = typeof flagRegistry;

export type FlagKey = keyof Registry;

export type FlagValues = {
  [Key in FlagKey]: Registry[Key] extends Flag<infer Value> ? Value : never;
};

const flags: { [Key in FlagKey]: Flag<FlagValues[Key]> } = flagRegistry;

const overrides = z
  .record(z.string(), z.unknown())
  .parse(JSON.parse(analyticsSetup.flagOverrides ?? '{}'));

const getOverride = (key: FlagKey) => {
  const override = overrides[key];

  if (override === undefined) {
    return;
  }

  return typeof override === 'boolean'
    ? { enabled: override }
    : { enabled: true, payload: override };
};

const reportedKeys = new Set<FlagKey>();

export const readFlag = <Key extends FlagKey>(key: Key): FlagValues[Key] => {
  const flag = flags[key];
  const answer =
    getOverride(key) ??
    client.getFeatureFlagResult(key, { sendFeatureFlagEvent: flag.kind === 'release' });
  const { error, value } = flag.read(answer);

  if (error && !reportedKeys.has(key)) {
    reportedKeys.add(key);
    analyticsSetup.reportUnreadableFlag({ error, flag: key });
  }

  return value;
};

export const useFlag = <Key extends FlagKey>(key: Key): FlagValues[Key] => {
  const [value, setValue] = useState(() => readFlag(key));

  useEffect(() => client.onFeatureFlags(() => setValue(() => readFlag(key))), [key]);

  return value;
};

// An offline or slow launch goes on with the cached flags.
export const loadFlags = async (): Promise<void> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<void>((resolve) => {
    timeoutId = setTimeout(resolve, LOAD_TIMEOUT_MS);
  });

  await Promise.race([client.reloadFeatureFlagsAsync(), timeout]);
  clearTimeout(timeoutId);
};

// iOS also reports "active" after a system alert or the control center, so only a return
// from the background counts.
export const reloadFlagsOnForeground = (): (() => void) => {
  let wasInBackground = false;

  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'background') {
      wasInBackground = true;
    } else if (state === 'active' && wasInBackground) {
      wasInBackground = false;
      client.reloadFeatureFlags();
    }
  });

  return () => subscription.remove();
};
