import type { DescribeFailure } from '@/infra/monitoring';

// Purchase not allowed, product not available, network, payment pending and offline. The store
// account, the device or the network causes them, and the app cannot fix them.
const USER_SIDE_ERROR_CODES: ReadonlySet<string> = new Set(['3', '5', '10', '20', '35']);

// Other native errors have a `code` too. Only RevenueCat adds `userInfo.readableErrorCode`.
const isStoreError = (error: unknown): error is Error & { code?: unknown } =>
  error instanceof Error &&
  'userInfo' in error &&
  typeof error.userInfo === 'object' &&
  error.userInfo !== null &&
  'readableErrorCode' in error.userInfo;

export const describeStoreError: DescribeFailure = (error) => {
  if (!isStoreError(error)) {
    return null;
  }

  const code = typeof error.code === 'string' ? error.code : null;

  // Store errors can share a stack, so one without a code still needs a code to be grouped by.
  return {
    source: 'store',
    code: code ?? 'no-code',
    isExpected: code !== null && USER_SIDE_ERROR_CODES.has(code),
  };
};
