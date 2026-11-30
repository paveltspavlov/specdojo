import Editor, { loader, type OnMount } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import { useEffect } from 'react';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';

type MonacoGlobal = {
  MonacoEnvironment?: {
    getWorker: (workerId: string, label: string) => Worker;
  };
};

(globalThis as MonacoGlobal).MonacoEnvironment = {
  getWorker(_workerId, label) {
    if (label === 'typescript' || label === 'javascript') return new tsWorker();
    return new editorWorker();
  },
};

loader.config({ monaco });
(globalThis as { monaco?: typeof monaco }).monaco = monaco;

monaco.typescript.typescriptDefaults.setCompilerOptions({
  strict: true,
  target: monaco.typescript.ScriptTarget.Latest,
  module: monaco.typescript.ModuleKind.CommonJS,
  esModuleInterop: true,
  skipLibCheck: true,
  noEmit: false,
  allowNonTsExtensions: true,
});

monaco.editor.defineTheme('specdojo', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '8b95a8' },
    { token: 'string', foreground: 'f0c56e' },
  ],
  colors: {
    'editor.background': '#141821',
    'editor.foreground': '#e8ebf4',
    'editorLineNumber.foreground': '#667088',
    'editor.selectionBackground': '#245445',
    'editorCursor.foreground': '#3ee0a2',
  },
});

export type MonacoApi = typeof monaco;
export type StandaloneEditor = monaco.editor.IStandaloneCodeEditor;

function flattenMessage(message: unknown): string {
  if (typeof message === 'string') return message;
  if (message && typeof message === 'object' && 'messageText' in message) {
    const current = flattenMessage((message as { messageText: unknown }).messageText);
    const next = (message as { next?: unknown }).next;
    return next ? `${current} ${flattenMessage(next)}` : current;
  }
  return '';
}

export async function readTypeErrors(api: MonacoApi, editor: StandaloneEditor): Promise<string[]> {
  const model = editor.getModel();
  if (!model) return [];
  const worker = await api.typescript.getTypeScriptWorker();
  const client = await worker(model.uri);
  const uri = model.uri.toString();
  const diagnostics = [...(await client.getSyntacticDiagnostics(uri)), ...(await client.getSemanticDiagnostics(uri))];
  return diagnostics
    .map((diagnostic) => flattenMessage((diagnostic as { messageText?: unknown }).messageText))
    .filter((line) => line.length > 0);
}

export function setEditorLibs(api: MonacoApi, source: string) {
  api.typescript.typescriptDefaults.setExtraLibs([{ content: source, filePath: 'file:///specdojo/globals.d.ts' }]);
}

type Props = {
  value: string;
  onChange: (value: string) => void;
  extraLib?: string;
  onReady?: (editor: StandaloneEditor, api: MonacoApi) => void;
};

export function CodeEditor({ value, onChange, extraLib = '', onReady }: Props) {
  useEffect(() => {
    setEditorLibs(monaco, extraLib);
  }, [extraLib]);

  const handleMount: OnMount = (editor, api) => {
    setEditorLibs(api, extraLib);
    onReady?.(editor, api);
  };

  return (
    <div className="editor-shell">
      <Editor
        height="100%"
        defaultLanguage="typescript"
        theme="specdojo"
        value={value}
        onChange={(next) => onChange(next ?? '')}
        onMount={handleMount}
        loading={<p className="muted">{extraLib ? '…' : '…'}</p>}
        options={{
          fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
          fontSize: 14,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          padding: { top: 12, bottom: 12 },
          renderLineHighlight: 'none',
          overviewRulerLanes: 0,
        }}
      />
    </div>
  );
}
