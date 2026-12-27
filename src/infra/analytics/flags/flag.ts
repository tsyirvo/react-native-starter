import type { ZodType } from 'zod';

interface FlagAnswer {
  enabled: boolean;
  payload?: unknown;
}

interface FlagReading<Value> {
  error?: Error;
  value: Value;
}

export interface Flag<Value> {
  kind: 'operations' | 'release';
  read: (answer: FlagAnswer | undefined) => FlagReading<Value>;
}

interface FlagOptions<Value> {
  default: Value;
  kind: Flag<Value>['kind'];
}

export const onOffFlag = (options: FlagOptions<boolean>): Flag<boolean> => ({
  kind: options.kind,
  read: (answer) => ({ value: answer?.enabled ?? options.default }),
});

export const payloadFlag = <Value>(
  options: FlagOptions<Value> & { schema: ZodType<Value> },
): Flag<Value> => ({
  kind: options.kind,
  read: (answer) => {
    if (!answer?.enabled) {
      return { value: options.default };
    }

    const { data, error } = options.schema.safeParse(answer.payload);

    return error ? { error, value: options.default } : { value: data };
  },
});
