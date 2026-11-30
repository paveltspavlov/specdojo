const FORBIDDEN_REQUIRE = () => {
  throw new Error(
    'require() and imports are disabled in the sandbox. Export functions from your solution. test, expect, and vi are already in scope when you are writing tests.',
  );
};

export function normalizeModule(js: string): string {
  if (/\bexports\b/.test(js)) return js;
  const names: string[] = [];
  let out = js.replace(
    /export\s+(async\s+function|function|const|let|class)\s+(\w+)/g,
    (_match, kind: string, name: string) => {
      names.push(name);
      return `${kind} ${name}`;
    },
  );
  out = out.replace(/export\s+\{([^}]+)\};?/g, (_match, inner: string) =>
    inner
      .split(',')
      .map((part) => {
        const [localRaw, aliasRaw] = part.trim().split(/\s+as\s+/);
        const local = localRaw?.trim() ?? '';
        const alias = (aliasRaw ?? localRaw)?.trim() ?? '';
        if (!local || !alias) return '';
        return `exports.${alias} = ${local};`;
      })
      .filter(Boolean)
      .join('\n'),
  );
  if (names.length) {
    out += `\n${names.map((name) => `exports.${name} = ${name};`).join('\n')}\n`;
  }
  return out;
}

export function loadModule(js: string): Record<string, unknown> {
  const module = { exports: {} as Record<string, unknown> };
  const fn = new Function('exports', 'module', 'require', `"use strict";\n${normalizeModule(js)}`);
  fn(module.exports, module, FORBIDDEN_REQUIRE);
  return module.exports;
}

export function usesExplicitAny(source: string): boolean {
  const stripped = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/g, '""');
  return /:\s*any\b|\bas\s+any\b|<any\b|\bany\[\]/.test(stripped);
}
