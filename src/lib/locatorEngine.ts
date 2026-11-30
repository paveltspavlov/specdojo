import { errorMessage, type CaseResult, type GradeResult } from './results';

export type Strategy = 'role' | 'label' | 'placeholder' | 'text' | 'testid' | 'alt' | 'title' | 'css';

export type LocatorTask = {
  id: string;
  prompt: { bg: string; en: string };
  target: string;
  allowed: Strategy[];
};

type Token =
  | { t: 'ident'; v: string }
  | { t: 'string'; v: string }
  | { t: 'number'; v: number }
  | { t: 'bool'; v: boolean }
  | { t: 'regex'; v: RegExp }
  | { t: 'null' }
  | { t: 'punct'; v: string };

interface Obj {
  [key: string]: Value;
}
type Value = string | number | boolean | RegExp | Obj | null;
type Call = { name: string; args: Value[] };

const STRATEGY: Record<string, Strategy> = {
  getByRole: 'role',
  getByLabel: 'label',
  getByPlaceholder: 'placeholder',
  getByText: 'text',
  getByTestId: 'testid',
  getByAltText: 'alt',
  getByTitle: 'title',
  locator: 'css',
};

export function cleanExpression(input: string): string {
  let source = input.trim();
  if (source.endsWith(';')) source = source.slice(0, -1).trim();
  source = source.replace(/^await\s+/, '');
  source = source.replace(/^(?:const|let)\s+\w+\s*=\s*/, '');
  source = source.replace(/^return\s+/, '');
  return source.trim();
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  const source = cleanExpression(input);
  let i = 0;
  const prev = () => tokens[tokens.length - 1];
  while (i < source.length) {
    const ch = source[i] ?? '';
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    const previous = prev();
    const regexOk =
      !previous || (previous.t === 'punct' && (previous.v === '(' || previous.v === ',' || previous.v === ':'));
    if (ch === '/' && regexOk) {
      let j = i + 1;
      let body = '';
      while (j < source.length) {
        if (source[j] === '\\') {
          body += source[j] ?? '';
          body += source[j + 1] ?? '';
          j += 2;
          continue;
        }
        if (source[j] === '/') break;
        body += source[j] ?? '';
        j += 1;
      }
      if (source[j] !== '/') throw new Error('Unterminated regular expression.');
      j += 1;
      let flags = '';
      while (/[a-z]/i.test(source[j] ?? '')) {
        flags += source[j];
        j += 1;
      }
      tokens.push({ t: 'regex', v: new RegExp(body, flags) });
      i = j;
      continue;
    }
    if (ch === "'" || ch === '"') {
      let j = i + 1;
      let body = '';
      while (j < source.length && source[j] !== ch) {
        if (source[j] === '\\') {
          const next = source[j + 1];
          body += next === 'n' ? '\n' : next === 't' ? '\t' : (next ?? '');
          j += 2;
          continue;
        }
        body += source[j] ?? '';
        j += 1;
      }
      if (source[j] !== ch) throw new Error('Unterminated string.');
      tokens.push({ t: 'string', v: body });
      i = j + 1;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === '-' && /[0-9]/.test(source[i + 1] ?? ''))) {
      const match = /^-?\d+(?:\.\d+)?/.exec(source.slice(i));
      if (!match) throw new Error('Bad number.');
      tokens.push({ t: 'number', v: Number(match[0]) });
      i += match[0].length;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const match = /^[A-Za-z_$][\w$]*/.exec(source.slice(i));
      const word = match?.[0] ?? '';
      if (word === 'true') tokens.push({ t: 'bool', v: true });
      else if (word === 'false') tokens.push({ t: 'bool', v: false });
      else if (word === 'null') tokens.push({ t: 'null' });
      else tokens.push({ t: 'ident', v: word });
      i += word.length;
      continue;
    }
    if ('{}[](),.:'.includes(ch)) {
      tokens.push({ t: 'punct', v: ch });
      i += 1;
      continue;
    }
    throw new Error(`Unexpected character "${ch}".`);
  }
  return tokens;
}

class Parser {
  private index = 0;

  constructor(private readonly tokens: Token[]) {}

  private peek(): Token | undefined {
    return this.tokens[this.index];
  }

  private eat(): Token | undefined {
    const token = this.tokens[this.index];
    this.index += 1;
    return token;
  }

