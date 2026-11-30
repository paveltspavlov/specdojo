const STYLE = `
:root { color-scheme: light; }
body { margin: 0; font-family: "Segoe UI", sans-serif; background: #eef2f4; color: #17202a; }
.bar { display: flex; gap: 12px; align-items: center; padding: 12px 16px; background: #12352c; color: white; }
.bar a { color: #d8fff2; }
.wrap { padding: 16px; display: grid; gap: 16px; }
.card { background: white; border-radius: 12px; padding: 16px; box-shadow: 0 8px 24px rgba(16, 24, 32, 0.06); }
form { display: grid; gap: 8px; max-width: 420px; }
label { font-weight: 650; font-size: 14px; }
input[type="email"], input[type="password"], input[type="text"] { padding: 8px 10px; border: 1px solid #c9d3dc; border-radius: 8px; }
button { font: inherit; }
.primary { background: #146c54; color: white; border: 0; border-radius: 8px; padding: 8px 12px; width: fit-content; }
.icon { background: transparent; color: inherit; border: 0; font-size: 18px; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 8px; border-bottom: 1px solid #e6ecf1; }
.fail { color: #9f1239; font-weight: 700; }
.pass { color: #047857; font-weight: 700; }
.alert { color: #9f1239; margin: 0; }
.remember { font-weight: 500; }
`;

export const SUT_HTML = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><style>${STYLE}</style></head>
<body>
  <header class="bar">
    <a href="#main">Skip to content</a>
    <strong>Northwind QA</strong>
    <button type="button" id="settings" class="icon" aria-label="Settings">⚙</button>
    <button type="button" id="bad-gear" class="icon">⚙</button>
  </header>
  <main id="main" class="wrap">
    <section class="card" aria-labelledby="login-title">
      <h2 id="login-title">Sign in</h2>
      <form id="login-form">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" placeholder="qa@example.com" />
        <label for="password">Password</label>
        <input id="password" name="password" type="password" />
        <label class="remember"><input id="remember" type="checkbox" /> Remember me</label>
        <button class="primary" type="submit" data-testid="login-submit">Sign in</button>
        <p id="login-error" class="alert" role="alert">Invalid email or password</p>
        <input id="work-email" type="text" placeholder="Work email" />
      </form>
    </section>
    <section class="card">
      <h2>Nightly runs</h2>
      <table>
        <caption>Nightly runs</caption>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col" id="status-col">Status</th>
            <th scope="col">Duration</th>
          </tr>
        </thead>
        <tbody>
          <tr id="run-login">
            <td>login.spec.ts</td>
            <td><span class="badge pass">Passed</span></td>
            <td>1.2s</td>
          </tr>
          <tr id="run-checkout">
            <td>checkout.spec.ts</td>
            <td><span class="badge fail">Failed</span></td>
            <td>4.8s</td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</body>
</html>`;
