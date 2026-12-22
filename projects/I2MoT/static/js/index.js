window.HELP_IMPROVE_VIDEOJS = false;

const TWO_PERSON_CASES = [
  {
    id: 'fig5h',
    fig: 'Fig. 5h',
    split: 'Main',
    shortTitle: 'Approach & Handshake',
    prompt: 'the two guys face toward each other and raise arms beside their bodies. one person approaches the other person and greet with a handshake.',
    ours: './static/videos/two/fig5h_i2mot.mp4',
    baseline: './static/videos/two/fig5h_timotion.mp4'
  },
  {
    id: 'fig5g',
    fig: 'Fig. 5g',
    split: 'Main',
    shortTitle: 'Bow & Embrace',
    prompt: 'the two persons bow to each other, then share a warm embrace before letting go.',
    ours: './static/videos/two/fig5g_i2mot.mp4',
    baseline: './static/videos/two/fig5g_timotion.mp4'
  },
  {
    id: 'fig5f',
    fig: 'Fig. 5f',
    split: 'Main',
    shortTitle: 'Standing Kicks',
    prompt: 'two people execute kicks to each other while standing.',
    ours: './static/videos/two/fig5f_i2mot.mp4',
    baseline: './static/videos/two/fig5f_timotion.mp4'
  },
  {
    id: 'fig5i',
    fig: 'Fig. 5i',
    split: 'Main',
    shortTitle: 'Pose & Take Photo',
    prompt: 'both they stand face to face, as they get close to each other, the first person strikes a pose and the second kneels down to take her picture.',
    ours: './static/videos/two/fig5i_i2mot.mp4',
    baseline: './static/videos/two/fig5i_timotion.mp4'
  },
  {
    id: 'fig8a',
    fig: 'Fig. 8a',
    split: 'Appendix',
    shortTitle: 'Bow & Walk Together',
    prompt: "the first person bows to the second twice, and the second raises the right hand, placing it on the first person's shoulder. they proceed forward together.",
    ours: './static/videos/two/fig8a_i2mot.mp4',
    baseline: './static/videos/two/fig8a_timotion.mp4'
  },
  {
    id: 'fig8b',
    fig: 'Fig. 8b',
    split: 'Appendix',
    shortTitle: 'Sprint, Plead & Dismiss',
    prompt: 'the first person sprints towards the second, pleads with them, but the second dismisses their request with a hand gesture.',
    ours: './static/videos/two/fig8b_i2mot.mp4',
    baseline: './static/videos/two/fig8b_timotion.mp4'
  },
  {
    id: 'fig8c',
    fig: 'Fig. 8c',
    split: 'Appendix',
    shortTitle: 'Clapping Game',
    prompt: 'two people are playing a clapping game.',
    ours: './static/videos/two/fig8c_i2mot.mp4',
    baseline: './static/videos/two/fig8c_timotion.mp4'
  },
  {
    id: 'fig8d',
    fig: 'Fig. 8d',
    split: 'Appendix',
    shortTitle: 'Taekwondo Punches',
    prompt: 'two humans are performing taekwondo, executing face-to-face punches.',
    ours: './static/videos/two/fig8d_i2mot.mp4',
    baseline: './static/videos/two/fig8d_timotion.mp4'
  },
  {
    id: 'fig8e',
    fig: 'Fig. 8e',
    split: 'Appendix',
    shortTitle: 'Embrace & Twirl Dance',
    prompt: 'the first one embraces the second one, and then they twirl around together while dancing.',
    ours: './static/videos/two/fig8e_i2mot.mp4',
    baseline: './static/videos/two/fig8e_timotion.mp4'
  },
  {
    id: 'fig8f',
    fig: 'Fig. 8f',
    split: 'Appendix',
    shortTitle: 'Shh Gesture & Clap',
    prompt: 'one person signals to stop talking with crossed hands and makes a "shh" gesture, while the other person claps and takes a step forward.',
    ours: './static/videos/two/fig8f_i2mot.mp4',
    baseline: './static/videos/two/fig8f_timotion.mp4'
  }
];