  private expectPunct(value: string) {
    const token = this.eat();
    if (!token || token.t !== 'punct' || token.v !== value) {
      throw new Error(`Expected "${value}".`);
    }
  }

  parseChain(): Call[] {
    const first = this.eat();
    if (!first || first.t !== 'ident' || first.v !== 'page') {
      throw new Error("Start with page.getByRole(...), page.getByLabel(...), page.getByText(...), or page.locator(...).");
    }
    const calls: Call[] = [];
    while (this.peek()?.t === 'punct' && (this.peek() as { v: string }).v === '.') {
      this.eat();
      const name = this.eat();
      if (!name || name.t !== 'ident') throw new Error('Expected a method name.');
      this.expectPunct('(');
      const args: Value[] = [];
      if (!(this.peek()?.t === 'punct' && (this.peek() as { v: string }).v === ')')) {
        args.push(this.parseValue());
        while (this.peek()?.t === 'punct' && (this.peek() as { v: string }).v === ',') {
          this.eat();
          if (this.peek()?.t === 'punct' && (this.peek() as { v: string }).v === ')') break;
          args.push(this.parseValue());
        }
      }
      this.expectPunct(')');
      calls.push({ name: name.v, args });
    }
    if (this.peek()) throw new Error('Unexpected text after the locator. Return the locator only, without .click() or other actions.');
    if (!calls.length) throw new Error('Add a locator method after page.');
    return calls;
  }

  private parseValue(): Value {
    const token = this.peek();
    if (!token) throw new Error('Expected a value.');
    if (token.t === 'punct' && token.v === '{') return this.parseObject();
    if (token.t === 'string' || token.t === 'number' || token.t === 'bool' || token.t === 'regex') {
      this.eat();
      return token.v;
    }
    if (token.t === 'null') {
      this.eat();
      return null;
    }
    throw new Error('Unsupported argument. Use a string, number, regex, or object.');
  }

  private parseObject(): Obj {
    this.expectPunct('{');
    const obj: Obj = {};
    if (this.peek()?.t === 'punct' && (this.peek() as { v: string }).v === '}') {
      this.eat();
      return obj;
    }
    while (true) {
      const key = this.eat();
      if (!key || key.t !== 'ident') throw new Error('Expected a property name.');
      this.expectPunct(':');
      obj[key.v] = this.parseValue();
      if (this.peek()?.t === 'punct' && (this.peek() as { v: string }).v === ',') {
        this.eat();
        if (this.peek()?.t === 'punct' && (this.peek() as { v: string }).v === '}') {
          this.eat();
          break;
        }
        continue;
      }
      this.expectPunct('}');
      break;
    }
    return obj;
  }
}

function isDocument(node: ParentNode): node is Document {
  return (node as Node).nodeType === 9;
}

