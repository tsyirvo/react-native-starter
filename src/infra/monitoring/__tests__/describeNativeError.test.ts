import { describeNativeError } from '../describeNativeError';

const createNativeError = (message: string) =>
  Object.assign(new Error(message), { code: 'ERR_UNEXPECTED' });

describe('describeNativeError', () => {
  it.each([
    {
      name: 'the function that iOS names',
      message: "Calling the 'getItemAsync' function has failed\n→ Caused by: the 'x' keychain",
      groupBy: ['getItemAsync'],
    },
    {
      name: 'the function that Android names',
      message: "Call to function 'ExpoSecureStore.getItemAsync' has been rejected.",
      groupBy: ['ExpoSecureStore.getItemAsync'],
    },
    { name: 'nothing for another message', message: "Could not open 'x'", groupBy: [] },
  ])('groups by $name', ({ groupBy, message }) => {
    expect(describeNativeError(createNativeError(message))).toEqual({
      source: 'native',
      code: 'ERR_UNEXPECTED',
      groupBy,
    });
  });

  it('does not answer for an error without a code', () => {
    expect(describeNativeError(new Error('broken'))).toBeNull();
  });
});
