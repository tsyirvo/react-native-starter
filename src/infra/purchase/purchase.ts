import type { CustomerInfo, LOG_LEVEL, PurchasesPackage } from 'react-native-purchases';
import RevenueCat, {
  PURCHASES_ERROR_CODE,
  LOG_LEVEL as PURCHASES_LOG_LEVEL,
} from 'react-native-purchases';

import type { User } from '@/domain/entities';
import { hasActiveEntitlements } from '@/domain/subscription';
import { config, IS_IOS } from '@/infra/config';
import { Logger } from '@/infra/logger';

import type { PurchaseOutcome } from './purchase.types';

const API_KEY = IS_IOS ? config.revenueCatAppleApiKey : config.revenueCatAndroidApiKey;

const setLogLevel = async (logLevel: LOG_LEVEL) => {
  await RevenueCat.setLogLevel(logLevel);
};

const init = () => {
  RevenueCat.configure({ apiKey: API_KEY });

  void setLogLevel(PURCHASES_LOG_LEVEL.ERROR);
};

const setAttributes = async (attributes: Record<string, string | null>) => {
  await RevenueCat.setAttributes(attributes);
};

const setUser = async (user: User) => {
  await RevenueCat.logIn(user.id);
  await RevenueCat.setEmail(user.email);
  await setAttributes({
    $posthogUserId: user.id,
  });
};

const clearUser = async () => {
  await RevenueCat.logOut();
};

const invalidateUserInformationsCache = async () => {
  await RevenueCat.invalidateCustomerInfoCache();
};

const getUserInformations = async () => await RevenueCat.getCustomerInfo();

const isPayingUser = async () => {
  const customerInfo = await getUserInformations();

  return hasActiveEntitlements(customerInfo.entitlements.active);
};

const getOfferings = async () => await RevenueCat.getOfferings();

const restorePurchases = async () => {
  await RevenueCat.restorePurchases();
};

const syncPurchases = async () => {
  await RevenueCat.syncPurchasesForResult();
};

const hasPurchaseErrorCode = (error: unknown, code: PURCHASES_ERROR_CODE) =>
  error instanceof Error && 'code' in error && error.code === code;

const makePurchase = async (purchasedPackage: PurchasesPackage): Promise<PurchaseOutcome> => {
  try {
    await RevenueCat.purchasePackage(purchasedPackage);

    return 'purchased';
  } catch (error) {
    if (hasPurchaseErrorCode(error, PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR)) {
      return 'cancelled';
    }

    if (hasPurchaseErrorCode(error, PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR)) {
      return 'pending';
    }

    Logger.error({ error, message: 'Failed to make a purchase' });

    return 'failed';
  }
};

const customerListener = (callback: (customerInfo: CustomerInfo) => void) => {
  RevenueCat.addCustomerInfoUpdateListener(callback);

  return () => {
    RevenueCat.removeCustomerInfoUpdateListener(callback);
  };
};

export const Purchase = {
  clearUser,
  customerListener,
  getOfferings,
  getUserInformations,
  init,
  invalidateUserInformationsCache,
  isPayingUser,
  makePurchase,
  restorePurchases,
  setAttributes,
  setLogLevel,
  setUser,
  syncPurchases,
};
