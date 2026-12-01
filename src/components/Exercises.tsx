import { useEffect, useRef, useState } from 'react';
import { runInSandbox } from '../checker/client';
import type { Challenge } from '../content/types';
import { useI18n } from '../game/GameContext';
import { gradePom } from '../lib/gradePom';
import { gradeLocators } from '../lib/locatorEngine';
import { usesExplicitAny } from '../lib/module';
import type { GradeResult } from '../lib/results';
import { shuffleWithSeed } from '../lib/scoring';
import { CodeEditor, readTypeErrors, setEditorLibs, typecheckSource, type MonacoApi, type StandaloneEditor } from './CodeEditor';
import { RichText } from './RichText';

type Report = (result: GradeResult) => void;

async function guarded(report: Report, work: () => Promise<GradeResult>, setRunning: (value: boolean) => void) {
  setRunning(true);
  try {
    report(await work());
  } catch (error) {
    report({
      ok: false,
      reasons: ['load'],
      cases: [],
      loadError: error instanceof Error ? error.message : String(error),
    });
  } finally {
    setRunning(false);
  }
}

export function QuizExercise({ challenge, onResult }: { challenge: Extract<Challenge, { kind: 'quiz' }>; onResult: Report }) {
  const { t, pick } = useI18n();
  const [answers, setAnswers] = useState<(number | null)[]>(() => challenge.questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const [running, setRunning] = useState(false);

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        if (answers.some((answer) => answer === null)) {
          onResult({ ok: false, reasons: ['cases'], cases: [], loadError: t.quizNeed });
          return;
        }
        void guarded(
          onResult,
          async () => {
            setChecked(true);
            const cases = challenge.questions.map((question, index) => ({
              name: String(index + 1),
              pass: answers[index] === question.correctIndex,
            }));
            const ok = cases.every((item) => item.pass);
            return { ok, reasons: ok ? [] : ['cases'], cases };
          },
          setRunning,
        );
      }}
    >
      {challenge.questions.map((question, questionIndex) => (
        <fieldset key={question.prompt.en} className="question">
          <legend>
            <RichText text={pick(question.prompt)} />
          </legend>
          {question.choices.map((choice, choiceIndex) => {
            const selected = answers[questionIndex] === choiceIndex;
            const reveal = checked && (selected || choiceIndex === question.correctIndex);
            return (
              <button
                key={choice.en}
                type="button"
                className="choice"
                data-testid={`choice-${questionIndex}-${choiceIndex}`}
                aria-pressed={selected}
                data-correct={reveal ? String(choiceIndex === question.correctIndex) : undefined}
                onClick={() =>
                  setAnswers((current) => current.map((answer, index) => (index === questionIndex ? choiceIndex : answer)))
                }
              >
                <RichText text={pick(choice)} />
              </button>
            );
          })}
          {checked ? <p className="explain">{pick(question.explain)}</p> : null}
        </fieldset>
      ))}
      <button className="primary" type="submit" data-testid="quiz-submit" disabled={running}>
        {t.submitQuiz}
      </button>
    </form>
  );
}

function useSource(starter: string, extraLib: string | undefined, onResult: Report) {
  const [code, setCode] = useState(starter);
  const [running, setRunning] = useState(false);
  const editorRef = useRef<StandaloneEditor | null>(null);
  const monacoRef = useRef<MonacoApi | null>(null);
  const reportRef = useRef(onResult);
  reportRef.current = onResult;
  const runRef = useRef<() => Promise<void>>(async () => undefined);

  async function prepare(requireTypecheck: boolean | undefined, forbidAny: boolean | undefined): Promise<string | null> {
    const source = editorRef.current?.getValue() ?? code;
    if (forbidAny && usesExplicitAny(source)) {
      reportRef.current({ ok: false, reasons: ['any'], cases: [] });
      return null;
    }
    if (requireTypecheck) {
      try {
        const errors =
          editorRef.current && monacoRef.current
            ? await (async () => {
                setEditorLibs(monacoRef.current!, extraLib ?? '');
                return readTypeErrors(monacoRef.current!, editorRef.current!);
              })()
            : await typecheckSource(source, extraLib ?? '');
        if (errors.length) {
          reportRef.current({ ok: false, reasons: ['types'], cases: [], typeErrors: errors });
          return null;
        }
      } catch {
        // The behavior checks still run if the language worker is unavailable.
      }
    }
    const { transpileTs } = await import('../lib/transpile');
    return transpileTs(source);
  }

  return { code, setCode, running, setRunning, editorRef, monacoRef, reportRef, runRef, prepare };
}

