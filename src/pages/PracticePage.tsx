import { useMemo, useState } from 'react';
import { useI18n } from '../game/GameContext';

type Todo = { id: number; title: string; done: boolean };
type Run = { name: string; status: 'Passed' | 'Failed'; duration: number };

const SEED_RUNS: Run[] = [
  { name: 'login.spec.ts', status: 'Passed', duration: 1.2 },
  { name: 'checkout.spec.ts', status: 'Failed', duration: 4.8 },
  { name: 'a11y.spec.ts', status: 'Passed', duration: 2.4 },
];

export function PracticePage() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [session, setSession] = useState('');
  const [loginError, setLoginError] = useState('');
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');
  const [todos, setTodos] = useState<Todo[]>([
    { id: 1, title: 'Triage nightly failure', done: false },
    { id: 2, title: 'Review trace for checkout', done: true },
  ]);
  const [sort, setSort] = useState<{ key: 'name' | 'duration'; dir: 1 | -1 }>({ key: 'name', dir: 1 });
  const nextId = useMemo(() => Math.max(...todos.map((todo) => todo.id), 2) + 1, [todos]);
  const visible = todos.filter((todo) => (filter === 'all' ? true : filter === 'done' ? todo.done : !todo.done));
  const runs = [...SEED_RUNS].sort((a, b) => (a[sort.key] > b[sort.key] ? sort.dir : -sort.dir));

  return (
    <div className="stack page">
      <h1>{t.practice}</h1>
      <p>{t.practiceIntro}</p>
      <div className="sut" data-testid="practice-root">
        <header className="sut-bar">
          <a href="#practice-main">Skip to content</a>
          <strong>Northwind QA</strong>
          <button type="button" aria-label="Settings">
            ⚙
          </button>
        </header>
        <div id="practice-main" className="sut-grid">
          <section className="sut-card" aria-labelledby="login-title">
            <h2 id="login-title">Sign in</h2>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (email.includes('@') && password.length >= 4) {
                  setSession(email);
                  setLoginError('');
                } else {
                  setSession('');
                  setLoginError(t.invalidLogin);
                }
              }}
            >
              <label htmlFor="practice-email">Email</label>
              <input id="practice-email" type="email" value={email} autoComplete="username" onChange={(event) => setEmail(event.target.value)} />
              <label htmlFor="practice-password">Password</label>
              <input id="practice-password" type="password" value={password} autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} />
              <label className="check">
                <input type="checkbox" /> {t.remember}
              </label>
              <button type="submit" data-testid="practice-login">
                Sign in
              </button>
              {session ? <p role="status">{t.signedIn(session)}</p> : null}
              {loginError ? <p role="alert">{loginError}</p> : null}
            </form>
          </section>
          <section className="sut-card" aria-labelledby="todo-title">
            <h2 id="todo-title">Todos</h2>
            <form
              className="todo-form"
              onSubmit={(event) => {
                event.preventDefault();
                const title = draft.trim();
                if (!title) return;
                setTodos((current) => [...current, { id: nextId, title, done: false }]);
                setDraft('');
              }}
            >
              <label htmlFor="todo-input">{t.todoLabel}</label>
              <input id="todo-input" value={draft} data-testid="todo-input" onChange={(event) => setDraft(event.target.value)} />
              <button type="submit" data-testid="todo-add">
                {t.add}
              </button>
            </form>
            <div className="filters" role="group" aria-label="Filter">
              {(['all', 'active', 'done'] as const).map((key) => (
                <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
                  {t[key]}
                </button>
              ))}
            </div>
            {visible.length === 0 ? <p>{t.emptyTodos}</p> : null}
            <ul className="todos">
              {visible.map((todo) => (
                <li key={todo.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={todo.done}
                      onChange={() =>
                        setTodos((current) => current.map((item) => (item.id === todo.id ? { ...item, done: !item.done } : item)))
                      }
                    />
                    <span>{todo.title}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setTodos((current) => current.filter((item) => item.id !== todo.id))}
                  >
                    {t.deleteTodo}
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section className="sut-card" aria-labelledby="runs-title">
            <h2 id="runs-title">{t.nightly}</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">
                    <button type="button" onClick={() => setSort({ key: 'name', dir: sort.dir === 1 ? -1 : 1 })}>
                      {t.colName}
                    </button>
                  </th>
                  <th scope="col">{t.colStatus}</th>
                  <th scope="col">
                    <button type="button" onClick={() => setSort({ key: 'duration', dir: sort.dir === 1 ? -1 : 1 })}>
                      {t.colDuration}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.name}>
                    <td>{run.name}</td>
                    <td>
                      <span className={run.status === 'Failed' ? 'fail' : 'pass'}>{run.status}</span>
                    </td>
                    <td>{run.duration.toFixed(1)}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </div>
  );
}
