// Import each describer from its own file: an index file also loads its module's clients and
// stores, which can fail before Sentry starts.
import { describeNativeError, ErrorMonitoring, setFailureDescribers } from '@/infra/monitoring';
import { describeStoreError } from '@/infra/purchase/describeStoreError';

setFailureDescribers([
  describeStoreError,
  // Any error with a code is a native error to this one, so it comes last.
  describeNativeError,
]);

ErrorMonitoring.init();
