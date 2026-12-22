import { useEffect, useRef } from 'react';

import { Logger } from '@/infra/logger';
import { isDeepEqual } from '@/shared/utils';

interface WhyDidYouUpdateOptions {
  name: string;
  onChangeFound?: (data: {
    changesObj: Record<
      string,
      {
        from: unknown;
        to: unknown;
        isDeepEqual: boolean;
        changedKeys?: string[];
      }
    >;
  }) => void;
  onNoChangeFound?: () => void;
  props: Record<string, unknown>;
}

type ChangeObj = Record<
  string,
  {
    from: unknown;
    to: unknown;
    isDeepEqual: boolean;
    changedKeys?: string[];
  }
>;

const NO_OBJECTS = 0;

export const useWhyDidYouUpdate = ({
  name,
  onChangeFound,
  onNoChangeFound,
  props,
}: WhyDidYouUpdateOptions) => {
  const previousPropsRef = useRef(props);

  useEffect(() => {
    if (!__DEV__) {
      return;
    }

    const allKeys = Object.keys({ ...previousPropsRef.current, ...props });

    const changesObj: ChangeObj = {};

    for (const key of allKeys) {
      if (previousPropsRef.current[key] !== props[key]) {
        changesObj[key] = {
          changedKeys:
            props[key] && typeof props[key] === 'object'
              ? // @ts-expect-error: can't properly type this
                Object.keys(previousPropsRef.current[key])
                  .map((k) =>
                    // @ts-expect-error: can't properly type this
                    previousPropsRef.current[key][k] === props[key][k] ? '' : k,
                  )
                  .filter(Boolean)
              : undefined,
          from: previousPropsRef.current[key],
          isDeepEqual: isDeepEqual(previousPropsRef.current[key], props[key]),
          to: props[key],
        };
      }
    }

    if (Object.keys(changesObj).length > NO_OBJECTS) {
      if (onChangeFound) {
        onChangeFound({ changesObj });
      } else {
        Logger.dev('[why-did-you-update]', name, {
          props: { from: previousPropsRef.current, to: props },
        });
      }
    } else if (onNoChangeFound) {
      onNoChangeFound();
    }

    previousPropsRef.current = props;
  });
};
