const homeWindow = window;

const initPreviews = () => {
  homeWindow.__homePreviewObserver?.disconnect();
  homeWindow.__homePreviewObserver = null;
  const previews = document.querySelectorAll('iframe[data-home-preview]:not([src])');
  if (!previews.length) return;

  const loadPreview = (iframe) => {
    if (!(iframe instanceof HTMLIFrameElement) || iframe.hasAttribute('src') || !iframe.dataset.src) return;
    iframe.src = iframe.dataset.src;
  };

  if (!('IntersectionObserver' in window)) {
    previews.forEach(loadPreview);
    return;
  }

  // Native iframe lazy loading can start well before a card reaches the viewport.
  // The preview pages each initialize a canvas, so keep them out of the first paint.
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      loadPreview(entry.target);
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '240px 0px' });
  homeWindow.__homePreviewObserver = observer;
  previews.forEach((iframe) => observer.observe(iframe));
};

const initProjectVideos = () => {
  const videos = Array.from(document.querySelectorAll('[data-project-video]'));
  if (!videos.length) return;

  // A YouTube embed takes play and pause as messages; its URL turns that on
  // (enablejsapi) and already asks it to start muted the first time it loads.
  const tellYoutube = (iframe, func) => {
    iframe.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args: [] }),
      'https://www.youtube-nocookie.com',
    );
  };

  const playVideo = (video) => {
    if (video instanceof HTMLIFrameElement) {
      if (!video.hasAttribute('src') && video.dataset.src) {
        video.src = video.dataset.src;
      } else {
        tellYoutube(video, 'playVideo');
      }
      return;
    }
    if (!(video instanceof HTMLVideoElement)) return;
    if (!video.src && video.dataset.src) {
      video.src = video.dataset.src;
      video.load();
    }
    video.muted = true;
    video.play().catch(() => {
      // Some browsers defer autoplay until the video is visible or the user interacts.
    });
  };

  const pauseVideo = (video) => {
    if (video instanceof HTMLIFrameElement) {
      if (video.hasAttribute('src')) tellYoutube(video, 'pauseVideo');
    } else if (video instanceof HTMLVideoElement) {
      video.pause();
    }
  };

  if ('IntersectionObserver' in window) {
    const observer = homeWindow.__projectVideoObserver ?? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          playVideo(entry.target);
        } else {
          pauseVideo(entry.target);
        }
      }
    }, { rootMargin: '200px 0px', threshold: 0.2 });
    homeWindow.__projectVideoObserver = observer;

    videos.forEach((video) => observer.observe(video));
    return;
  }

  videos.forEach(playVideo);
};

const heroTypewriterState = homeWindow.__heroTypewriterState ?? {
  element: null,
  running: false,
  completed: false,
  timeouts: [],
  runId: 0,
};
homeWindow.__heroTypewriterState = heroTypewriterState;

const clearHeroTypewriterTimers = () => {
  for (const timeoutId of heroTypewriterState.timeouts) {
    window.clearTimeout(timeoutId);
  }
  heroTypewriterState.timeouts = [];
  heroTypewriterState.running = false;
};

const queueHeroTypewriterStep = (callback, delay) => {
  const timeoutId = window.setTimeout(() => {
    heroTypewriterState.timeouts = heroTypewriterState.timeouts.filter((id) => id !== timeoutId);
    callback();
  }, delay);
  heroTypewriterState.timeouts.push(timeoutId);
};

const runHeroTypewriter = () => {
  const el = document.getElementById('hero-typewriter');
  if (!(el instanceof HTMLElement)) return;
  const textEl = el.querySelector('.typewriter-title__text');
  if (!(textEl instanceof HTMLElement)) return;

  const fullText = el.dataset.text ?? '';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const typingIntervalMs = 120;
  const startDelayMs = 140;
  const finishDelayMs = 900;

  if (heroTypewriterState.element === el && (heroTypewriterState.running || heroTypewriterState.completed)) {
    return;
  }

  clearHeroTypewriterTimers();
  heroTypewriterState.element = el;
  heroTypewriterState.completed = false;
  heroTypewriterState.runId += 1;
  const currentRunId = heroTypewriterState.runId;

  if (reduceMotion) {
    textEl.textContent = fullText;
    el.classList.remove('typing', 'settling');
    el.classList.add('done');
    heroTypewriterState.completed = true;
    return;
  }

  textEl.textContent = '';
  el.classList.remove('done', 'settling');
  el.classList.add('typing');
  heroTypewriterState.running = true;

  let index = 0;
  const typeNext = () => {
    if (heroTypewriterState.runId !== currentRunId) return;

    if (index >= fullText.length) {
      el.classList.remove('typing');
      el.classList.add('settling');
      queueHeroTypewriterStep(() => {
        if (heroTypewriterState.runId !== currentRunId) return;
        el.classList.remove('settling');
        el.classList.add('done');
        heroTypewriterState.running = false;
        heroTypewriterState.completed = true;
      }, finishDelayMs);
      return;
    }
    index += 1;
    textEl.textContent = fullText.slice(0, index);
    queueHeroTypewriterStep(typeNext, typingIntervalMs);
  };

  queueHeroTypewriterStep(typeNext, startDelayMs);
};

export const initHomePage = () => {
  initPreviews();
  initProjectVideos();
  runHeroTypewriter();

  if (!homeWindow.__homePageHooksAttached) {
    document.addEventListener('astro:page-load', () => {
      initPreviews();
      initProjectVideos();
      runHeroTypewriter();
    });
    document.addEventListener('astro:before-swap', () => {
      homeWindow.__homePreviewObserver?.disconnect();
      homeWindow.__homePreviewObserver = null;
      homeWindow.__projectVideoObserver?.disconnect();
      clearHeroTypewriterTimers();
    });
    homeWindow.__homePageHooksAttached = true;
  }
};
