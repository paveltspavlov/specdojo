export type CaseResult = {
  name: string;
  pass: boolean;
  message?: string;
};

export type MutantResult = {
  id: string;
  label: string;
  killed: boolean;
};

export type ReasonCode =
  | 'load'
  | 'cases'
  | 'min-tests'
  | 'spy'
  | 'timers'
  | 'each'
  | 'mutants'
  | 'timeout'
  | 'any'
  | 'types';

export type GradeResult = {
  ok: boolean;
  reasons: ReasonCode[];
  cases: CaseResult[];
  mutants?: MutantResult[];
  loadError?: string;
  typeErrors?: string[];
  testCount?: number;
};

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}
