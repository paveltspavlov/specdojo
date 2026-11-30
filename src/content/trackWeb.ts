import { SUT_HTML } from './fixtures';
import type { Challenge } from './types';
import { text } from './types';

export const webChallenges: Challenge[] = [
  {
    id: 'web-dom',
    trackId: 'web',
    order: 1,
    xp: 80,
    kind: 'quiz',
    tags: [],
    title: text('DOM, който тестът вижда', 'The DOM a test can see'),
    lesson: text(
      `Selenium и Playwright не четат React state. Четат DOM. Ако стойността не е в input, в текста или в атрибут, локаторът не може да я докаже.

\`textContent\` е суровият текст, независим от CSS. \`innerText\` зависи от layout и пропуска \`display: none\`. За стабилни проверки предпочитай достъпното име (role + name), не шрифта.

Клик върху \`<button type="submit">\` вдига \`click\` и после \`submit\` на формата. Стойността на полето живее в DOM property-то \`value\`, не в cookie и не в цвета на бутона.`,
      `Selenium and Playwright do not read React state. They read the DOM. If a value is not in an input, in text, or in an attribute, a locator cannot prove it.

\`textContent\` is the raw text and does not depend on CSS. \`innerText\` depends on layout and skips \`display: none\`. For stable checks, prefer the accessible name (role + name), not the font.

A click on \`<button type="submit">\` fires \`click\` and then the form's \`submit\`. A field's value lives on the DOM \`value\` property, not in a cookie and not in the button color.`,
    ),
    hints: [
      text('`textContent` не зависи от това дали CSS е скрил елемента.', '`textContent` does not depend on whether CSS hid the element.'),
      text('Търси контролата през accessibility tree-то, не през поредното div.', 'Look up the control through the accessibility tree, not the nth div.'),
    ],
    questions: [
      {
        prompt: text('Кое четене на текст е по-стабилно за тест?', 'Which text read is more stable for a test?'),
        choices: [
          text('`textContent`, защото не зависи от layout така, както `innerText`.', '`textContent`, because it does not depend on layout the way `innerText` does.'),
          text('`innerText`, защото пуска анимации.', '`innerText`, because it runs animations.'),
          text('Нито едно не чете DOM.', 'Neither one reads the DOM.'),
          text('`textContent` изпълнява скриптове.', '`textContent` executes scripts.'),
        ],
        correctIndex: 0,
        explain: text(
          '`innerText` може да се размине между headless и headed, ако видимостта зависи от CSS. Достъпното име е още по-добрият договор.',
          '`innerText` can disagree between headless and headed when visibility depends on CSS. The accessible name is an even better contract.',
        ),
      },
      {
        prompt: text('Къде търсиш първо бутона Submit?', 'Where do you look first for the Submit control?'),
        choices: [
          text('В accessibility tree-то: role и име.', 'In the accessibility tree: role and name.'),
          text('В n-тото div под body.', 'In the nth div under body.'),
          text('В хеширан CSS клас от build-а.', 'In a hashed CSS class from the build.'),
          text('В цвета от inline style.', 'In the inline style color.'),
        ],
        correctIndex: 0,
        explain: text(
          'Role и име са договорът с потребителя. Класът е детайл на реализацията и се сменя при всеки CSS modules build.',
          'Role and name are the contract with the user. The class is an implementation detail and changes on every CSS modules build.',
        ),
      },
      {
        prompt: text('Къде живее стойността на полето, която тестът може да прочете?', 'Where does the field value a test can read live?'),
        choices: [
          text('В DOM property-то `value` на input-а, след като UI я е рендерирал там.', 'On the input DOM `value` property, after the UI has rendered it there.'),
          text('Само в cookie.', 'Only in a cookie.'),
          text('Само в CSS файла.', 'Only in the CSS file.'),
          text('В HTTP статус кода.', 'In the HTTP status code.'),
        ],
        correctIndex: 0,
        explain: text(
          'Скрит React state без отражение в DOM е невидим за Playwright. Това е и причината някои бъгове да се виждат само през UI.',
          'Hidden React state with no DOM reflection is invisible to Playwright. That is also why some bugs only show up through the UI.',
        ),
      },
    ],
  },
  {
    id: 'web-locator-login',
    trackId: 'web',
    order: 2,
    xp: 120,
    kind: 'locator',
    tags: [],
    title: text('Локатори към формата', 'Locators for the form'),
    lesson: text(
      `Отдолу е статичен кадър на Northwind QA. Същият продукт е и на тренировъчната страница, но тук проверката е детерминирана.

Предпочитай договор, който потребителят вижда:

- \`page.getByLabel('Email')\` за поле с \`<label for>\`
- \`page.getByRole('button', { name: 'Sign in' })\` за бутона
- \`page.getByRole('checkbox', { name: 'Remember me' })\` за кутийката в label

Низът в \`name\` е подниз без значение на регистъра, както в Playwright. \`{ exact: true }\` иска пълно съвпадение. Върни само локатора, без \`.click()\`.

CSS като \`.primary\` минава днес и пада при следващия редизайн. За бутона този кадър приема само role.`,
      `Below is a static frame of Northwind QA. The same product is on the practice page, but the check here is deterministic.

Prefer the contract the user can see:

- \`page.getByLabel('Email')\` for a field with \`<label for>\`
- \`page.getByRole('button', { name: 'Sign in' })\` for the button
- \`page.getByRole('checkbox', { name: 'Remember me' })\` for the checkbox inside its label

A string \`name\` is a case-insensitive substring, as in Playwright. \`{ exact: true }\` demands a full match. Return only the locator, without \`.click()\`.

CSS such as \`.primary\` passes today and fails on the next redesign. For the button this frame accepts only a role.`,
    ),
    hints: [
      text("Email има `<label for=\"email\">`. `page.getByLabel('Email')` стига.", "Email has `<label for=\"email\">`. `page.getByLabel('Email')` is enough."),
      text("Бутонът е `page.getByRole('button', { name: 'Sign in' })`.", "The button is `page.getByRole('button', { name: 'Sign in' })`."),
    ],
    html: SUT_HTML,
    tasks: [
      {
        id: 'email',
        prompt: text('Полето Email.', 'The Email field.'),
        target: '#email',
        allowed: ['label', 'role', 'placeholder'],
      },
      {
        id: 'password',
        prompt: text('Полето Password.', 'The Password field.'),
        target: '#password',
        allowed: ['label', 'role'],
      },
      {
        id: 'sign-in',
        prompt: text('Бутонът Sign in. Само getByRole.', 'The Sign in button. getByRole only.'),
        target: '[data-testid="login-submit"]',
        allowed: ['role'],
      },
      {
        id: 'remember',
        prompt: text('Чекбоксът Remember me.', 'The Remember me checkbox.'),
        target: '#remember',
        allowed: ['role', 'label'],
      },
    ],
    solution: {
      email: "page.getByLabel('Email')",
      password: "page.getByLabel('Password')",
      'sign-in': "page.getByRole('button', { name: 'Sign in' })",
      remember: "page.getByRole('checkbox', { name: 'Remember me' })",
    },
  },
  {
    id: 'web-locator-table',
    trackId: 'web',
    order: 3,
    xp: 120,
    kind: 'locator',
    tags: [],
    title: text('Ред, колона, статус', 'Row, column, status'),
    lesson: text(
      `Таблицата е класически капан. \`table tr:nth-child(2)\` се чупи, когато сортирането се смени. Редът има достъпно име от клетките си, затова \`getByRole('row', { name: 'checkout.spec.ts' })\` сочи историята, не позиция.

\`getByRole('columnheader', { name: 'Status' })\` сочи \`<th>\`, не която и да е дума Status в страницата.

Баджът Failed е \`<span>\` без role. Тук \`getByText('Failed', { exact: true })\` е честният локатор. \`exact\` трябва, ако „Failed“ е подниз на по-дълъг текст. В този кадър е единствен, но навикът остава.

Ако локаторът удари два елемента, проверката не минава. Playwright в същия случай хвърля strict mode violation.`,
      `A table is a classic trap. \`table tr:nth-child(2)\` breaks when the sort changes. A row's accessible name comes from its cells, so \`getByRole('row', { name: 'checkout.spec.ts' })\` points at the story, not the position.

\`getByRole('columnheader', { name: 'Status' })\` points at the \`<th>\`, not at whatever other word Status appears on the page.

The Failed badge is a \`<span>\` with no role. Here \`getByText('Failed', { exact: true })\` is the honest locator. \`exact\` matters when "Failed" is a substring of a longer text. It is unique in this frame, but the habit stays.

If the locator hits two elements, the check does not pass. Playwright throws a strict mode violation in that same situation.`,
    ),
    hints: [
      text("Баджът: `page.getByText('Failed', { exact: true })`.", "The badge: `page.getByText('Failed', { exact: true })`."),
      text("Редът: `page.getByRole('row', { name: 'checkout.spec.ts' })`.", "The row: `page.getByRole('row', { name: 'checkout.spec.ts' })`."),
    ],
    html: SUT_HTML,
    tasks: [
      {
        id: 'failed',
        prompt: text('Баджът Failed.', 'The Failed badge.'),
        target: 'span.fail',
        allowed: ['text'],
      },
      {
        id: 'row',
        prompt: text('Редът на checkout.spec.ts.', 'The checkout.spec.ts row.'),
        target: '#run-checkout',
        allowed: ['role'],
      },
      {
        id: 'status',
        prompt: text('Заглавието на колоната Status.', 'The Status column header.'),
        target: '#status-col',
        allowed: ['role'],
      },
    ],
    solution: {
      failed: "page.getByText('Failed', { exact: true })",
      row: "page.getByRole('row', { name: 'checkout.spec.ts' })",
      status: "page.getByRole('columnheader', { name: 'Status' })",
    },
  },
  {
    id: 'web-brittle',
    trackId: 'web',
    order: 4,
    xp: 90,
    kind: 'quiz',
    tags: [],
    title: text('Крехък селектор', 'A brittle selector'),
    lesson: text(
      `Крехкият селектор минава в деня, в който е написан, и пада когато дизайнерът смени utility клас. \`Login_submit__x9f2a\` от CSS modules е хеш, не договор.

\`data-testid\` е договор, когато екипът го пази нарочно: икона без име, или текст който се превежда и не е стабилен. Не е заместител на \`getByRole\` за бутон с видим надпис.

\`body > main > section > form > button\` се чупи от един обвиващ \`div\`. Ролята и името остават.`,
      `A brittle selector passes the day it is written and fails when a designer changes a utility class. \`Login_submit__x9f2a\` from CSS modules is a hash, not a contract.

\`data-testid\` is a contract when the team keeps it on purpose: an icon with no name, or text that is translated and not stable. It is not a replacement for \`getByRole\` on a button with a visible label.

\`body > main > section > form > button\` breaks when someone adds a wrapping \`div\`. The role and the name stay.`,
    ),
    hints: [
      text('Устойчивото е role + видимото име.', 'The resilient choice is role plus the visible name.'),
      text('Хеширан клас от CSS modules не е публичен API.', 'A hashed CSS modules class is not a public API.'),
    ],
    questions: [
      {
        prompt: text(
          'Кой локатор е най-устойчив за този бутон?\n\n```html\n<button class="btn btn-primary mt-4" data-testid="login-submit">Sign in</button>\n```',
          'Which locator is the most resilient for this button?\n\n```html\n<button class="btn btn-primary mt-4" data-testid="login-submit">Sign in</button>\n```',
        ),
        choices: [
          text('`.mt-4`', '`.mt-4`'),
          text('`button.btn-primary`', '`button.btn-primary`'),
          text("`page.getByRole('button', { name: 'Sign in' })`", "`page.getByRole('button', { name: 'Sign in' })`"),
          text('`body > main > section > form > button`', '`body > main > section > form > button`'),
        ],
        correctIndex: 2,
        explain: text(
          'Класът `mt-4` е margin. Пътят от body е структура. Името на бутона е това, което човекът натиска.',
          'The `mt-4` class is margin. The path from body is structure. The button name is what a person presses.',
        ),
      },
      {
        prompt: text(
          'Клас `Login_submit__x9f2a` се сменя на всеки build. Защо тестовете с него падат?',
          'The class `Login_submit__x9f2a` changes every build. Why do tests that use it fail?',
        ),
        choices: [
          text('Класът е генериран детайл, не договор.', 'The class is a generated detail, not a contract.'),
          text('Браузърът маха getByRole.', 'The browser removes getByRole.'),
          text('Сървърът връща 404.', 'The server returns 404.'),
          text('Snapshot-ите игнорират класове.', 'Snapshots ignore class names.'),
        ],
        correctIndex: 0,
        explain: text(
          'Ако продуктът не обещава класа, тестът не бива да го изисква. Договорът е роля, име или уговорен test id.',
          'If the product does not promise the class, the test should not require it. The contract is a role, a name, or an agreed test id.',
        ),
      },
      {
        prompt: text('Кога `data-testid` е уместен?', 'When is `data-testid` appropriate?'),
        choices: [
          text('Няма достъпно име или то е нестабилно, и екипът приема id-то като договор.', 'There is no accessible name, or it is unstable, and the team accepts the id as a contract.'),
          text('На мястото на всеки getByRole.', 'In place of every getByRole.'),
          text('Само за production analytics.', 'Only for production analytics.'),
          text('За CSS стилове.', 'For CSS styles.'),
        ],
        correctIndex: 0,
        explain: text(
          'Test id е резервен договор. Ако бутонът има видим текст, ролята е по-близо до потребителя и до axe.',
          'A test id is a backup contract. If the button has visible text, the role is closer to the user and to axe.',
        ),
      },
    ],
  },
  {
    id: 'web-http',
    trackId: 'web',
    order: 5,
    xp: 80,
    kind: 'quiz',
    tags: [],
    title: text('HTTP за API тестове', 'HTTP for API tests'),
    lesson: text(
      `API тестът, който retry-ва сляпо, може да създаде втора поръчка. \`GET\`, \`HEAD\` и \`OPTIONS\` са safe. \`PUT\` и \`DELETE\` са идемпотентни, ако сървърът го спазва. \`POST\` по подразбиране не е.

\`PUT\` замества ресурса. \`PATCH\` праща частично изменение. Разликата е в контракта, не в това кой глагол „е за тестове“.

JSON тяло върви с \`Content-Type: application/json\`. Без хедъра много сървъри четат празен обект и връщат 400, който тестът бърка с бизнес грешка.`,
      `An API test that retries blindly can create a second order. \`GET\`, \`HEAD\`, and \`OPTIONS\` are safe. \`PUT\` and \`DELETE\` are idempotent when the server actually keeps that promise. \`POST\` is not, by default.

\`PUT\` replaces the resource. \`PATCH\` sends a partial change. The difference is the contract, not which verb is "for tests".

A JSON body travels with \`Content-Type: application/json\`. Without the header many servers read an empty object and return 400, which the test then mistakes for a business error.`,
    ),
    hints: [
      text('POST не е идемпотентен по подразбиране.', 'POST is not idempotent by default.'),
      text('PUT замества, PATCH променя частично.', 'PUT replaces, PATCH changes partially.'),
    ],
    questions: [
      {
        prompt: text(
          'Клиентът retry-ва след timeout и се появява втора поръчка. Кой метод е най-вероятният?',
          'The client retries after a timeout and a second order appears. Which method is the most likely?',
        ),
        choices: [
          text('POST', 'POST'),
          text('GET', 'GET'),
          text('HEAD', 'HEAD'),
          text('OPTIONS', 'OPTIONS'),
        ],
        correctIndex: 0,
        explain: text(
          'POST създава. Повторен POST без ключ за идемпотентност (Idempotency-Key) е втора поръчка.',
          'POST creates. A repeated POST without an idempotency key is a second order.',
        ),
      },
      {
        prompt: text('Каква е разликата между PUT и PATCH?', 'What is the difference between PUT and PATCH?'),
        choices: [
          text('PUT замества ресурса, PATCH прилага частична промяна.', 'PUT replaces the resource, PATCH applies a partial change.'),
          text('Те са едно и също.', 'They are the same thing.'),
          text('PATCH трие ресурса.', 'PATCH deletes the resource.'),
          text('PUT съществува само в тестове.', 'PUT exists only in tests.'),
        ],
        correctIndex: 0,
        explain: text(
          'Тестът на PUT трябва да провери, че липсващите полета са махнати, не че са останали. При PATCH е обратното.',
          'A PUT test should check that omitted fields are gone, not left in place. PATCH is the opposite.',
        ),
      },
      {
        prompt: text('Как най-често изглежда JSON заявка?', 'What does a JSON request usually look like?'),
        choices: [
          text('`Content-Type: application/json` и JSON тяло.', '`Content-Type: application/json` and a JSON body.'),
          text('Screenshot на екрана.', 'A screenshot of the screen.'),
          text('CSS файл.', 'A CSS file.'),
          text('Cookie с име `method`.', 'A cookie named `method`.'),
        ],
        correctIndex: 0,
        explain: text(
          'В Playwright `request.post(url, { data: payload })` слага JSON хедъра вместо теб. В ръчен `fetch` хедърът е твой.',
          'In Playwright `request.post(url, { data: payload })` sets the JSON header for you. With a manual `fetch`, the header is yours.',
        ),
      },
    ],
  },
  {
    id: 'web-status',
    trackId: 'web',
    order: 6,
    xp: 100,
    sprintSeconds: 120,
    kind: 'quiz',
    tags: [],
    title: text('Статус кодове по гайд', 'Status codes from the guide'),
    lesson: text(
      `Този отбор е написал гайд и тестовете следват него, не „как обикновено правят други“. Валидацията е 400. 422 го ползват други API-та; тук не.

401 значи „не си удостоверен“: няма сесия. 403 значи „удостоверен си, но нямаш право“. Да смениш 403 с 404, за да криеш ресурс, е продуктно решение и трябва да е в гайда, иначе тестът и клиента се разминават.

409 е конфликт: потребителят вече съществува. 201 е създаване. 204 е успех без тяло, често след DELETE. 500 не е валидация — това е бъг на сървъра и не се „очаква“ в щастлив контрактен тест.`,
      `This team wrote a guide, and the tests follow that guide, not "what other APIs usually do". Validation is 400. Other APIs use 422; this one does not.

401 means "you are not authenticated": no session. 403 means "you are authenticated, but not allowed". Replacing 403 with 404 to hide a resource is a product decision and belongs in the guide, otherwise the test and the client drift apart.

409 is a conflict: the user already exists. 201 is creation. 204 is success with no body, often after DELETE. 500 is not validation — it is a server bug and is not "expected" in a happy contract test.`,
    ),
    hints: [
      text('Без сесия: 401. Със сесия, но без право: 403.', 'No session: 401. A session without permission: 403.'),
      text('Гайдът казва 400 за валидация и 409 за вече съществуващ потребител.', 'The guide says 400 for validation and 409 for a user that already exists.'),
    ],
    questions: [
      {
        prompt: text(
          'Валиден JSON, но email-ът не минава валидацията. Гайдът казва 400 за това. Кой код?',
          'Valid JSON, but the email fails validation. The guide says 400 for that. Which code?',
        ),
        choices: [text('200', '200'), text('301', '301'), text('400', '400'), text('500', '500')],
        correctIndex: 2,
        explain: text(
          '500 би скрил клиентска грешка като инцидент. 200 с `{ ok: false }` чупи гайда на този отбор.',
          '500 would hide a client error as an incident. 200 with `{ ok: false }` breaks this team’s guide.',
        ),
      },
      {
        prompt: text(
          'Има сесия, но потребителят няма право да изтрие проекта.',
          'There is a session, but the user is not allowed to delete the project.',
        ),
        choices: [text('401', '401'), text('403', '403'), text('404', '404'), text('200', '200')],
        correctIndex: 1,
        explain: text(
          '401 би накарал клиента да прати потребителя към login, въпреки че сесията е валидна.',
          '401 would send the user to login even though the session is valid.',
        ),
      },
      {
        prompt: text('Няма session cookie, маршрутът е защитен.', 'There is no session cookie and the route is protected.'),
        choices: [text('401', '401'), text('403', '403'), text('204', '204'), text('302 към същия URL', '302 to the same URL')],
        correctIndex: 0,
        explain: text(
          'Без идентичност сървърът не може да говори за права. Това е 401.',
          'Without an identity the server cannot talk about permissions. That is 401.',
        ),
      },
      {
        prompt: text(
          'Създаване на потребител, който вече съществува. Гайдът казва конфликт.',
          'Creating a user that already exists. The guide calls that a conflict.',
        ),
        choices: [text('201', '201'), text('409', '409'), text('204', '204'), text('302', '302')],
        correctIndex: 1,
        explain: text(
          '201 би казал на клиента, че новият запис е създаден. 409 казва да не го брои втори път.',
          '201 would tell the client a new record was created. 409 says not to count it twice.',
        ),
      },
    ],
  },
  {
    id: 'web-storage',
    trackId: 'web',
    order: 7,
    xp: 80,
    kind: 'quiz',
    tags: [],
    title: text('Cookie, localStorage, sessionStorage', 'Cookie, localStorage, sessionStorage'),
    lesson: text(
      `Cookie-то се праща към съвпадащия origin на следващите HTTP заявки, според \`Path\`, \`Domain\`, \`Secure\`, \`SameSite\`. \`localStorage\` не се праща никъде само. \`sessionStorage\` умира със затварянето на таба и също не пътува в хедърите.

\`HttpOnly\` скрива cookie-то от \`document.cookie\`. Браузърът пак го праща. Playwright го вижда през \`context.cookies()\`, не през \`page.evaluate(() => document.cookie)\`.

Тест, който пази токен в \`localStorage\` и очаква сървърът да го получи, проверява грешния канал. Сървърът вижда \`Authorization\` или cookie.`,
      `A cookie is sent to the matching origin on later HTTP requests, subject to \`Path\`, \`Domain\`, \`Secure\`, and \`SameSite\`. \`localStorage\` is not sent anywhere by itself. \`sessionStorage\` dies when the tab closes and does not travel in headers either.

\`HttpOnly\` hides the cookie from \`document.cookie\`. The browser still sends it. Playwright sees it through \`context.cookies()\`, not through \`page.evaluate(() => document.cookie)\`.

A test that stores a token in \`localStorage\` and expects the server to receive it is checking the wrong channel. The server sees \`Authorization\` or a cookie.`,
    ),
    hints: [
      text('Само cookie-то пътува автоматично с заявката.', 'Only the cookie travels automatically with the request.'),
      text('HttpOnly крие cookie-то от JavaScript, не от браузъра.', 'HttpOnly hides the cookie from JavaScript, not from the browser.'),
    ],
    questions: [
      {
        prompt: text('Кое се праща автоматично към съвпадащия origin при следваща заявка?', 'Which one is sent automatically to the matching origin on the next request?'),
        choices: [
          text('Cookie (според флаговете)', 'A cookie (subject to its flags)'),
          text('localStorage', 'localStorage'),
          text('sessionStorage', 'sessionStorage'),
          text('IndexedDB', 'IndexedDB'),
        ],
        correctIndex: 0,
        explain: text(
          'localStorage е само за скриптовете на страницата. Сървърът не го вижда, докато JS не го копира в хедър.',
          'localStorage is only for the page scripts. The server does not see it unless JS copies it into a header.',
        ),
      },
      {
        prompt: text('Кое умира при затваряне на таба (по спецификация на сесията на страницата)?', 'Which one dies when the tab closes (for that page session)?'),
        choices: [
          text('sessionStorage', 'sessionStorage'),
          text('localStorage', 'localStorage'),
          text('Cookie с далечен Expires', 'A cookie with a far Expires'),
          text('Базата на сървъра', 'The server database'),
        ],
        correctIndex: 0,
        explain: text(
          'Нов таб не вижда чуждия sessionStorage. localStorage е споделен между табовете на същия origin.',
          'A new tab does not see another tab’s sessionStorage. localStorage is shared across tabs of the same origin.',
        ),
      },
      {
        prompt: text('Какво означава `HttpOnly`?', 'What does `HttpOnly` mean?'),
        choices: [
          text('JavaScript на страницата не може да прочете cookie-то, но то се праща със заявките.', 'Page JavaScript cannot read the cookie, but it is still sent with requests.'),
          text('Cookie-то се пази в localStorage.', 'The cookie is stored in localStorage.'),
          text('Cookie-то е test id.', 'The cookie is a test id.'),
          text('Playwright не може да го види в cookie jar-а на контекста.', 'Playwright cannot see it in the context cookie jar.'),
        ],
        correctIndex: 0,
        explain: text(
          '`document.cookie` мълчи. `context.cookies()` в Playwright все пак връща HttpOnly бисквитките.',
          '`document.cookie` stays quiet. Playwright `context.cookies()` still returns HttpOnly cookies.',
        ),
      },
    ],
  },
  {
    id: 'web-a11y-locator',
    trackId: 'web',
    order: 8,
    xp: 120,
    kind: 'locator',
    tags: [],
    title: text('Име, което axe би поискал', 'A name axe would ask for'),
    lesson: text(
      `В кадъра има и здрав, и счупен контрол. Бутонът с \`aria-label="Settings"\` има достъпно име. Съседът му е само ⚙ и axe ще вдигне \`button-name\`.

Локаторът към здравия бутон е \`getByRole('button', { name: 'Settings' })\`. Ако ползваш \`.first()\` върху всички бутони, тестът минава върху счупения продукт и не пази договора.

Полето с placeholder \`Work email\` няма label. \`getByPlaceholder\` го намира, но това е компромис: тестът може да върви, докато ти опишеш бъга. Не превръщай placeholder-а в единствената стратегия за полета, които имат истински label.

Линкът „Skip to content“ е \`getByRole('link', { name: 'Skip to content' })\`. Той е част от достъпността, не декорация.`,
      `The frame has both a healthy control and a broken one. The button with \`aria-label="Settings"\` has an accessible name. Its neighbor is only ⚙, and axe will raise \`button-name\`.

The locator for the healthy button is \`getByRole('button', { name: 'Settings' })\`. If you use \`.first()\` on every button, the test passes against the broken product and does not protect the contract.

The field with placeholder \`Work email\` has no label. \`getByPlaceholder\` finds it, but that is a compromise: the test can run while you file the bug. Do not make placeholder the only strategy for fields that have a real label.

The "Skip to content" link is \`getByRole('link', { name: 'Skip to content' })\`. It is part of accessibility, not decoration.`,
    ),
    hints: [
      text("`page.getByRole('button', { name: 'Settings' })` не уцелва голия ⚙.", "`page.getByRole('button', { name: 'Settings' })` does not hit the bare ⚙."),
      text("Полето без label е `page.getByPlaceholder('Work email')`.", "The unlabeled field is `page.getByPlaceholder('Work email')`."),
    ],
    html: SUT_HTML,
    tasks: [
      {
        id: 'settings',
        prompt: text('Бутонът Settings, не голата икона.', 'The Settings button, not the bare icon.'),
        target: '#settings',
        allowed: ['role'],
      },
      {
        id: 'work-email',
        prompt: text('Полето без label, само с placeholder Work email.', 'The unlabeled field, placeholder Work email only.'),
        target: '#work-email',
        allowed: ['placeholder'],
      },
      {
        id: 'skip',
        prompt: text('Линкът Skip to content.', 'The Skip to content link.'),
        target: 'a[href="#main"]',
        allowed: ['role'],
      },
    ],
    solution: {
      settings: "page.getByRole('button', { name: 'Settings' })",
      'work-email': "page.getByPlaceholder('Work email')",
      skip: "page.getByRole('link', { name: 'Skip to content' })",
    },
  },
  {
    id: 'web-rest-order',
    trackId: 'web',
    order: 9,
    xp: 90,
    kind: 'order',
    tags: [],
    title: text('Редът на един REST тест', 'The order of one REST test'),
    lesson: text(
      `Добрият API тест има сюжет, не купчина несвързани заявки. Първо уникален payload, после създаване, после четене на същото id, после изтриване, после доказателство, че го няма.

Ако GET-неш преди POST, id-то още не съществува и 404 не значи нищо. Ако не провериш повторния GET след DELETE, тестът не доказва, че триенето е станало.

Подредете стъпките отгоре надолу, както бихте ги написали в \`test()\`.`,
      `A good API test has a plot, not a pile of unrelated requests. First a unique payload, then create, then read the same id, then delete, then proof that it is gone.

If you GET before POST, the id does not exist yet and a 404 means nothing. If you skip the second GET after DELETE, the test does not prove the delete happened.

Put the steps in the order you would write them inside \`test()\`.`,
    ),
    hints: [
      text('Първо arrange на payload, после POST.', 'Arrange the payload first, then POST.'),
      text('Повторният GET е след DELETE и очаква 404.', 'The second GET comes after DELETE and expects 404.'),
    ],
    steps: [
      { id: 'arrange', text: text('Arrange: уникален payload за todo.', 'Arrange: a unique todo payload.') },
      { id: 'post', text: text('POST /todos и провери 201 плюс id.', 'POST /todos and assert 201 plus an id.') },
      { id: 'get', text: text('GET /todos/:id и сравни тялото с payload-а.', 'GET /todos/:id and compare the body to the payload.') },
      { id: 'delete', text: text('DELETE /todos/:id и провери 204.', 'DELETE /todos/:id and assert 204.') },
      { id: 'gone', text: text('GET отново същото id и провери 404.', 'GET the same id again and assert 404.') },
    ],
    correctOrder: ['arrange', 'post', 'get', 'delete', 'gone'],
  },
];