function usePhone(): boolean {
  const query = '(max-width: 760px)';
  const [phone, setPhone] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setPhone(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return phone;
}

function EditorFrame({
  code,
  starter,
  extraLib,
  running,
  onChange,
  onRun,
  onReady,
}: {
  code: string;
  starter: string;
  extraLib?: string;
  running: boolean;
  onChange: (value: string) => void;
  onRun: () => void;
  onReady: (editor: StandaloneEditor, api: MonacoApi) => void;
}) {
  const { t } = useI18n();
  const phone = usePhone();
  return (
    <div className="stack">
      {phone ? <p className="note">{t.mobileEditorNote}</p> : null}
      {phone ? (
        <textarea
          className="mobile-editor"
          data-testid="mobile-editor"
          value={code}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(event) => onChange(event.target.value)}
          onFocus={(event) => {
            const field = event.currentTarget;
            window.setTimeout(() => field.scrollIntoView({ block: 'center', inline: 'nearest' }), 250);
          }}
        />
      ) : (
        <CodeEditor value={code} onChange={onChange} extraLib={extraLib} onReady={onReady} />
      )}
      <div className="row-actions">
        <button type="button" className="primary" data-testid="run-tests" disabled={running} onClick={onRun}>
          {running ? t.running : t.run}
        </button>
        <button type="button" className="ghost" onClick={() => onChange(starter)}>
          {t.resetCode}
        </button>
      </div>
    </div>
  );
}

export function CodeExercise({ challenge, onResult }: { challenge: Extract<Challenge, { kind: 'code' }>; onResult: Report }) {
  const source = useSource(challenge.starter, '', onResult);
  source.runRef.current = async () => {
    source.setRunning(true);
    try {
      const js = await source.prepare(challenge.requireTypecheck, challenge.forbidAny);
      if (js === null) return;
      source.reportRef.current(await runInSandbox({ mode: 'hidden', userJs: js, tests: challenge.tests }));
    } catch (error) {
      source.reportRef.current({
        ok: false,
        reasons: ['load'],
        cases: [],
        loadError: error instanceof Error ? error.message : String(error),
      });
    } finally {
      source.setRunning(false);
    }
  };
  return (
    <EditorFrame
      code={source.code}
      starter={challenge.starter}
      running={source.running}
      onChange={source.setCode}
      onRun={() => void source.runRef.current()}
      onReady={(editor, api) => {
        source.editorRef.current = editor;
        source.monacoRef.current = api;
        editor.addCommand(api.KeyMod.CtrlCmd | api.KeyCode.Enter, () => void source.runRef.current());
      }}
    />
  );
}

export function AuthorExercise({
  challenge,
  onResult,
}: {
  challenge: Extract<Challenge, { kind: 'author' }>;
  onResult: Report;
}) {
  const { t, pick } = useI18n();
  const source = useSource(challenge.starter, challenge.declarations, onResult);
  source.runRef.current = async () => {
    source.setRunning(true);
    try {
      const js = await source.prepare(challenge.requireTypecheck, false);
      if (js === null) return;
      source.reportRef.current(
        await runInSandbox({
          mode: 'author',
          userJs: js,
          sut: challenge.sut,
          mutants: challenge.mutants,
          minTests: challenge.minTests,
          requireSpy: challenge.requireSpy,
          requireFakeTimers: challenge.requireFakeTimers,
          minEachCases: challenge.minEachCases,
        }),
      );
    } catch (error) {
      source.reportRef.current({
        ok: false,
        reasons: ['load'],
        cases: [],
        loadError: error instanceof Error ? error.message : String(error),
      });
    } finally {
      source.setRunning(false);
    }
  };
  return (
    <div className="stack">
      <p className="note">{pick(challenge.readme)}</p>
      <h3>{t.codeUnderTest}</h3>
      <pre className="sut">
        <code>{challenge.sut.trim()}</code>
      </pre>
      <EditorFrame
        code={source.code}
        starter={challenge.starter}
        extraLib={challenge.declarations}
        running={source.running}
        onChange={source.setCode}
        onRun={() => void source.runRef.current()}
        onReady={(editor, api) => {
          source.editorRef.current = editor;
          source.monacoRef.current = api;
          editor.addCommand(api.KeyMod.CtrlCmd | api.KeyCode.Enter, () => void source.runRef.current());
        }}
      />
    </div>
  );
}

