const cacheName = 'shrut-retired-samples-v1';
const positionKey = 'shrut-retired-transport-v1';
const get = id => document.getElementById(id);
const controls = ['previous', 'play', 'replay', 'next', 'save', 'remove'].map(get);
let manifest;
let clips;
let index = 0;
let audio;
let objectUrl;
let sourceAttempt = 0;
let mediaBusy = false;
let storageBusy = false;
let saved = false;

function readPosition() {
  try {
    return JSON.parse(localStorage.getItem(positionKey) ?? 'null');
  } catch {
    return null;
  }
}

function keepPosition() {
  const clip = clips[index];
  if (!clip || !audio || !Number.isFinite(audio.currentTime)) {
    return;
  }

  try {
    localStorage.setItem(positionKey, JSON.stringify({
      unit: clip.reference,
      recording: manifest.recordingId,
      revision: manifest.sourceRevision,
      seconds: audio.currentTime,
    }));
  } catch {
    get('error').textContent = 'The browser could not save the sample position.';
  }
}

function updateControls() {
  const clip = clips[index];
  const available = Boolean(clip?.part);
  get('previous').disabled = index === 0;
  get('next').disabled = index + 1 >= clips.length;
  get('play').disabled = !available || mediaBusy;
  get('replay').disabled = !available || mediaBusy;
  get('save').disabled = !available || storageBusy || saved;
  get('remove').disabled = !available || storageBusy || !saved;
  get('play').textContent = audio && !audio.paused ? 'Pause sample' : 'Play sample';
  get('storage-status').textContent = available
    ? saved ? 'Saved for offline playback' : 'Online-only sample'
    : 'No sample to save';
}

function matchingTime(clip) {
  const savedPosition = readPosition();
  if (savedPosition?.unit === clip.reference &&
      savedPosition.recording === manifest.recordingId &&
      savedPosition.revision === manifest.sourceRevision &&
      Number.isFinite(savedPosition.seconds) && savedPosition.seconds >= 0) {
    return savedPosition.seconds;
  }
  return 0;
}

async function validBytes(response, part) {
  if (!response.ok) {
    throw new Error('Request failed.');
  }

  const blob = await response.blob();
  const hash = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  const hex = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  if (blob.size !== part.bytes || hex !== part.sha256) {
    throw new Error('Sample integrity did not match the manifest.');
  }
  return blob;
}

function clipUrl(clip) {
  const filename = clip.part.url.split('/').at(-1);
  return '/fixtures/' + filename;
}

function cacheKey(clip) {
  const segments = [manifest.recordingId, manifest.sourceRevision, clip.reference, clip.part.sha256];
  return new URL('/saved/' + segments.map(encodeURIComponent).join('/'), location.href).href;
}

function releaseAudio() {
  if (audio) {
    const previous = audio;
    audio = undefined;
    previous.pause();
    previous.removeAttribute('src');
    previous.load();
    previous.remove();
  }
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl);
    objectUrl = undefined;
  }
}

async function select(destination, play = false, replay = false) {
  const attempt = ++sourceAttempt;
  const clip = clips[destination];
  if (!clip) {
    return;
  }

  releaseAudio();
  index = destination;
  saved = false;
  mediaBusy = Boolean(clip.part);
  get('reference').textContent = 'Historical sutra ' + clip.reference;
  get('error').textContent = '';
  get('media-status').textContent = clip.part ? 'Loading sample…' : 'Playback stopped. This sutra has no retired sample.';
  updateControls();
  if (!clip.part) {
    return;
  }

  try {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(cacheKey(clip));
    const response = cached ?? await fetch(clipUrl(clip), { cache: 'no-store' });
    const blob = await validBytes(response, clip.part);
    if (attempt !== sourceAttempt) {
      return;
    }

    saved = Boolean(cached);
    const player = document.createElement('audio');
    audio = player;
    player.controls = true;
    player.setAttribute('aria-label', 'Historical sutra ' + clip.reference);
    const initialTime = replay ? 0 : matchingTime(clip);

    player.addEventListener('loadedmetadata', () => {
      if (player !== audio) {
        return;
      }
      player.currentTime = Math.min(initialTime, player.duration);
      mediaBusy = false;
      get('media-status').textContent = 'Paused';
      keepPosition();
      updateControls();
      if (play) {
        void playAudio();
      }
    }, { once: true });
    player.addEventListener('timeupdate', () => {
      if (player === audio) {
        keepPosition();
      }
    });
    player.addEventListener('play', () => {
      if (player === audio) {
        get('media-status').textContent = 'Playing historical sutra ' + clip.reference;
        updateControls();
      }
    });
    player.addEventListener('pause', () => {
      if (player === audio && !player.ended) {
        get('media-status').textContent = 'Paused';
        keepPosition();
        updateControls();
      }
    });
    player.addEventListener('ended', () => {
      if (player !== audio) {
        return;
      }
      const next = clips[index + 1];
      if (!next || next.chapter !== clip.chapter) {
        get('media-status').textContent = 'Playback stopped at the chapter boundary.';
        updateControls();
        return;
      }
      void select(index + 1, true);
    });
    player.addEventListener('error', () => {
      if (player === audio) {
        releaseAudio();
        mediaBusy = false;
        get('media-status').textContent = 'Sample unavailable';
        get('error').textContent = 'The sample could not play. Try playing it again.';
        updateControls();
      }
    }, { once: true });

    objectUrl = URL.createObjectURL(blob);
    player.src = objectUrl;
    get('player').replaceChildren(player);
  } catch {
    if (attempt === sourceAttempt) {
      mediaBusy = false;
      get('media-status').textContent = 'Sample unavailable';
      get('error').textContent = 'The sample could not load. Check the connection and try again.';
      updateControls();
    }
  }
}

