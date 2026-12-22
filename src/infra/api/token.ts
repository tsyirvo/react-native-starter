import * as SecureStore from 'expo-secure-store';

type SecureStoreKeys = 'jwtToken' | 'refreshToken';

/* ***** *****  Secure store  ***** ***** */

let lastWrite: Promise<void> = Promise.resolve();

// SecureStore can finish a write and a delete in any order. The last call must win.
const runAfterLastWrite = (write: () => Promise<void>) => {
  const result = lastWrite.then(write);
  lastWrite = result.catch(() => undefined);

  return result;
};

const saveToSecureStore = (key: SecureStoreKeys, value: string) =>
  runAfterLastWrite(() => SecureStore.setItemAsync(key, value));

const getFromSecureStore = async (key: SecureStoreKeys) => {
  const result = await SecureStore.getItemAsync(key);

  return result;
};

const deleteFromSecureStore = (key: SecureStoreKeys) =>
  runAfterLastWrite(() => SecureStore.deleteItemAsync(key));

/* ***** *****  Cached token  ***** ***** */

let cachedAccessToken: string | null = null;
let cachedRefreshToken: string | null = null;

const setCachedRefreshToken = (token: string) => {
  cachedRefreshToken = token;
};

const getCachedRefreshToken = () => cachedRefreshToken;

const clearCachedRefreshToken = () => {
  cachedRefreshToken = null;
};

const setCachedAccessToken = (accessToken: string) => {
  cachedAccessToken = accessToken;
};

const getCachedAccessToken = () => cachedAccessToken;

const clearCachedAccessToken = () => {
  cachedAccessToken = null;
};

/* ***** *****  Token utils  ***** ***** */

let tokenSessionId = 0;

export const getTokenSessionId = () => tokenSessionId;

export const saveNewAccessToken = async (token: string) => {
  setCachedAccessToken(token);
  await saveToSecureStore('jwtToken', token);
};

export const saveNewRefreshToken = async (token: string) => {
  setCachedRefreshToken(token);
  await saveToSecureStore('refreshToken', token);
};

export const clearAccessAndRefreshTokens = async () => {
  tokenSessionId += 1;
  clearCachedAccessToken();
  clearCachedRefreshToken();

  await Promise.all([deleteFromSecureStore('jwtToken'), deleteFromSecureStore('refreshToken')]);
};

/* ***** *****  Token auth header  ***** ***** */

export const getAuthorizationHeader = async () => {
  const accessToken = getCachedAccessToken();

  if (accessToken) {
    return `Bearer ${accessToken}`;
  }

  const currentAccessToken = await getFromSecureStore('jwtToken');

  if (!currentAccessToken) {
    return '';
  }

  setCachedAccessToken(currentAccessToken);

  return `Bearer ${currentAccessToken}`;
};

/* ***** *****  Token handling  ***** ***** */

// TODO(prod): Add actual refresh logic
export const refreshToken = () => {
  getCachedRefreshToken();

  return Promise.resolve({
    accessToken: 'newAccessToken',
    refreshToken: 'newRefreshToken',
  });
};
