import type { ErrorReport } from '@/infra/monitoring';

/* ***** *****  Toast Message  ***** ***** */

export interface UserMessageType {
  message: string;
  title: string;
}

/* ***** *****  Reports  ***** ***** */

export interface LoggedError<Text extends string> extends ErrorReport<Text> {
  userMessage?: UserMessageType;
}

export interface LoggedInfo {
  context?: Record<string, unknown>;
  error?: unknown;
  message: string;
}
