export interface Failure {
  code?: string;
  groupBy?: string[];
  isExpected?: boolean;
  requestId?: string;
  safeMessage?: string;
  source: string;
  status?: number;
  tags?: Record<string, string>;
}

export type DescribeFailure = (error: unknown) => Failure | null;

// `string` and `Failed to load ${string}` both become `never`, so only fixed text compiles.
type StaticText<Text extends string> = Record<never, never> extends Record<Text, 1> ? never : Text;

export interface ErrorReport<Text extends string> {
  context?: Record<string, unknown>;
  error: unknown;
  groupBy?: string[];
  level?: 'error' | 'fatal' | 'warning';
  message: StaticText<Text>;
  tags?: Record<string, string>;
}
