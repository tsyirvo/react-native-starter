import type { DescribeFailure } from './failure.types';

// "Calling the 'x' function has failed" on iOS, "Call to function 'x' has been rejected" on Android.
const EXPO_FUNCTION = /^(?:Calling the|Call to function) '(?<name>[^']+)'/u;

export const describeNativeError: DescribeFailure = (error) => {
  if (!(error instanceof Error && 'code' in error && typeof error.code === 'string')) {
    return null;
  }

  const functionName = EXPO_FUNCTION.exec(error.message)?.groups?.name;

  // Android gives most failures the code ERR_UNEXPECTED, so the code alone groups unrelated ones.
  return { source: 'native', code: error.code, groupBy: functionName ? [functionName] : [] };
};