const SINGLE_PERSON_CASES = [
  {
    id: 'fig5a',
    fig: 'Fig. 5a',
    split: 'Main',
    shortTitle: 'Walk, Jog & Stop',
    prompt: 'a person starts slowly walking forward and then jogs some before coming to a stop.',
    ours: './static/videos/single/fig5a_i2mot.mp4',
    baseline: './static/videos/single/fig5a_mgpt3.mp4'
  },
  {
    id: 'fig5b',
    fig: 'Fig. 5b',
    split: 'Main',
    shortTitle: 'Clockwise Circle',
    prompt: 'a person walks in a clockwise circle.',
    ours: './static/videos/single/fig5b_i2mot.mp4',
    baseline: './static/videos/single/fig5b_mgpt3.mp4'
  },
  {
    id: 'fig5c',
    fig: 'Fig. 5c',
    split: 'Main',
    shortTitle: 'Side Kick & Hand to Face',
    prompt: 'a person walks forward and side kicks then puts his hand to his face',
    ours: './static/videos/single/fig5c_i2mot.mp4',
    baseline: './static/videos/single/fig5c_mgpt3.mp4'
  },
  {
    id: 'fig5d',
    fig: 'Fig. 5d',
    split: 'Main',
    shortTitle: 'Squat (Arms Extended)',
    prompt: 'a person does one squat with arms straight out in front.',
    ours: './static/videos/single/fig5d_i2mot.mp4',
    baseline: './static/videos/single/fig5d_mgpt3.mp4'
  },
  {
    id: 'fig5e',
    fig: 'Fig. 5e',
    split: 'Main',
    shortTitle: 'Kneel Down to Crawl',
    prompt: 'the person is kneeling down on all fours to begin to crawl',
    ours: './static/videos/single/fig5e_i2mot.mp4',
    baseline: './static/videos/single/fig5e_mgpt3.mp4'
  },
  {
    id: 'fig7a',
    fig: 'Fig. 7a',
    split: 'Appendix',
    shortTitle: 'Pick Up, Place & Turn',
    prompt: 'a person walks forward, picks something up, sets it down on something a little higher, turns around and walks back.',
    ours: './static/videos/single/fig7a_i2mot.mp4',
    baseline: './static/videos/single/fig7a_mgpt3.mp4'
  },
  {
    id: 'fig7b',
    fig: 'Fig. 7b',
    split: 'Appendix',
    shortTitle: 'Stepping Stones',
    prompt: 'a person walks on stepping stones.',
    ours: './static/videos/single/fig7b_i2mot.mp4',
    baseline: './static/videos/single/fig7b_mgpt3.mp4'
  },
  {
    id: 'fig7c',
    fig: 'Fig. 7c',
    split: 'Appendix',
    shortTitle: 'Sideways Steps',
    prompt: 'a person moves sideways to the left and then sideways back to the right and then one more step to the left.',
    ours: './static/videos/single/fig7c_i2mot.mp4',
    baseline: './static/videos/single/fig7c_mgpt3.mp4'
  },
  {
    id: 'fig7d',
    fig: 'Fig. 7d',
    split: 'Appendix',
    shortTitle: 'Jumping Jacks',
    prompt: 'a person does 3 jumping jacks with their wrists loose.',
    ours: './static/videos/single/fig7d_i2mot.mp4',
    baseline: './static/videos/single/fig7d_mgpt3.mp4'
  }
];

