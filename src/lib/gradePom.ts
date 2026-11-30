import { gradeLocatorTask, type Strategy } from './locatorEngine';
import { loadModule } from './module';
import { errorMessage, type GradeResult } from './results';

export type PomMethod = {
  name: string;
  prompt: { bg: string; en: string };
  target: string;
  allowed: Strategy[];
};

export function gradePom(userJs: string, html: string, methods: PomMethod[]): GradeResult {
  let exportsObject: Record<string, unknown>;
  try {
    exportsObject = loadModule(userJs);
  } catch (error) {
    const message = errorMessage(error);
    return {
      ok: false,
      reasons: ['load'],
      loadError: message,
      cases: methods.map((method) => ({ name: method.name, pass: false, message })),
    };
  }
  const document = new DOMParser().parseFromString(html, 'text/html');
  const cases = methods.map((method) => {
    const fn = exportsObject[method.name];
    if (typeof fn !== 'function') {
      return { name: method.name, pass: false, message: `export function ${method.name}() is missing` };
    }
    try {
      const value = (fn as () => unknown)();
      if (typeof value !== 'string') {
        return { name: method.name, pass: false, message: `${method.name}() must return a locator string` };
      }
      const graded = gradeLocatorTask(document, value, method);
      return { name: method.name, pass: graded.pass, message: graded.message };
    } catch (error) {
      return { name: method.name, pass: false, message: errorMessage(error) };
    }
  });
  const ok = cases.every((item) => item.pass);
  return { ok, reasons: ok ? [] : ['cases'], cases };
}