export function PomExercise({ challenge, onResult }: { challenge: Extract<Challenge, { kind: 'pom' }>; onResult: Report }) {
  const { t, pick } = useI18n();
  const source = useSource(challenge.starter, '', onResult);
  source.runRef.current = async () => {
    source.setRunning(true);
    try {
      const js = await source.prepare(challenge.requireTypecheck, challenge.forbidAny);
      if (js === null) return;
      source.reportRef.current(gradePom(js, challenge.html, challenge.methods));
    } catch (error) {
      source.reportRef.current({
        ok: false,
        reasons: ['load'],
        cases: [],
        loadError: error instanceof Error ? error.message : String(error),
      });
    } finally {
      source.setRunning(false);
    }
  };
  return (
    <div className="stack">
      <p className="note">{t.pomHelp}</p>
      <ul className="task-list">
        {challenge.methods.map((method) => (
          <li key={method.name}>
            <code>{method.name}()</code> — {pick(method.prompt)}
          </li>
        ))}
      </ul>
      <Frame html={challenge.html} />
      <EditorFrame
        code={source.code}
        starter={challenge.starter}
        running={source.running}
        onChange={source.setCode}
        onRun={() => void source.runRef.current()}
        onReady={(editor, api) => {
          source.editorRef.current = editor;
          source.monacoRef.current = api;
          editor.addCommand(api.KeyMod.CtrlCmd | api.KeyCode.Enter, () => void source.runRef.current());
        }}
      />
    </div>
  );
}

export function LocatorExercise({
  challenge,
  onResult,
}: {
  challenge: Extract<Challenge, { kind: 'locator' }>;
  onResult: Report;
}) {
  const { t, pick } = useI18n();
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    Object.fromEntries(challenge.tasks.map((task) => [task.id, ''])),
  );
  const [running, setRunning] = useState(false);
  return (
    <div className="stack">
      <Frame html={challenge.html} />
      {challenge.tasks.map((task) => (
        <label key={task.id} className="locator-task">
          <span>{pick(task.prompt)}</span>
          <span className="chips">
            {t.allowed}: {task.allowed.join(', ')}
          </span>
          <input
            value={answers[task.id] ?? ''}
            spellCheck={false}
            placeholder={t.answerPlaceholder}
            data-testid={`locator-${task.id}`}
            onChange={(event) => setAnswers((current) => ({ ...current, [task.id]: event.target.value }))}
          />
        </label>
      ))}
      <button
        type="button"
        className="primary"
        data-testid="run-tests"
        disabled={running}
        onClick={() =>
          void guarded(
            onResult,
            async () => gradeLocators(challenge.html, challenge.tasks, answers),
            setRunning,
          )
        }
      >
        {running ? t.running : t.run}
      </button>
    </div>
  );
}

export function OrderExercise({ challenge, onResult }: { challenge: Extract<Challenge, { kind: 'order' }>; onResult: Report }) {
  const { t, pick } = useI18n();
  const [steps, setSteps] = useState(() => {
    const shuffled = shuffleWithSeed(challenge.steps, challenge.id);
    if (shuffled.map((step) => step.id).join('|') === challenge.correctOrder.join('|') && shuffled.length > 1) {
      const [first, second, ...rest] = shuffled;
      return [second!, first!, ...rest];
    }
    return shuffled;
  });
  const [running, setRunning] = useState(false);

  function move(index: number, direction: -1 | 1) {
    const next = index + direction;
    if (next < 0 || next >= steps.length) return;
    setSteps((current) => {
      const copy = [...current];
      const item = copy[index]!;
      copy[index] = copy[next]!;
      copy[next] = item;
      return copy;
    });
  }

  return (
    <div className="stack">
      <p className="note">{t.orderHelp}</p>
      <ol className="order-list">
        {steps.map((step, index) => (
          <li key={step.id}>
            <RichText text={pick(step.text)} />
            <div className="row-actions">
              <button type="button" className="ghost" aria-label={t.moveUp} onClick={() => move(index, -1)}>
                ↑
              </button>
              <button type="button" className="ghost" aria-label={t.moveDown} onClick={() => move(index, 1)}>
                ↓
              </button>
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="primary"
        data-testid="run-tests"
        disabled={running}
        onClick={() =>
          void guarded(
            onResult,
            async () => {
              const actual = steps.map((step) => step.id);
              const ok = actual.every((id, index) => id === challenge.correctOrder[index]);
              return {
                ok,
                reasons: ok ? [] : ['cases'],
                cases: actual.map((id, index) => ({
                  name: String(index + 1),
                  pass: id === challenge.correctOrder[index],
                })),
              };
            },
            setRunning,
          )
        }
      >
        {running ? t.running : t.checkOrder}
      </button>
    </div>
  );
}

function Frame({ html }: { html: string }) {
  const { t } = useI18n();
  return <iframe className="preview" title={t.sutPreview} sandbox="allow-same-origin" srcDoc={html} />;
}
