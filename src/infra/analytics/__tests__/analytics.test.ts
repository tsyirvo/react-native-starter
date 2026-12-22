import { productTrackingClient } from '@/infra/productTracking';

import { Analytics } from '../analytics';

jest.mock('../../../../modules/test-lab', () => ({ isTestDevice: () => true }));

const startClient = () => {
  jest.resetModules();

  return (
    jest.requireActual(
      '@/infra/productTracking/productTracking',
    ) as typeof import('@/infra/productTracking/productTracking')
  ).productTrackingClient;
};

describe('Analytics', () => {
  it('registers isTestDevice when the client starts', () => {
    expect(startClient().register).toHaveBeenCalledWith({ isTestDevice: true });
  });

  it('registers isTestDevice again after a reset', () => {
    Analytics.reset();

    const [resetOrder] = jest.mocked(productTrackingClient.reset).mock.invocationCallOrder;
    const [registerOrder] = jest.mocked(productTrackingClient.register).mock.invocationCallOrder;

    expect(productTrackingClient.register).toHaveBeenCalledWith({ isTestDevice: true });
    expect(registerOrder).toBeGreaterThan(resetOrder ?? Number.POSITIVE_INFINITY);
  });
});
