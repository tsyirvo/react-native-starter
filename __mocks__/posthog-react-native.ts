import type { ReactNode } from 'react';

type Flags = Record<string, boolean>;
type Payloads = Record<string, unknown>;

export default class MockPostHog {
  private flags: Flags = {};
  private payloads: Payloads = {};
  private readonly listeners = new Set<() => void>();

  capture = jest.fn();
  identify = jest.fn();
  reloadFeatureFlags = jest.fn();
  reloadFeatureFlagsAsync = jest.fn(() => Promise.resolve());
  reset = jest.fn();
  setPersonProperties = jest.fn();

  getFeatureFlagResult = (key: string) =>
    key in this.flags ? { enabled: this.flags[key], key, payload: this.payloads[key] } : undefined;

  onFeatureFlags = (listener: () => void) => {
    this.listeners.add(listener);

    return () => this.listeners.delete(listener);
  };

  updateFlags = (flags: Flags, payloads: Payloads = {}) => {
    this.flags = flags;
    this.payloads = payloads;

    for (const listener of this.listeners) {
      listener();
    }
  };
}

export const PostHogProvider = ({ children }: { children: ReactNode }) => children;
