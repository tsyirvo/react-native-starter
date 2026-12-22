import { useEffect, useRef } from 'react';

import { Logger } from '@/infra/logger';
import { isDeepEqual } from '@/shared/utils';

interface Props {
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

export const useWhyDidYouUpdate = (
  name: string,
  props: Record<string, unknown>,
  { onChangeFound, onNoChangeFound }: Props = {},
) => {
  const latestPropsRef = useRef(props);

  useEffect(() => {
    if (!__DEV__) {
      return;
    }

    const allKeys = Object.keys({ ...latestPropsRef.current, ...props });

    const changesObj: ChangeObj = {};

    for (const key of allKeys) {
      if (latestPropsRef.current[key] !== props[key]) {
        changesObj[key] = {
          changedKeys:
            props[key] && typeof props[key] === 'object'
              ? // @ts-expect-error: can't properly type this
                Object.keys(latestPropsRef.current[key])
                  .map((k) =>
                    // @ts-expect-error: can't properly type this
                    latestPropsRef.current[key][k] === props[key][k] ? '' : k,
                  )
                  .filter(Boolean)
              : undefined,
          from: latestPropsRef.current[key],
          isDeepEqual: isDeepEqual(latestPropsRef.current[key], props[key]),
          to: props[key],
        };
      }
    }

    if (Object.keys(changesObj).length > NO_OBJECTS) {
      if (onChangeFound) {
        onChangeFound({ changesObj });
      } else {
        Logger.dev('[why-did-you-update]', name, {
          props: { from: latestPropsRef.current, to: props },
        });
      }
    } else if (onNoChangeFound) {
      onNoChangeFound();
    }

    latestPropsRef.current = props;
  });
};
