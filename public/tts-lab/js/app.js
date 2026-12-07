/* ===========================================================
   TTS/LAB · 交互层
   播放器 / 连续对比 / 筛选搜索 / 导航 / 渲染
   =========================================================== */
(function () {
  'use strict';

  var DATA = window.TTS_DATA;
  if (!DATA) { console.error('TTS_DATA not loaded'); return; }
  var CLIPS = DATA.CLIPS, COMPARISONS = DATA.COMPARISONS,
      METRICS = DATA.METRICS, CONCLUSION = DATA.CONCLUSION;

  var clipById = {};
  CLIPS.forEach(function (c) { clipById[c.id] = c; });

  var ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.2v11.6L13.4 8z"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.4 2.4h3.1v11.2H3.4zM9.5 2.4h3.1v11.2H9.5z"/></svg>';
  var SPEEDS = [1, 1.25, 1.5, 0.75];

  var state = {
    currentId: null,
    queue: [],
    queueIndex: -1,
    speed: 1,
    pendingSeek: null
  };

  // 当前正在拖动的进度条：{ track, pointerId }
  var activeDrag = null;

  var audio = new Audio();
  audio.preload = 'none';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------------- hero waveform ---------------- */
  function renderWave() {
    var wave = $('#hero-wave');
    if (!wave) return;
    var html = '';
    for (var i = 0; i < 72; i++) {
      var h = 18 + Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11)) * 108 + (i % 6) * 3;
      html += '<i style="height:' + Math.min(152, h).toFixed(0) + 'px;animation-delay:' +
        (-(i % 13) * 0.19).toFixed(2) + 's"></i>';
    }
    wave.innerHTML = html;
  }

  /* ---------------- CER chart ---------------- */
  function renderChart() {
    var box = $('#cer-chart');
    if (!box) return;
    var max = Math.max.apply(null, METRICS.groups.map(function (g) { return g.cer; }));
    box.innerHTML = METRICS.groups.map(function (g) {
      var pct = max > 0 ? (g.cer / max) * 100 : 0;
      var zero = g.cer === 0;
      return '<div class="chart-row" title="' + esc(g.name + ' · ' + g.detail) + '">' +
        '<span class="chart-label">' + esc(g.name) + '</span>' +
        '<div class="chart-track"><div class="chart-fill' + (zero ? ' zero' : '') +
        '" style="width:' + (zero ? 4 : pct.toFixed(1)) + '%"></div></div>' +
        '<span class="chart-value">' + g.cer.toFixed(2) + '%</span></div>';
    }).join('');
  }

  /* ---------------- clip card ---------------- */
  function playerHTML(id) {
    var clip = clipById[id];
    return '<div class="player" data-player="' + id + '">' +
      '<button class="play-btn" data-play="' + id + '" aria-label="播放 ' + esc(clip.title) + '">' + ICON_PLAY + '</button>' +
      '<div class="track" data-track="' + id + '" role="slider" tabindex="0" aria-label="' + esc(clip.title) + ' 播放进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
      '<div class="track-fill"></div><div class="track-knob"></div></div>' +
      '<span class="time" data-time="' + id + '">0:00 / --:--</span>' +
      '<button class="speed-btn" data-speed title="切换播放速度">' + state.speed.toFixed(2).replace(/0$/, '') + '×</button>' +
      '</div>';
  }

  function clipCardHTML(clip) {
    var clamped = clip.text.length > 90;
    var roleClass = /基线|情绪|补充|对照/.test(clip.role) ? ' accent' : '';
    var status = clip.status || 'ok';
    return '<article class="clip-card" data-clip="' + clip.id + '">' +
      '<div class="clip-top">' +
        '<span class="clip-id">#' + pad2(clip.id) + '</span>' +
        '<span class="clip-role' + roleClass + '">' + esc(clip.role) + '</span>' +
        '<span class="clip-title">' + esc(clip.title) + '</span>' +
      '</div>' +
      '<p class="clip-text' + (clamped ? ' clamped' : '') + '" data-text>' + esc(clip.text) + '</p>' +
      (clamped ? '<button class="expand-btn" data-expand="' + clip.id + '">展开全文 ↓</button>' : '') +
      (clip.instruction ? '<div class="clip-instr"><b>指令</b>' + esc(clip.instruction) + '</div>' : '') +
      '<div class="clip-note"><span class="note-dot ' + status + '"></span>' + esc(clip.note) + '</div>' +
      playerHTML(clip.id) +
      '</article>';
  }

  /* ---------------- comparisons ---------------- */
  function renderComparisons() {
    var root = $('#comparison-list');
    if (!root) return;
    root.innerHTML = COMPARISONS.map(function (comp) {
      var logic = comp.logic.map(function (node, i) {
        return (i ? '<span class="logic-arrow" aria-hidden="true">→</span>' : '') +
          '<span class="logic-node">' + esc(node) + '</span>';
      }).join('');
      var clips = comp.clips.map(function (id) { return clipCardHTML(clipById[id]); }).join('');
      return '<article class="comparison">' +
        '<div class="comp-head">' +
          '<div class="comp-no">' + esc(comp.no) + '</div>' +
          '<div><h3>' + esc(comp.title) + '</h3><p>' + esc(comp.subtitle) + '</p></div>' +
          '<span class="comp-dim">' + esc(comp.dimension) + '</span>' +
        '</div>' +
        '<div class="comp-logic">' + logic + '</div>' +
        '<div class="comp-point"><b>对照点</b>' + esc(comp.point) + '</div>' +
        '<div class="comp-clips">' + clips + '</div>' +
        '<div class="comp-foot">' +
          '<button class="play-all" data-playall="' + esc(comp.no) + '">▶ 连续播放本组</button>' +
          '<div class="finding"><b>发现</b>' + esc(comp.finding) + '</div>' +
          '<div class="verdict"><b>判断</b>' + esc(comp.verdict) + '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------------- library ---------------- */
  var FILTERS = ['全部', '基础', '有声剧场景'].concat(Object.keys(DATA.GROUP_LABELS));

  function renderFilters() {
    var box = $('#filter-chips');
    if (!box) return;
    box.innerHTML = FILTERS.map(function (name, i) {
      return '<button class="filter-chip' + (i === 0 ? ' active' : '') +
        '" data-filter="' + esc(name) + '">' + esc(name) + '</button>';
    }).join('');
  }

  var activeFilter = '全部';
  var searchTerm = '';

  function renderLibrary() {
    var grid = $('#library-grid');
    if (!grid) return;
    var term = searchTerm.trim().toLowerCase();
    var list = CLIPS.filter(function (c) {
      var matchFilter = activeFilter === '全部' || c.category === activeFilter || c.group === activeFilter;
      var haystack = [c.title, c.text, c.instruction, c.note, c.group, c.role].join(' ').toLowerCase();
      return matchFilter && (!term || haystack.indexOf(term) !== -1);
    });
    grid.innerHTML = list.map(clipCardHTML).join('');
    $('#library-count').textContent = list.length + ' / ' + CLIPS.length;
    $('#library-empty').hidden = list.length > 0;
    bindPlayerDom(grid);
    applyPlayerState(grid);
    observeReveal(grid);
  }

  /* ---------------- conclusion & limits ---------------- */
  function renderConclusion() {
    var quote = $('#big-quote');
    if (quote) {
      var parts = CONCLUSION.quote.split('，但');
      quote.innerHTML = esc(parts[0]) + (parts[1] ? '，<span>但' + esc(parts[1]) + '</span>' : '');
    }
    var grid = $('#conclusion-grid');
    if (grid) {
      grid.innerHTML = CONCLUSION.points.map(function (p) {
        return '<article class="conclusion-card"><span class="c-no">' + esc(p.n) + '</span>' +
          '<div><h4>' + esc(p.title) + '</h4><p>' + esc(p.body) + '</p></div></article>';
      }).join('');
    }
    var limits = $('#limits-list');
    if (limits) limits.innerHTML = CONCLUSION.limits.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  }

  /* ---------------- player state ---------------- */
  function currentPlayers() {
    return $$('[data-player="' + state.currentId + '"]');
  }

  function updateProgressUI() {
    var dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    var ratio = dur ? Math.max(0, Math.min(1, audio.currentTime / dur)) : 0;
    var pct = (ratio * 100).toFixed(2) + '%';
    var timeText = fmtTime(audio.currentTime) + ' / ' + (dur ? fmtTime(dur) : '--:--');
    currentPlayers().forEach(function (p) {
      $('.track-fill', p).style.width = pct;
      $('.track-knob', p).style.left = pct;
      $('[data-time]', p) && ($('[data-time]', p).textContent = timeText);
      var track = $('.track', p);
      track.setAttribute('aria-valuenow', Math.round(ratio * 100));
    });
    $('#np-bar').style.width = pct;
  }

  function applyPlayerState(root) {
    var scope = root || document;
    $$('[data-player]', scope).forEach(function (p) {
      var id = Number(p.getAttribute('data-player'));
      var isCurrent = id === state.currentId;
      var playing = isCurrent && !audio.paused;
      p.classList.toggle('is-playing', playing);
      var btn = $('[data-play]', p);
      if (btn) btn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      var fill = $('.track-fill', p), knob = $('.track-knob', p), time = $('[data-time]', p);
      if (!isCurrent) {
        fill.style.width = '0%'; knob.style.left = '0%';
        if (time) time.textContent = '0:00 / --:--';
        $('.track', p).setAttribute('aria-valuenow', '0');
      }
      var card = p.closest('.clip-card');
      if (card) card.classList.toggle('is-current', isCurrent);
    });
    if (state.currentId !== null) {
      var np = $('#now-playing');
      if (np.hidden) np.hidden = false;
      var clip = clipById[state.currentId];
      $('#np-title').textContent = '#' + pad2(clip.id) + ' ' + clip.title;
      $('#np-text').textContent = clip.text.replace(/\s+/g, ' ');
      $('#np-toggle').innerHTML = audio.paused ? ICON_PLAY : ICON_PAUSE;
      $('#np-toggle').setAttribute('aria-label', audio.paused ? '播放' : '暂停');
      updateProgressUI();
    }
  }

  function setSource(id) {
    var clip = clipById[id];
    if (!clip) return;
    state.currentId = id;
    audio.src = clip.src;
    audio.playbackRate = state.speed;
    $('#now-playing').hidden = false;
    applyPlayerState();
  }

  function clearQueue() { state.queue = []; state.queueIndex = -1; }

  function playClip(id) {
    id = Number(id);
    if (!clipById[id]) return;
    state.pendingSeek = null;
    if (state.currentId === id) {
      if (audio.paused) {
        audio.playbackRate = state.speed;
        audio.play().catch(function (e) { console.warn('play blocked', e); });
      } else {
        audio.pause();
        clearQueue();
      }
      applyPlayerState();
      return;
    }
    clearQueue();
    setSource(id);
    audio.play().catch(function (e) { console.warn('play blocked', e); });
    applyPlayerState();
  }

  function playGroup(ids) {
    if (!ids || !ids.length) return;
    state.pendingSeek = null;
    state.queue = ids.slice();
    state.queueIndex = 0;
    setSource(state.queue[0]);
    audio.play().catch(function (e) { console.warn('play blocked', e); });
    applyPlayerState();
  }

  function seekTo(id, ratio) {
    id = Number(id);
    if (!clipById[id]) return;
    ratio = Math.max(0, Math.min(1, ratio));

    // 点击的不是当前音频：先切换过去并播放，等元数据就绪后跳到指定位置
    if (id !== state.currentId) {
      clearQueue();
      state.pendingSeek = ratio;
      setSource(id);
      audio.play().catch(function (e) { console.warn('play blocked', e); });
      applyPlayerState();
      return;
    }

    // 当前音频但元数据尚未加载：记下位置，loadedmetadata 时再跳
    if (!isFinite(audio.duration) || audio.duration <= 0) {
      state.pendingSeek = ratio;
      return;
    }

    state.pendingSeek = null;
    audio.currentTime = ratio * audio.duration;
    updateProgressUI();
  }

  // 按轨道实际位置换算比例；鼠标移出轨道后由 seekTo 内部 clamp
  function seekFromPointer(track, clientX) {
    var rect = track.getBoundingClientRect();
    if (!rect.width) return;
    seekTo(track.getAttribute('data-track'), (clientX - rect.left) / rect.width);
  }

  function cycleSpeed() {
    var idx = SPEEDS.indexOf(state.speed);
    state.speed = SPEEDS[(idx + 1) % SPEEDS.length];
    audio.playbackRate = state.speed;
    $$('[data-speed]').forEach(function (b) { b.textContent = state.speed.toFixed(2).replace(/0$/, '') + '×'; });
  }

  /* ---------------- event binding ---------------- */
  function bindPlayerDom(root) {
    var scope = root || document;
    $$('[data-play]', scope).forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function (e) { e.preventDefault(); playClip(btn.getAttribute('data-play')); });
    });
    $$('[data-track]', scope).forEach(function (track) {
      if (track.dataset.bound) return;
      track.dataset.bound = '1';
      track.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        activeDrag = { track: track, pointerId: e.pointerId };
        document.body.classList.add('is-scrubbing');
        if (track.focus) {
          try { track.focus({ preventScroll: true }); } catch (err) { track.focus(); }
        }
        seekFromPointer(track, e.clientX);
      });
      track.addEventListener('keydown', function (e) {
        var id = Number(track.getAttribute('data-track'));
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          if (id !== state.currentId) { seekTo(id, e.key === 'ArrowRight' ? 0.1 : 0.9); return; }
          if (!isFinite(audio.duration) || audio.duration <= 0) return;
          audio.currentTime = Math.max(0, Math.min(audio.duration,
            audio.currentTime + (e.key === 'ArrowRight' ? 5 : -5)));
          updateProgressUI();
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          playClip(id);
        }
      });
    });
    $$('[data-expand]', scope).forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        var card = btn.closest('.clip-card');
        var text = $('.clip-text', card);
        var open = text.classList.toggle('clamped') === false;
        btn.textContent = open ? '收起 ↑' : '展开全文 ↓';
      });
    });
  }

  function bindGlobalEvents() {
    // 拖动定位：监听挂在 document 上，鼠标移出轨道后仍可持续定位。
    // 用 requestAnimationFrame 节流，避免高频 pointermove 反复 seek 造成卡顿。
    var dragFrame = null, dragX = 0, dragTrack = null;
    document.addEventListener('pointermove', function (e) {
      if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;
      dragX = e.clientX;
      dragTrack = activeDrag.track;
      if (dragFrame) return;
      dragFrame = requestAnimationFrame(function () {
        dragFrame = null;
        if (dragTrack) seekFromPointer(dragTrack, dragX);
      });
    }, { passive: true });

    function endDrag(e) {
      if (!activeDrag) return;
      if (e && e.pointerId !== undefined && e.pointerId !== activeDrag.pointerId) return;
      var track = activeDrag.track;
      activeDrag = null;
      document.body.classList.remove('is-scrubbing');
      // 收尾时补上最后一帧，保证松手位置就是最终定位
      if (dragFrame) {
        cancelAnimationFrame(dragFrame);
        dragFrame = null;
        if (e && typeof e.clientX === 'number') seekFromPointer(track, e.clientX);
      }
    }
    document.addEventListener('pointerup', endDrag);
    document.addEventListener('pointercancel', endDrag);
    window.addEventListener('blur', endDrag);

    document.addEventListener('click', function (e) {
      var speedBtn = e.target.closest('[data-speed]');
      if (speedBtn) { cycleSpeed(); return; }

      var allBtn = e.target.closest('[data-playall]');
      if (allBtn) {
        var comp = COMPARISONS.filter(function (c) { return c.no === allBtn.getAttribute('data-playall'); })[0];
        if (comp) {
          if (allBtn.getAttribute('data-active') === '1') { audio.pause(); clearQueue(); applyPlayerState(); }
          allBtn.textContent = '▶ 连续播放本组';
          $$('[data-playall]').forEach(function (b) { b.setAttribute('data-active', '0'); });
          var isFirst = state.currentId === comp.clips[0] && !audio.paused;
          if (!isFirst) {
            playGroup(comp.clips);
            allBtn.textContent = '❚❚ 停止播放';
            allBtn.setAttribute('data-active', '1');
          }
        }
        return;
      }

      var filterBtn = e.target.closest('[data-filter]');
      if (filterBtn) {
        activeFilter = filterBtn.getAttribute('data-filter');
        $$('[data-filter]').forEach(function (b) { b.classList.toggle('active', b === filterBtn); });
        renderLibrary();
      }
    });

    $('#library-search').addEventListener('input', function (e) {
      searchTerm = e.target.value;
      renderLibrary();
    });

    $('#np-toggle').addEventListener('click', function () {
      if (state.currentId !== null) playClip(state.currentId);
    });
    $('#np-close').addEventListener('click', function () {
      audio.pause(); clearQueue(); state.currentId = null; state.pendingSeek = null;
      $('#now-playing').hidden = true;
      applyPlayerState();
    });

    audio.addEventListener('loadedmetadata', function () {
      if (state.pendingSeek !== null && isFinite(audio.duration) && audio.duration > 0) {
        var target = state.pendingSeek;
        state.pendingSeek = null;
        audio.currentTime = target * audio.duration;
      }
      updateProgressUI();
    });
    audio.addEventListener('timeupdate', updateProgressUI);
    audio.addEventListener('play', function () { applyPlayerState(); });
    audio.addEventListener('pause', function () { applyPlayerState(); });
    audio.addEventListener('ended', function () {
      state.pendingSeek = null;
      if (state.queue.length) {
        state.queueIndex++;
        if (state.queueIndex < state.queue.length) {
          setSource(state.queue[state.queueIndex]);
          audio.play().catch(function (e) { console.warn('play blocked', e); });
          applyPlayerState();
          return;
        }
        clearQueue();
      }
      $$('[data-playall]').forEach(function (b) {
        b.textContent = '▶ 连续播放本组'; b.setAttribute('data-active', '0');
      });
      applyPlayerState();
    });

    // menu
    var toggle = $('#menu-toggle'), nav = $('#nav');
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('#nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    // nav highlight + scroll progress
    var sections = ['overview', 'method', 'comparisons', 'library', 'conclusion', 'limits'];
    var ticking = false;
    function onScroll() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      $('#scroll-progress').style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
      var active = '';
      sections.forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 130) active = id;
      });
      $$('#nav a').forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('href') === '#' + active);
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();
  }

  /* ---------------- reveal animation ---------------- */
  var revealObserver = null;
  function observeReveal(root) {
    var nodes = $$('.reveal:not(.in)', root || document);
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('in'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });
    }
    nodes.forEach(function (n) { revealObserver.observe(n); });
  }

  function initReveal() {
    $$('.section-head, .panel, .comparison, .conclusion-card, .limits-list li, .hero-stats .stat')
      .forEach(function (el) { el.classList.add('reveal'); });
    observeReveal();
    // 兜底：即使观察器未触发，也保证内容最终可见
    setTimeout(function () {
      $$('.reveal').forEach(function (el) { el.classList.add('in'); });
    }, 2500);
  }

  /* ---------------- boot ---------------- */
  renderWave();
  renderChart();
  renderComparisons();
  renderFilters();
  renderConclusion();
  renderLibrary();
  bindPlayerDom(document);
  bindGlobalEvents();
  initReveal();
})();