function normalize(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function isObject(value: Value | undefined): value is Obj {
  return Boolean(value) && typeof value === 'object' && !(value instanceof RegExp);
}

function matchName(actual: string, expected: Value | undefined, exact: boolean): boolean {
  const text = normalize(actual);
  if (expected instanceof RegExp) return expected.test(text);
  if (typeof expected !== 'string') return false;
  if (exact) return text === expected;
  return text.toLowerCase().includes(expected.toLowerCase());
}

function optionBag(args: Value[]): Obj {
  const bag = args[1];
  return isObject(bag) ? bag : {};
}

function exactFlag(options: Obj): boolean {
  return options.exact === true;
}

function implicitRole(element: Element): string | null {
  const explicit = element.getAttribute('role');
  if (explicit) return explicit.toLowerCase();
  const tag = element.tagName.toLowerCase();
  if (tag === 'button') return 'button';
  if (tag === 'a' && element.hasAttribute('href')) return 'link';
  if (tag === 'textarea') return 'textbox';
  if (tag === 'select') return 'combobox';
  if (tag === 'img' && element.hasAttribute('alt')) return 'img';
  if (tag === 'nav') return 'navigation';
  if (tag === 'main') return 'main';
  if (tag === 'form') return 'form';
  if (tag === 'table') return 'table';
  if (tag === 'tr') return 'row';
  if (tag === 'td') return 'cell';
  if (tag === 'th') return 'columnheader';
  if (tag === 'ul' || tag === 'ol') return 'list';
  if (tag === 'li') return 'listitem';
  if (/^h[1-6]$/.test(tag)) return 'heading';
  if (tag === 'input') {
    const type = (element.getAttribute('type') || 'text').toLowerCase();
    if (type === 'hidden') return null;
    if (type === 'checkbox') return 'checkbox';
    if (type === 'radio') return 'radio';
    if (type === 'button' || type === 'submit' || type === 'reset') return 'button';
    return 'textbox';
  }
  return null;
}

function accessibleName(element: Element): string {
  const aria = element.getAttribute('aria-label');
  if (aria?.trim()) return normalize(aria);
  const labelledBy = element.getAttribute('aria-labelledby');
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => element.ownerDocument.getElementById(id)?.textContent ?? '')
      .join(' ');
    if (normalize(text)) return normalize(text);
  }
  if (element.id) {
    const label = Array.from(element.ownerDocument.querySelectorAll('label')).find(
      (candidate) => candidate.getAttribute('for') === element.id,
    );
    if (label) return normalize(label.textContent ?? '');
  }
  const wrapping = element.closest('label');
  if (wrapping && wrapping !== element) return normalize(wrapping.textContent ?? '');
  const tag = element.tagName.toLowerCase();
  if (tag === 'img') return normalize(element.getAttribute('alt') ?? '');
  if (tag === 'input') {
    const type = (element.getAttribute('type') || 'text').toLowerCase();
    if (type === 'submit' || type === 'button') return normalize(element.getAttribute('value') ?? '');
  }
  if (
    ['button', 'a', 'summary', 'option', 'th', 'td', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'tr'].includes(tag) ||
    element.hasAttribute('role')
  ) {
    const text = normalize(element.textContent ?? '');
    if (text) return text;
  }
  const title = element.getAttribute('title');
  return title ? normalize(title) : '';
}

function descendants(root: ParentNode): Element[] {
  return Array.from(root.querySelectorAll('*'));
}

function unique(elements: Element[]): Element[] {
  return Array.from(new Set(elements));
}

function byRole(elements: Element[], role: string, options: Obj): Element[] {
  const expected = role.toLowerCase();
  return elements.filter((element) => {
    if (implicitRole(element) !== expected) return false;
    if (options.name === undefined) return true;
    return matchName(accessibleName(element), options.name, exactFlag(options));
  });
}

function byLabel(root: Document | Element, elements: Element[], name: Value, exact: boolean): Element[] {
  const document = isDocument(root) ? root : root.ownerDocument;
  if (!document) return [];
  const found: Element[] = [];
  for (const label of Array.from(document.querySelectorAll('label'))) {
    if (!matchName(label.textContent ?? '', name, exact)) continue;
    const htmlFor = label.getAttribute('for');
    if (htmlFor) {
      const control = document.getElementById(htmlFor);
      if (control) found.push(control);
      continue;
    }
    const control = label.querySelector('input, textarea, select, button');
    if (control) found.push(control);
  }
  for (const element of elements) {
    const aria = element.getAttribute('aria-label');
    if (aria && matchName(aria, name, exact)) found.push(element);
    const labelledBy = element.getAttribute('aria-labelledby');
    if (!labelledBy) continue;
    const text = labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ');
    if (matchName(text, name, exact)) found.push(element);
  }
  return unique(found).filter((element) => isDocument(root) || root.contains(element));
}

function attributeMatch(elements: Element[], attribute: string, expected: Value, exactDefault: boolean): Element[] {
  return elements.filter((element) => matchName(element.getAttribute(attribute) ?? '', expected, exactDefault));
}

function deepestText(elements: Element[], expected: Value, exact: boolean): Element[] {
  const matched = elements.filter((element) => matchName(element.textContent ?? '', expected, exact));
  return matched.filter(
    (element) => !matched.some((other) => other !== element && element.contains(other)),
  );
}