async function playAudio() {
  const player = audio;
  if (!player) {
    await select(index, true);
    return;
  }

  try {
    await player.play();
  } catch {
    if (player === audio) {
      get('error').textContent = 'The sample could not play. Try playing it again.';
    }
  }
}

async function saveSample() {
  const clip = clips[index];
  if (!clip.part || storageBusy) {
    return;
  }

  storageBusy = true;
  get('error').textContent = '';
  updateControls();

  try {
    const response = await fetch(clipUrl(clip), { cache: 'no-store' });
    const blob = await validBytes(response, clip.part);
    const cache = await caches.open(cacheName);
    await cache.put(cacheKey(clip), new Response(blob));
    if (clips[index] === clip) {
      saved = true;
    }
  } catch {
    get('error').textContent = 'The sample could not be saved. Check the connection and try again.';
  } finally {
    storageBusy = false;
    updateControls();
  }
}

async function removeSample() {
  const clip = clips[index];
  if (!clip.part || storageBusy || !confirm('Remove this saved sample? Its listening position will be kept.')) {
    return;
  }

  audio?.pause();
  keepPosition();
  storageBusy = true;
  updateControls();

  try {
    const cache = await caches.open(cacheName);
    await cache.delete(cacheKey(clip));
    if (clips[index] === clip) {
      await select(index);
    }
  } catch {
    get('error').textContent = 'The stored audio could not be removed. Try again.';
  } finally {
    storageBusy = false;
    updateControls();
  }
}

async function initialize() {
  controls.forEach(control => { control.disabled = true; });
  const fixture = await fetch('/fixtures/manifest.json');
  if (!fixture.ok) {
    throw new Error('Missing retired fixture manifest');
  }
  manifest = await fixture.json();
  clips = manifest.parts.map(part => {
    const [, , chapter, , section, sutra] = part.id.split(':');
    return { reference: [chapter, section, sutra].join('.'), chapter: Number(chapter), part };
  });

  const scenario = new URLSearchParams(location.search).get('case');
  if (scenario === 'boundary') {
    get('scenario').textContent = 'Chapter boundary check. The lab playlist ends chapter 1 after its last retired sample.';
  } else {
    clips.push({ reference: '1.2.1', chapter: 1 });
  }
  clips.push({ reference: '2.1.1', chapter: 2 });

  get('previous').addEventListener('click', () => void select(index - 1));
  get('next').addEventListener('click', () => void select(index + 1));
  get('play').addEventListener('click', () => {
    if (audio && !audio.paused) {
      audio.pause();
    } else {
      void playAudio();
    }
  });
  get('replay').addEventListener('click', () => void select(index, true, true));
  get('save').addEventListener('click', () => void saveSample());
  get('remove').addEventListener('click', () => void removeSample());
  window.addEventListener('offline', () => {
    if (!saved) {
      audio?.pause();
    }
  });

  const credits = await fetch('/fixtures/credits.txt');
  if (credits.ok) {
    get('credits').textContent = await credits.text();
  }
  const lastReference = readPosition()?.unit;
  const previous = clips.findIndex(clip => clip.reference === lastReference);
  await select(previous < 0 ? 0 : previous);

  if (navigator.serviceWorker) {
    void navigator.serviceWorker.register('/lab-worker.js');
  }
}

initialize().catch(() => {
  get('reference').textContent = 'Retired fixture manifest is unavailable.';
  get('error').textContent = 'Open the transport lab once while connected to the local server.';
});
