const mockPostHog = jest.fn().mockImplementation(() => ({
  capture: jest.fn(),
  getDistinctId: jest.fn(),
  getFeatureFlag: jest.fn(),
  getFeatureFlagPayload: jest.fn(),
  identify: jest.fn(),
  reloadFeatureFlags: jest.fn(),
  reloadFeatureFlagsAsync: jest.fn(),
  register: jest.fn(),
  reset: jest.fn(),
}));

export default mockPostHog;
export const useFeatureFlagVariantKey = jest.fn();
export const useFeatureFlagResult = jest.fn();
