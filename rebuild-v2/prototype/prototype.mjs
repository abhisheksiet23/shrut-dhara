const main = document.querySelector('main');
const navigation = document.querySelector('.nav');
const orientation = document.querySelector('#orientation');
const links = [['read', 'Read'], ['browse', 'Browse'], ['listen', 'Listen'], ['bookmarks', 'Bookmarks'], ['settings', 'Settings']];
let reading = 0;
let marks = new Set();
let active = 'read';
let preview = null;
let restoreAttempt = 0;
let enlarged = false;

const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

try {
  const response = await fetch('/input/book.json');
  if (!response.ok) {
    throw new Error('Source unavailable');
  }
  initialize(await response.json());
} catch {
  main.innerHTML = '<div class="page"><h1>The source book could not load</h1><p><a href="./">Try again</a></p></div>';
}

function initialize(book) {
  const records = book.chapters.flatMap(chapter => chapter.sections.flatMap(section =>
    section.units.map(unit => ({ chapter, section, unit }))
  ));
  document.querySelector('#book-title').textContent = book.title;

  function reference(index) {
    const { chapter, section, unit } = records[index];
    return [chapter.number, section.number, unit.n].join('.');
  }

  function renderRead() {
    const { chapter, section, unit } = records[reading];
    const mark = marks.has(reading);
    const original = unit.prakrit
      ? '<details class="original"><summary>Original Prakrit</summary><p class="reading-text" lang="pra-Deva">' + escape(unit.prakrit) + '</p></details>'
      : '<p class="original">Original Prakrit is unavailable for this sutra.</p>';

    return `
      <div class="unit-head">
        <div class="unit-meta"><span>Chapter ${chapter.number} · Section ${section.number}</span><span lang="hi">${escape(chapter.title)}</span></div>
        <h1 lang="hi">${escape(section.title)}</h1>
        <div class="unit-line">
          <span>Sutra ${reference(reading)}</span>
          <div class="actions">
            <button data-action="size" aria-pressed="${enlarged}">Text size</button>
            <button data-action="bookmark" aria-pressed="${mark}">${mark ? 'Bookmarked' : 'Bookmark'}</button>
          </div>
        </div>
      </div>
      <article class="sheet" aria-labelledby="meaning-title">
        <div class="meaning-label"><h2 id="meaning-title" class="eyebrow">Hindi meaning</h2><small>Draft · Review pending</small></div>
        <p class="reading-text" lang="hi">${escape(unit.meaning)}</p>
        ${original}
      </article>
      <nav class="passages" aria-label="Adjacent sutras">
        <button data-open="${reading - 1}" ${reading === 0 ? 'disabled' : ''}>← Previous sutra</button>
        <button class="primary" data-open="${reading + 1}" ${reading === records.length - 1 ? 'disabled' : ''}>Next sutra →</button>
      </nav>
      <details class="source"><summary>Source &amp; edition</summary><p>${escape(book.source.note)}</p>
        <p><a href="${escape(book.source.url)}">${escape(book.source.label)}</a></p>
      </details>`;
  }

  function renderBrowse() {
    return `<h1>Browse chapters</h1><p class="muted">Hindi meanings are available to read. Current audio is unavailable.</p>
      <ol class="chapter-list">${book.chapters.map(chapter => {
        if (!chapter.sections.length) {
          return `<li class="chapter-row"><span class="chapter-title">Chapter ${chapter.number} · <span lang="hi">${escape(chapter.title)}</span></span><small>Lost chapter</small></li>`;
        }
        return `<li><details><summary><span class="chapter-title">Chapter ${chapter.number} · <span lang="hi">${escape(chapter.title)}</span></span></summary>
          <div class="section-list">${chapter.sections.map(section => `<details><summary>Section ${section.number} · <span lang="hi">${escape(section.title)}</span></summary>
            <div class="unit-list">${section.units.map(unit => {
              const index = records.findIndex(record => record.unit === unit);
              return `<button data-open="${index}">Sutra ${reference(index)}</button>`;
            }).join('')}</div></details>`).join('')}</div>
        </details></li>`;
      }).join('')}</ol>`;
  }

  function renderListen() {
    return `<h1>Listen</h1>
      <div class="sheet panel">
        <h2>Audio unavailable</h2>
        <p>There is no current Hindi meaning recording for Sutra ${reference(reading)}.</p>
        <p class="muted">Listening place · No recording selected</p>
        <a class="button primary" href="#read">Read sutra ${reference(reading)}</a>
      </div>`;
  }

  function renderBookmarks() {
    const empty = '<p class="notice">Bookmark a sutra in Read to find it here later.</p>';
    const list = `<ul class="bookmark-list">${[...marks].map(index => `
      <li class="bookmark-row"><button data-open="${index}">Read sutra ${reference(index)}</button><button data-remove="${index}">Remove bookmark</button></li>
    `).join('')}</ul>`;
    return '<h1>Bookmarks</h1>' + (marks.size ? list : empty);
  }

  function renderSettings() {
    return `<h1>Settings</h1>
      <section class="sheet panel">
        <h2>Offline reading</h2><p>Prototype preview · Reading preparation is simulated.</p>
      </section>
      <section class="sheet panel" aria-labelledby="backup-title">
        <h2 id="backup-title">Personal backup</h2>
        <p>Preview the reading place and bookmarks before replacing this device’s study history. Replacement is simulated here.</p>
        <label for="file">Choose a prototype JSON backup</label>
        <input type="file" id="file" accept=".json,application/json">
        <div id="preview-content" aria-live="polite"></div>
      </section>`;
  }

  const renderers = {
    read: renderRead,
    browse: renderBrowse,
    listen: renderListen,
    bookmarks: renderBookmarks,
    settings: renderSettings,
  };

  function render() {
    navigation.innerHTML = links.map(([page, label]) => {
      const current = active === page ? ' aria-current="page"' : '';
      return '<a href="#' + page + '"' + current + '>' + label + '</a>';
    }).join('');
    orientation.innerHTML = `<p class="eyebrow">Study places</p><p>Reading · ${reference(reading)}</p><p class="muted">Listening · No recording selected</p><a class="button" href="#browse">Browse chapters</a>`;
    main.innerHTML = '<div class="page">' + renderers[active]() + '</div>';
    main.style.setProperty('--reading-size', enlarged ? '2.15rem' : '');
  }

  function showPage() {
    restoreAttempt += 1;
    preview = null;
    const page = location.hash.slice(1);
    active = Object.hasOwn(renderers, page) ? page : 'read';
    render();
    if (location.hash) {
      main.focus();
      window.scrollTo(0, 0);
    }
  }

  function open(index) {
    if (!records[index]) {
      return;
    }
    reading = index;
    if (active === 'read') {
      render();
      main.focus();
      window.scrollTo(0, 0);
    } else {
      location.hash = 'read';
    }
  }

  main.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) {
      return;
    }
    const { dataset } = button;
    if (dataset.open !== undefined) {
      open(Number(dataset.open));
    }
    if (dataset.action === 'bookmark') {
      if (marks.has(reading)) {
        marks.delete(reading);
      } else {
        marks.add(reading);
      }
      render();
      main.querySelector('[data-action="bookmark"]').focus();
    }
    if (dataset.action === 'size') {
      enlarged = !enlarged;
      render();
      main.querySelector('[data-action="size"]').focus();
    }
    if (dataset.remove !== undefined) {
      marks.delete(Number(dataset.remove));
      render();
      main.focus();
    }
    if (dataset.action === 'cancel') {
      restoreAttempt += 1;
      preview = null;
      render();
      main.querySelector('#file').focus();
    }
    if (dataset.action === 'restore' && preview) {
      reading = preview.reading;
      marks = new Set(preview.bookmarks);
      preview = null;
      render();
      main.querySelector('#preview-content').innerHTML = '<p class="notice">Sample backup applied for this prototype session.</p>';
      main.querySelector('#file').focus();
    }
  });

  main.addEventListener('change', async event => {
    if (event.target.id !== 'file' || !event.target.files[0]) {
      return;
    }
    const attempt = ++restoreAttempt;
    const target = main.querySelector('#preview-content');
    preview = null;
    target.innerHTML = '<p class="notice">Reading sample backup… <button data-action="cancel">Cancel</button></p>';
    try {
      const data = JSON.parse(await event.target.files[0].text());
      if (attempt !== restoreAttempt) {
        return;
      }
      const validIndex = index => Number.isInteger(index) && Boolean(records[index]);
      if (!validIndex(data.reading) || !Array.isArray(data.bookmarks) || !data.bookmarks.every(validIndex)) {
        throw new Error('Invalid sample backup');
      }
      preview = data;
      target.innerHTML = `<p class="notice">Replace this prototype session’s reading place and bookmarks?</p>
        <dl><dt>Read from</dt><dd>Sutra ${reference(data.reading)}</dd><dt>Bookmarks</dt><dd>${data.bookmarks.length}</dd></dl>
        <div class="actions"><button data-action="cancel">Cancel</button><button class="primary" data-action="restore">Replace study history</button></div>`;
    } catch {
      if (attempt === restoreAttempt) {
        target.innerHTML = '<p class="notice error">This file is not a prototype backup. Choose a sample JSON backup and try again.</p>';
      }
    }
  });

  window.addEventListener('hashchange', () => {
    if (location.hash !== '#main') {
      showPage();
    }
  });
  showPage();
}