function initComparisonSection(config) {
  const selectorEl = document.getElementById(config.selectorId);
  const promptEl = document.getElementById(config.promptId);
  const badgeEl = document.getElementById(config.badgeId);
  const oursVideo = document.getElementById(config.oursVideoId);
  const baseVideo = document.getElementById(config.baseVideoId);
  const toggleBtn = document.getElementById(config.toggleBtnId);
  const restartBtn = document.getElementById(config.restartBtnId);

  if (!selectorEl || !oursVideo || !baseVideo) return;

  function playBothFromStart() {
    oursVideo.currentTime = 0;
    baseVideo.currentTime = 0;
    Promise.all([
      oursVideo.play().catch(() => {}),
      baseVideo.play().catch(() => {})
    ]);
    updateToggleLabel(false);
  }

  function updateToggleLabel(isPaused) {
    if (!toggleBtn) return;
    toggleBtn.innerHTML = isPaused
      ? '<span class="icon is-small"><i class="fas fa-play"></i></span><span>Play Both</span>'
      : '<span class="icon is-small"><i class="fas fa-pause"></i></span><span>Pause Both</span>';
  }

  function selectCase(idx, autoPlay) {
    const item = config.cases[idx];
    selectorEl.querySelectorAll('.prompt-btn').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === idx);
      btn.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
    });

    if (badgeEl) {
      badgeEl.textContent = item.split + ' · ' + item.fig;
    }
    if (promptEl) {
      promptEl.textContent = '"' + item.prompt + '"';
    }

    oursVideo.src = item.ours;
    baseVideo.src = item.baseline;
    oursVideo.load();
    baseVideo.load();

    if (autoPlay) {
      let readyCount = 0;
      const tryStart = () => {
        readyCount += 1;
        if (readyCount >= 2) {
          playBothFromStart();
        }
      };
      oursVideo.addEventListener('loadeddata', tryStart, { once: true });
      baseVideo.addEventListener('loadeddata', tryStart, { once: true });
      setTimeout(() => {
        if (oursVideo.paused && baseVideo.paused) {
          playBothFromStart();
        }
      }, 450);
    }
  }

  config.cases.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'prompt-btn';
    btn.innerHTML = '<span class="fig-chip">' + item.fig + '</span><span>' + item.shortTitle + '</span>';
    btn.addEventListener('click', () => selectCase(idx, true));
    selectorEl.appendChild(btn);
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (oursVideo.paused && baseVideo.paused) {
        oursVideo.play().catch(() => {});
        baseVideo.play().catch(() => {});
        updateToggleLabel(false);
      } else {
        oursVideo.pause();
        baseVideo.pause();
        updateToggleLabel(true);
      }
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      playBothFromStart();
    });
  }

  selectCase(0, true);
}

$(document).ready(function () {
  $('.navbar-burger').click(function () {
    $('.navbar-burger').toggleClass('is-active');
    $('.navbar-menu').toggleClass('is-active');
  });

  if (typeof bulmaCarousel !== 'undefined') {
    bulmaCarousel.attach('#results-carousel', {
      slidesToScroll: 1,
      slidesToShow: 2,
      loop: true,
      infinite: true,
      autoplay: false,
      breakpoints: [
        { changePoint: 768, slidesToShow: 1, slidesToScroll: 1 },
        { changePoint: 1024, slidesToShow: 2, slidesToScroll: 1 }
      ]
    });
  }

  initComparisonSection({
    cases: TWO_PERSON_CASES,
    selectorId: 'two-person-selector',
    promptId: 'two-person-prompt',
    badgeId: 'two-person-badge',
    oursVideoId: 'two-video-ours',
    baseVideoId: 'two-video-base',
    toggleBtnId: 'two-sync-toggle',
    restartBtnId: 'two-sync-restart'
  });

  initComparisonSection({
    cases: SINGLE_PERSON_CASES,
    selectorId: 'single-person-selector',
    promptId: 'single-person-prompt',
    badgeId: 'single-person-badge',
    oursVideoId: 'single-video-ours',
    baseVideoId: 'single-video-base',
    toggleBtnId: 'single-sync-toggle',
    restartBtnId: 'single-sync-restart'
  });

  const copyBtn = document.getElementById('copy-bibtex-btn');
  const bibtexCode = document.getElementById('bibtex-code');
  if (copyBtn && bibtexCode) {
    copyBtn.addEventListener('click', function () {
      const text = bibtexCode.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          copyBtn.innerHTML = '<span class="icon is-small"><i class="fas fa-check"></i></span><span>Copied!</span>';
          setTimeout(() => {
            copyBtn.innerHTML = '<span class="icon is-small"><i class="far fa-copy"></i></span><span>Copy BibTeX</span>';
          }, 1800);
        });
      }
    });
  }
});
