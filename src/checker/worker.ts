import { runAuthor, runHidden, type AuthorOptions, type HiddenTest } from '../lib/runChecks';
import type { GradeResult } from '../lib/results';

type HiddenRequest = { mode: 'hidden'; userJs: string; tests: HiddenTest[] };
type AuthorRequest = { mode: 'author' } & AuthorOptions;
type Request = HiddenRequest | AuthorRequest;

addEventListener('message', (event: MessageEvent<Request>) => {
  const data = event.data;
  void (async () => {
    try {
      const result: GradeResult =
        data.mode === 'hidden' ? await runHidden(data.userJs, data.tests) : await runAuthor(data);
      postMessage(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const failed: GradeResult = { ok: false, reasons: ['load'], cases: [], loadError: message };
      postMessage(failed);
    }
  })();
});
