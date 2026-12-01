import type { Localized } from './types';
import { text } from './types';

const QUESTS: Record<string, Localized> = {
  'ts-contracts': text(
    'Първата зала на криптата. Договорът на типа е руната на вратата: грешен `null` и капанът се задейства в CI.',
    'The first hall of the crypt. The type contract is the rune on the door: a wrong `null` and the trap springs in CI.',
  ),
  'ts-fixtures': text(
    'Олтар за фикстури. Вземи само това, което ти трябва, и не оставяй споделена реликва за следващия тест.',
    'A fixture altar. Take only what you need, and do not leave a shared relic for the next test.',
  ),
  'ts-narrowing': text(
    'Мъглата `unknown`. Стесни я, преди да прочетеш `.message`, иначе заклинанието удря празнота.',
    'The `unknown` mist. Narrow it before you read `.message`, or the spell hits nothing.',
  ),
  'ts-generics': text(
    'Заклинание, което пази формата. `Pick` взема ключовете, без да разваля типа им.',
    'A spell that keeps the shape. `Pick` takes the keys without spoiling their types.',
  ),
  'ts-async': text(
    'Ритуал с няколко опита. Забравен `await` е прекъснат жест: магията тръгва и никой не чака резултата.',
    'A ritual of several attempts. A forgotten `await` is a broken gesture: the spell leaves and nobody waits for the result.',
  ),
  'ts-modules': text(
    'Библиотеката на кулата. `import type` не носи тежест в runtime. Barrel-ът може да зацикли коридорите.',
    'The tower library. `import type` carries no runtime weight. A barrel can loop the corridors.',
  ),
  'ts-utility': text(
    'Свитъци `Partial` и `&`. Patch-ът е нов пергамент, не мастило върху стария.',
    '`Partial` and `&` scrolls. A patch is a new parchment, not ink on the old one.',
  ),
  'ts-strict-bug': text(
    'Капан на strict mode. Опционалното име няма `.trim()`, докато не докажеш, че го има.',
    'A strict-mode trap. An optional name has no `.trim()` until you prove it is there.',
  ),
  'ts-result': text(
    'Две врати: успех и грешка. Discriminated union не те пуска в грешната.',
    'Two doors: success and error. A discriminated union will not let you into the wrong one.',
  ),
  'ts-guard': text(
    'Страж на портата. Predicate-ът пуска само истински `ApiUser`.',
    'The gate warden. The predicate admits only a real `ApiUser`.',
  ),
  'ts-brand': text(
    'Клеймо `usr_`. Гол низ не минава за id, колкото и да прилича.',
    'The `usr_` brand. A bare string is not an id, however much it looks like one.',
  ),
  'ts-seal': text(
    'Реликвата се копира. Който мутира оригинала, буди следващата стая.',
    'The relic is copied. Whoever mutates the original wakes the next room.',
  ),
  'ts-read-env': text(
    'Оракул след await. Първо чакаш отговора, после четеш `env`.',
    'An oracle after await. You wait for the answer, then you read `env`.',
  ),
  'ts-satisfies': text(
    '`satisfies` е истинска проверка. `as` е илюзия, която компилаторът приема.',
    '`satisfies` is a real check. `as` is an illusion the compiler accepts.',
  ),
  'pw-locators': text(
    'Първият коридор на крепостта. Ролята и името са картата, не CSS класът.',
    'The first corridor of the keep. Role and name are the map, not the CSS class.',
  ),
  'pw-autowait': text(
    'Не спи в коридора. Auto-wait чака вратата да стане проходима.',
    'Do not sleep in the corridor. Auto-wait waits until the door is passable.',
  ),
  'pw-steps': text(
    'Редът на ритуала: вход, полета, действие, доказателство.',
    'The order of the ritual: enter, fields, action, proof.',
  ),
  'pw-fixtures': text(
    'Всяка стая има свой context. Споделена сесия е проклятие между тестове.',
    'Each room has its own context. A shared session is a curse between tests.',
  ),
  'pw-pom': text(
    'Тънък page object е именувано оръжие. Assertion-ът остава в приключението.',
    'A thin page object is a named weapon. The assertion stays in the adventure.',
  ),
  'pw-api': text(
    'Съкровището зад API-то не е статус 200. Тялото трябва да издържи договора.',
    'The treasure behind the API is not status 200. The body has to survive the contract.',
  ),
  'pw-route': text(
    '`page.route` е илюзорна стена. Забравен await и стената пада твърде късно.',
    '`page.route` is an illusory wall. A missing await and the wall drops too late.',
  ),
  'pw-trace': text(
    'Дневникът на падналия run. Trace-ът показва коридора, не заменя капана.',
    'The journal of a failed run. A trace shows the corridor; it does not replace the trap.',
  ),
  'pw-parallel': text(
    'Няколко герои в една съкровищница. Уникални данни, или се избиват.',
    'Several heroes in one vault. Unique data, or they cut each other down.',
  ),
  'pw-flake': text(
    'Нестабилното чудовище. `waitForTimeout` и `.first()` са фалшиви победи.',
    'The unstable creature. `waitForTimeout` and `.first()` are false victories.',
  ),
  'pw-actions': text(
    '`fill` е чист удар. `force: true` е удар през щит, който не бива да минава.',
    '`fill` is a clean strike. `force: true` is a blow through a shield that should not pass.',
  ),
  'pw-assertions': text(
    'Web-first assertion е зар, който се хвърля отново, докато светът не се съгласи.',
    'A web-first assertion is a die rolled again until the world agrees.',
  ),
  'pw-chain': text(
    'Първо реда, после баджа. Обхватът е разлика между съкровище и капан.',
    'The row first, then the badge. Scope is the difference between treasure and a trap.',
  ),
  'pw-dialog': text(
    'Потвърждението изскача в мига на удара. Слушателят трябва да е вече там.',
    'The confirmation pops at the moment of the strike. The listener has to be there already.',
  ),
  'pw-frames': text(
    'Врата в друга врата. Бутонът в iframe не съществува за локатор върху page.',
    'A door inside a door. A button in an iframe does not exist for a locator on the page.',
  ),
};

export function questBlurb(id: string, title: Localized, trackId: string): Localized {
  const known = QUESTS[id];
  if (known) return known;
  if (trackId === 'typescript' || trackId === 'playwright') {
    return text(`Квест: ${title.bg}.`, `Quest: ${title.en}.`);
  }
  return text(
    `Страничен квест: ${title.bg}. Знанието е плячката.`,
    `Side quest: ${title.en}. The knowledge is the loot.`,
  );
}
