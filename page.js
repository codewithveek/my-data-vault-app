{
  const $ = (id) => document.getElementById(id);
  const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;

  // Demo keypad. Nothing typed here is stored or sent.
  const START = 'At least 6 digits';
  let typed = '';

  const say = (text, bad) => {
    $('say').textContent = text;
    $('say').classList.toggle('no', !!bad);
  };
  const drawDots = () => {
    const n = Math.max(6, typed.length);
    $('dots').innerHTML = Array.from({ length: n }, (_, i) => `<i${i < typed.length ? ' class="on"' : ''}></i>`).join('');
  };

  // A simple illustration of the rules, for digits only.
  const tooEasy = (code) => {
    const gaps = (s) => [...s].slice(1).map((c, i) => (c - s[i] + 10) % 10);
    const same = (list) => list.every((g) => g === list[0]);
    if (new Set(code).size < 3) return 'Too easy to guess. Try another.';
    if (/^(.+)\1+$/.test(code)) return 'Too easy to guess. Try another.';
    const all = gaps(code);
    const run = all.some((_, i) => i + 3 <= all.length && same(all.slice(i, i + 3)));
    const triples = code.length % 3 === 0 && code.match(/.{3}/g).every((t) => same(gaps(t)));
    const squashed = code.replace(/(.)\1+/g, '$1');
    const pairs = squashed.length < code.length && same(gaps(squashed));
    return run || triples || pairs ? 'Too easy to guess. Try another.' : '';
  };

  const refuse = (why) => {
    say(why, true);
    typed = '';
    drawDots();
    $('dots').classList.remove('no');
    void $('dots').offsetWidth;
    $('dots').classList.add('no');
  };
  const submit = () => {
    if (typed.length < 6) return say('Use at least 6 digits.', true);
    const why = tooEasy(typed);
    if (why) return refuse(why);
    typed = '';
    $('lock').hidden = true;
    $('home').hidden = false;
    $('homeh').focus({ preventScroll: true });
  };
  const press = (key) => {
    if (key === 'ok') return submit();
    if (key === 'del') typed = typed.slice(0, -1);
    else if (typed.length < 10) typed += key;
    say(START);
    drawDots();
  };

  $('keys').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'ok'].map((k) =>
    k === 'del' ? `<button type="button" class="del" data-k="del" aria-label="Delete">${icon('back')}</button>`
    : k === 'ok' ? `<button type="button" class="ok" data-k="ok" aria-label="Confirm passcode">${icon('check')}</button>`
    : `<button type="button" data-k="${k}">${k}</button>`).join('');
  $('keys').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) press(b.dataset.k);
  });
  $('demo').addEventListener('keydown', (e) => {
    if ($('lock').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
  });
  $('relock').addEventListener('click', () => {
    $('home').hidden = true;
    $('lock').hidden = false;
    say(START);
    drawDots();
    $('keys').firstElementChild.focus({ preventScroll: true });
  });
  $('docs').innerHTML = [
    ['sky', 'person', 'National ID', 'Ada Example'],
    ['mint', 'finger', 'My NIN', '••• •••• ••••'],
    ['violet', 'card', 'Savings card', 'Example Bank'],
    ['rose', 'airplane', 'Passport', 'Ada Example'],
  ].map(([c, i, name, sub]) => `<li><i class="tile ${c}">${icon(i)}</i><span>${name}<small>${sub}</small></span></li>`).join('');
  drawDots();
}
