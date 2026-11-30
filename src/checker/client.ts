import type { AuthorOptions, HiddenTest } from '../lib/runChecks';
import type { GradeResult } from '../lib/results';

type Payload =
  | { mode: 'hidden'; userJs: string; tests: HiddenTest[] }
  | ({ mode: 'author' } & AuthorOptions);

export function runInSandbox(payload: Payload, timeoutMs = 5000): Promise<GradeResult> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    const timer = window.setTimeout(() => {
      worker.terminate();
      resolve({
        ok: false,
        reasons: ['timeout'],
        cases: [],
        loadError: 'timeout',
      });
    }, timeoutMs);
    worker.onmessage = (event: MessageEvent<GradeResult>) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(event.data);
    };
    worker.onerror = () => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve({ ok: false, reasons: ['load'], cases: [], loadError: 'Worker failed to start' });
    };
    worker.postMessage(payload);
  });
}
