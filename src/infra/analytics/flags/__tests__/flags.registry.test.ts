import { readFlag } from '../flags';
import { setFlags } from '../testing';

describe('the flags of the app', () => {
  it('keep the app open until PostHog answers', () => {
    setFlags();

    expect(readFlag('is-maintenance-mode')).toBe(false);
    expect(readFlag('last-supported-app-version')).toEqual({ version: '2.0.0' });
    expect(readFlag('latest-released-app-version')).toEqual({ version: '2.1.0' });
    expect(readFlag('offering-to-display')).toEqual({ offering: 'default' });
  });
});