function query(root: Document | Element, call: Call): Element[] {
  const document = isDocument(root) ? root : root.ownerDocument;
  if (!document) return [];
  const elements = descendants(root);
  const options = optionBag(call.args);
  if (call.name === 'getByRole') {
    if (typeof call.args[0] !== 'string') throw new Error('getByRole expects a role string.');
    return byRole(elements, call.args[0], options);
  }
  if (call.name === 'getByLabel') {
    return byLabel(root, elements, call.args[0] ?? null, exactFlag(options));
  }
  if (call.name === 'getByPlaceholder') {
    return attributeMatch(
      elements.filter((element) => ['input', 'textarea'].includes(element.tagName.toLowerCase())),
      'placeholder',
      call.args[0] ?? null,
      exactFlag(options),
    );
  }
  if (call.name === 'getByText') {
    return deepestText(elements, call.args[0] ?? null, exactFlag(options));
  }
  if (call.name === 'getByTestId') {
    return elements.filter((element) => {
      const value = element.getAttribute('data-testid') ?? '';
      const expected = call.args[0];
      if (expected instanceof RegExp) return expected.test(value);
      return value === expected;
    });
  }
  if (call.name === 'getByAltText') return attributeMatch(elements, 'alt', call.args[0] ?? null, exactFlag(options) || true);
  if (call.name === 'getByTitle') return attributeMatch(elements, 'title', call.args[0] ?? null, exactFlag(options));
  if (call.name === 'locator') {
    const selector = call.args[0];
    if (typeof selector !== 'string') throw new Error('locator() expects a CSS selector string.');
    if (selector.startsWith('xpath=')) throw new Error('xpath is not supported in this dojo. Prefer a user-facing locator.');
    const scope: ParentNode = isDocument(root) ? root : root;
    return Array.from(scope.querySelectorAll(selector));
  }
  throw new Error(`Unsupported method ${call.name}. Actions like click() are not part of this exercise.`);
}

export function evaluateLocator(document: Document, expression: string): Element[] {
  const calls = new Parser(tokenize(expression)).parseChain();
  let current: Element[] | null = null;
  for (const call of calls) {
    if (call.name === 'first' || call.name === 'last' || call.name === 'nth' || call.name === 'filter') {
      const list: Element[] = current ?? [];
      if (call.name === 'first') current = list.slice(0, 1);
      else if (call.name === 'last') current = list.slice(-1);
      else if (call.name === 'nth') {
        const index = call.args[0];
        current = typeof index === 'number' && list[index] ? [list[index]] : [];
      } else {
        const options = call.args[0];
        if (!isObject(options) || options.hasText === undefined) {
          throw new Error('Only filter({ hasText }) is supported.');
        }
        current = list.filter((element: Element) => matchName(element.textContent ?? '', options.hasText, false));
      }
      continue;
    }
    if (!STRATEGY[call.name]) throw new Error(`Unsupported method ${call.name}.`);
    if (current === null) {
      current = query(document, call);
    } else {
      current = unique(current.flatMap((element) => query(element, call)));
    }
  }
  return current ?? [];
}

function sameSet(actual: Element[], expected: Element[]): boolean {
  if (actual.length !== expected.length) return false;
  const seen = new Set(actual);
  return expected.every((element) => seen.has(element));
}

export function strategyOf(expression: string): Strategy {
  const calls = new Parser(tokenize(expression)).parseChain();
  const first = calls[0];
  if (!first) throw new Error('Empty locator.');
  return STRATEGY[first.name] ?? 'css';
}

export function gradeLocatorTask(
  document: Document,
  expression: string,
  task: { target: string; allowed: Strategy[] },
): { pass: boolean; message: string } {
  let strategy: Strategy;
  try {
    strategy = strategyOf(expression);
  } catch (error) {
    return { pass: false, message: `parse:${errorMessage(error)}` };
  }
  if (!task.allowed.includes(strategy)) {
    return { pass: false, message: `strategy:${strategy}` };
  }
  let actual: Element[];
  try {
    actual = evaluateLocator(document, expression);
  } catch (error) {
    return { pass: false, message: `parse:${errorMessage(error)}` };
  }
  const expected = Array.from(document.querySelectorAll(task.target));
  if (!expected.length) return { pass: false, message: 'target-missing' };
  if (!sameSet(actual, expected)) {
    return { pass: false, message: `mismatch:${actual.length}:${expected.length}` };
  }
  return { pass: true, message: '' };
}

export function gradeLocators(
  html: string,
  tasks: LocatorTask[],
  answers: Record<string, string>,
): GradeResult {
  const document = new DOMParser().parseFromString(html, 'text/html');
  const cases: CaseResult[] = tasks.map((task) => {
    const graded = gradeLocatorTask(document, answers[task.id] ?? '', task);
    return { name: task.id, pass: graded.pass, message: graded.message };
  });
  const ok = cases.every((item) => item.pass);
  return { ok, reasons: ok ? [] : ['cases'], cases };
}
