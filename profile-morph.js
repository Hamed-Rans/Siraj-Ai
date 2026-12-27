/* =====================================================================
   Studio Dahept — Liquid Glass Oval Profile Pill <-> Control Panel
   + 8 Minimal SVG Avatars (window.DaheptAvatars)
   Extracted & adapted for Siraj-Ai
   ===================================================================== */
(function () {
  'use strict';

  /* -------------------------------------------------------------------
     1. 8 Minimal Studio Dahept SVG Avatars (window.DaheptAvatars)
     ------------------------------------------------------------------- */
  var MINIMAL_AVATARS = [
    {
      id: 'stargazer',
      name: 'نور شب',
      svg: '<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="pmAv1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#1e3a8a"/><stop offset="1" stop-color="#0ea5e9"/></linearGradient></defs><rect width="48" height="48" fill="url(#pmAv1)"/><circle cx="36" cy="12" r="3" fill="#fde68a" opacity="0.9"/><circle cx="24" cy="24" r="11" fill="#0f172a" opacity="0.45"/><circle cx="24" cy="25" r="9.5" fill="#e0f2fe"/><rect x="19" y="23" width="3" height="4.5" rx="1.5" fill="#0f172a"/><rect x="26" y="23" width="3" height="4.5" rx="1.5" fill="#0f172a"/><path d="M21 30.2c1.6 1.3 4.4 1.3 6 0" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>'
    },
    {
      id: 'cat',
      name: 'گربه آرام',
      svg: '<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="pmAv2" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#334155"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs><rect width="48" height="48" fill="url(#pmAv2)"/><path d="M13 21L15 11l7 5h4l7-5 2 10c1 8-4 15-11 15s-12-7-11-15Z" fill="#f8fafc"/><circle cx="19.5" cy="24.5" r="2.1" fill="#0f172a"/><circle cx="28.5" cy="24.5" r="2.1" fill="#0f172a"/><path d="M22.5 28.5l1.5 1.3 1.5-1.3" stroke="#0f172a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
    },
    {
      id: 'owl',
      name: 'جغد دانا',
      svg: '<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="pmAv3" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#0f766e"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs><rect width="48" height="48" fill="url(#pmAv3)"/><rect x="11" y="13" width="26" height="24" rx="12" fill="#fef3c7"/><circle cx="19" cy="24" r="5" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/><circle cx="29" cy="24" r="5" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/><circle cx="19" cy="24" r="2" fill="#0f172a"/><circle cx="29" cy="24" r="2" fill="#0f172a"/><path d="M24 27.5l-2 2.8h4l-2-2.8Z" fill="#d97706"/></svg>'
    },
    {
      id: 'cosmo',
      name: 'کاوشگر',
      svg: '<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="pmAv4" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#020617"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs><rect width="48" height="48" fill="url(#pmAv4)"/><circle cx="24" cy="25" r="13" fill="#f1f5f9"/><rect x="14.5" y="18.5" width="19" height="12" rx="6" fill="#0f172a"/><circle cx="20.5" cy="24.5" r="2" fill="#38bdf8"/><circle cx="27.5" cy="24.5" r="2" fill="#38bdf8"/><path d="M18 21.5h4" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/></svg>'
    },
    {
      id: 'fox',
      name: 'روباه کویر',
      svg: '<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="pmAv5" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#9a3412"/><stop offset="1" stop-color="#fb923c"/></linearGradient></defs><rect width="48" height="48" fill="url(#pmAv5)"/><path d="M12 12l7 6h10l7-6 1 13-13 13-13-13 1-13Z" fill="#fff7ed"/><path d="M12 12l7 6-5 6-3-2 1-10Zm24 0-7 6 5 6 3-2-1-10Z" fill="#ea580c"/><circle cx="19.5" cy="25" r="2" fill="#1c1917"/><circle cx="28.5" cy="25" r="2" fill="#1c1917"/><circle cx="24" cy="30.5" r="2.2" fill="#1c1917"/></svg>'
    },
    {
      id: 'bot',
      name: 'یار سراج',
      svg: '<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="pmAv6" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#0891b2"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient></defs><rect width="48" height="48" fill="url(#pmAv6)"/><line x1="24" y1="9" x2="24" y2="15" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="9" r="2.4" fill="#fde68a"/><rect x="11" y="15" width="26" height="21" rx="9" fill="#f8fafc"/><rect x="15" y="20" width="18" height="10" rx="5" fill="#0f172a"/><circle cx="20.5" cy="25" r="2.1" fill="#22d3ee"/><circle cx="27.5" cy="25" r="2.1" fill="#22d3ee"/></svg>'
    },
    {
      id: 'panda',
      name: 'پاندا آرام',
      svg: '<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="pmAv7" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#e2e8f0"/><stop offset="1" stop-color="#94a3b8"/></linearGradient></defs><rect width="48" height="48" fill="url(#pmAv7)"/><circle cx="14.5" cy="15.5" r="5" fill="#1e293b"/><circle cx="33.5" cy="15.5" r="5" fill="#1e293b"/><circle cx="24" cy="26" r="12.5" fill="#ffffff"/><ellipse cx="19" cy="25" rx="3.4" ry="4.2" transform="rotate(-14 19 25)" fill="#1e293b"/><ellipse cx="29" cy="25" rx="3.4" ry="4.2" transform="rotate(14 29 25)" fill="#1e293b"/><circle cx="19.5" cy="24.5" r="1.2" fill="#ffffff"/><circle cx="28.5" cy="24.5" r="1.2" fill="#ffffff"/><ellipse cx="24" cy="29.5" rx="2.3" ry="1.5" fill="#1e293b"/></svg>'
    },
    {
      id: 'spirit',
      name: 'ابرک',
      svg: '<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="pmAv8" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#4f46e5"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs><rect width="48" height="48" fill="url(#pmAv8)"/><path d="M13 28c0-7.5 4.8-13 11-13s11 5.5 11 13c0 4-1.5 7-3.5 7-1.6 0-2.5-1.5-3.8-1.5s-2.2 1.5-3.7 1.5-2.4-1.5-3.7-1.5S18.1 35 16.5 35c-2 0-3.5-3-3.5-7Z" fill="#faf5ff"/><circle cx="20" cy="24.5" r="1.9" fill="#312e81"/><circle cx="28" cy="24.5" r="1.9" fill="#312e81"/><circle cx="16.8" cy="27.2" r="1.8" fill="#f472b6" opacity="0.45"/><circle cx="31.2" cy="27.2" r="1.8" fill="#f472b6" opacity="0.45"/></svg>'
    }
  ];

  /* -------------------------------------------------------------------
     2. Spring Physics Engine (Damped Harmonic Oscillator — 60fps)
     ------------------------------------------------------------------- */
  function SpringValue(initial, config) {
    config = config || {};
    this.value = initial;
    this.target = initial;
    this.velocity = 0;
    this.stiffness = config.stiffness !== undefined ? config.stiffness : 250;
    this.damping = config.damping !== undefined ? config.damping : 19;
    this.mass = config.mass !== undefined ? config.mass : 1;
  }
  SpringValue.prototype.setConfig = function (cfg) {
    if (cfg.stiffness !== undefined) this.stiffness = cfg.stiffness;
    if (cfg.damping !== undefined) this.damping = cfg.damping;
    if (cfg.mass !== undefined) this.mass = cfg.mass;
  };
  SpringValue.prototype.setTarget = function (next) {
    this.target = next;
  };
  SpringValue.prototype.step = function (dt) {
    var safeDt = Math.min(dt, 0.032);
    var force = -this.stiffness * (this.value - this.target);
    var dampingForce = -this.damping * this.velocity;
    var acceleration = (force + dampingForce) / this.mass;
    this.velocity += acceleration * safeDt;
    this.value += this.velocity * safeDt;
  };
  SpringValue.prototype.isSettled = function () {
    return Math.abs(this.target - this.value) < 0.05 && Math.abs(this.velocity) < 0.05;
  };

  var PROFILE_SPRING = {
    open: { stiffness: 245, damping: 20.5, mass: 1.0 },
    close: { stiffness: 270, damping: 24.8, mass: 1.0 },
    resize: { stiffness: 215, damping: 18.5, mass: 1.0 },
    hover: { stiffness: 310, damping: 20, mass: 0.9 }
  };

  var AVATAR_STORAGE_KEY = 'dahept_minimal_avatar';
  var NOTIF_STORAGE_KEY = 'siraj_notif_history_v1';
  var NOTIF_SEEN_KEY = 'siraj_notif_seen_ts_v1';
  var LEVEL_MAP = { beginner: 'مبتدی', intermediate: 'متوسط', advanced: 'پیشرفته' };

  var profileState = {
    open: false,
    selectedAvatarId: 'stargazer',
    notifPeekOpen: false,
    baseW: 228,
    baseH: 52,
    openTargetW: 282,
    openTargetH: 220,
    rafId: null,
    lastTime: 0
  };

  try {
    var savedAv = localStorage.getItem(AVATAR_STORAGE_KEY);
    if (savedAv && MINIMAL_AVATARS.some(function (a) { return a.id === savedAv; })) {
      profileState.selectedAvatarId = savedAv;
    }
  } catch (_) {}

  var profileSprings = {
    p: new SpringValue(0, PROFILE_SPRING.close),
    h: new SpringValue(220, PROFILE_SPRING.resize),
    scale: new SpringValue(1, PROFILE_SPRING.hover)
  };

  function isMobileViewport() {
    return window.innerWidth <= 760;
  }

  function getEls() {
    return {
      leftIslands: document.getElementById('ghLeftIslands'),
      island: document.getElementById('ghProfileIsland'),
      backdrop: document.getElementById('pmBackdrop'),
      shell: document.getElementById('profileMorphShell'),
      btnFace: document.getElementById('pmBtnFace'),
      menuContent: document.getElementById('pmMenuContent'),
      headerSlot: document.getElementById('pmHeaderAvatarSlot'),
      menuSlot: document.getElementById('pmMenuAvatarSlot'),
      userName: document.getElementById('pmUserName'),
      ovalName: document.getElementById('pmOvalName'),
      ovalLevel: document.getElementById('pmOvalLevel'),
      ovalBellDot: document.getElementById('pmOvalBellDot'),
      notifDrawer: document.getElementById('pmNotifDrawer'),
      notifList: document.getElementById('pmNotifDrawerList'),
      notifCount: document.getElementById('pmNotifCountPill'),
      lockTile: document.getElementById('pmTileLock'),
      lockPill: document.getElementById('pmLockStatusPill')
    };
  }

  function measureClosedDimensions() {
    var els = getEls();
    if (isMobileViewport()) {
      profileState.baseW = 48;
      profileState.baseH = 48;
    } else {
      profileState.baseH = 52;
      var measured = 228;
      if (els.btnFace) {
        var prevW = els.btnFace.style.width;
        els.btnFace.style.width = 'auto';
        var w = Math.ceil(els.btnFace.scrollWidth) + 2;
        els.btnFace.style.width = prevW;
        if (w >= 180) measured = Math.min(286, w);
      }
      profileState.baseW = measured;
    }

    if (els.leftIslands) {
      els.leftIslands.style.width = profileState.baseW + 'px';
      els.leftIslands.style.height = profileState.baseH + 'px';
    }
    if (els.island) {
      els.island.style.width = profileState.baseW + 'px';
      els.island.style.height = profileState.baseH + 'px';
    }
  }

  function getCurrentAvatar() {
    return MINIMAL_AVATARS.find(function (a) { return a.id === profileState.selectedAvatarId; }) || MINIMAL_AVATARS[0];
  }

  function getUploadedPhoto() {
    try {
      var explicitMinimal = localStorage.getItem(AVATAR_STORAGE_KEY);
      if (explicitMinimal) return '';
      var img = localStorage.getItem('siraj-profile-img') || '';
      if (img) return img;
    } catch (_) {}
    if (window.settings && window.settings.profileImage) {
      return window.settings.profileImage;
    }
    return '';
  }

  function renderSelectedAvatar() {
    var els = getEls();
    var uploaded = getUploadedPhoto();
    var html;
    if (uploaded) {
      html = '<img src="' + uploaded + '" alt="" draggable="false" style="width:100%;height:100%;object-fit:cover;display:block;">';
    } else {
      html = getCurrentAvatar().svg;
    }
    if (els.headerSlot) els.headerSlot.innerHTML = html;
    if (els.menuSlot) els.menuSlot.innerHTML = html;
  }

  function syncUserMeta() {
    var els = getEls();
    var name = 'کاربر';
    var levelTxt = 'زبان‌آموز سراج';
    try {
      var raw = localStorage.getItem('siraj-profile');
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.name && String(p.name).trim()) name = String(p.name).trim();
        if (p && p.levelLabel && String(p.levelLabel).trim()) {
          levelTxt = String(p.levelLabel).trim();
        } else if (p && p.level && LEVEL_MAP[p.level]) {
          levelTxt = LEVEL_MAP[p.level];
        }
      }
    } catch (_) {}
    try {
      if (window.settings && window.settings.userLevel && LEVEL_MAP[window.settings.userLevel]) {
        levelTxt = LEVEL_MAP[window.settings.userLevel];
      }
    } catch (_) {}

    if (els.userName) els.userName.textContent = name;
    if (els.ovalName) els.ovalName.textContent = name;
    if (els.ovalLevel) els.ovalLevel.textContent = levelTxt;

    if (els.lockPill && els.lockTile) {
      var hasPass = false;
      try {
        hasPass = !!(window.settings && window.settings.passwordEnabled && window.settings.password);
      } catch (_) {}
      els.lockPill.textContent = hasPass ? 'فعال' : 'باز';
      els.lockTile.classList.toggle('is-active-good', hasPass);
    }

    if (!profileState.open) {
      measureClosedDimensions();
      applyProfileFrame();
    }
  }

  function toFaDigits(val) {
    var fa = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(val).replace(/\d/g, function (d) { return fa[+d]; });
  }

  function readNotifHistory() {
    try {
      var raw = localStorage.getItem(NOTIF_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function escapeNotifHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderNotifDrawer() {
    var els = getEls();
    var list = readNotifHistory();
    var seen = 0;
    try { seen = parseInt(localStorage.getItem(NOTIF_SEEN_KEY) || '0', 10) || 0; } catch (_) {}
    var unseen = list.filter(function (n) {
      return (n.ts || 0) > seen && (n.type === 'pre' || n.type === 'end');
    }).length;

    if (els.notifCount) {
      els.notifCount.textContent = unseen > 9 ? '۹+' : toFaDigits(unseen);
      els.notifCount.style.opacity = unseen > 0 ? '1' : '0.6';
    }
    if (els.ovalBellDot) {
      els.ovalBellDot.classList.toggle('is-visible', unseen > 0);
    }

    if (!els.notifList) return;
    if (!list.length) {
      els.notifList.innerHTML =
        '<div class="pm-drawer-empty">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' +
          '<span>اعلان جدیدی ثبت نشده</span>' +
        '</div>';
      return;
    }

    var recent = list.slice(-5).reverse();
    els.notifList.innerHTML = recent.map(function (n) {
      var dotColor = n.type === 'end' ? 'var(--pm-plus)' : (n.type === 'pre' ? 'var(--pm-accent)' : 'var(--pm-good)');
      var title = n.title || n.text || 'یادآوری برنامه';
      return (
        '<div class="pm-drawer-item">' +
          '<span class="pm-drawer-dot" style="background:' + dotColor + '"></span>' +
          '<span class="pm-drawer-text">' + escapeNotifHtml(title) + '</span>' +
        '</div>'
      );
    }).join('');
  }

  /* -------------------------------------------------------------------
     3. Continuous Morph Frame & Physics Loop (Oval <-> Control Panel)
     ------------------------------------------------------------------- */
  function applyProfileFrame() {
    var els = getEls();
    if (!els.shell || !els.btnFace || !els.menuContent) return;

    var baseW = profileState.baseW;
    var baseH = profileState.baseH;
    var baseR = baseH / 2;

    var rawP = profileSprings.p.value;
    var p = Math.max(0, Math.min(1, rawP));
    var geoP = Math.max(0, rawP);

    var curW = baseW + (profileState.openTargetW - baseW) * geoP;
    var curH = baseH + (profileSprings.h.value - baseH) * geoP;
    var curR = baseR + (28 - baseR) * p;

    els.shell.style.width = curW.toFixed(2) + 'px';
    els.shell.style.height = curH.toFixed(2) + 'px';
    els.shell.style.borderRadius = curR.toFixed(2) + 'px';
    els.shell.style.transform = 'scale(' + profileSprings.scale.value.toFixed(4) + ')';

    var menuOpacity = Math.max(0, Math.min(1, (p - 0.24) / 0.54));
    var menuScale = 0.28 + 0.72 * p;
    els.menuContent.style.opacity = menuOpacity.toFixed(3);
    els.menuContent.style.transform = 'scale(' + menuScale.toFixed(4) + ')';
    els.menuContent.style.pointerEvents = p > 0.45 ? 'auto' : 'none';

    var btnOpacity = Math.max(0, Math.min(1, (0.36 - p) / 0.34));
    var btnScale = 0.88 + 0.12 * btnOpacity;
    els.btnFace.style.opacity = btnOpacity.toFixed(3);
    els.btnFace.style.transform = 'scale(' + btnScale.toFixed(4) + ')';
    els.btnFace.style.pointerEvents = p < 0.22 ? 'auto' : 'none';
  }

  function startProfilePhysics() {
    if (profileState.rafId) return;
    profileState.lastTime = performance.now();

    function tick(now) {
      var dt = (now - profileState.lastTime) / 1000;
      profileState.lastTime = now;

      profileSprings.p.step(dt);
      profileSprings.h.step(dt);
      profileSprings.scale.step(dt);

      applyProfileFrame();

      var pSettled =
        Math.abs(profileSprings.p.target - profileSprings.p.value) < 0.0015 &&
        Math.abs(profileSprings.p.velocity) < 0.002;
      var hSettled = profileSprings.h.isSettled();
      var sSettled =
        Math.abs(profileSprings.scale.target - profileSprings.scale.value) < 0.0015 &&
        Math.abs(profileSprings.scale.velocity) < 0.002;

      if (pSettled && hSettled && sSettled) {
        profileSprings.p.value = profileSprings.p.target;
        profileSprings.p.velocity = 0;
        profileSprings.scale.value = profileSprings.scale.target;
        profileSprings.scale.velocity = 0;
        applyProfileFrame();
        profileState.rafId = null;
      } else {
        profileState.rafId = requestAnimationFrame(tick);
      }
    }

    profileState.rafId = requestAnimationFrame(tick);
  }

  function syncProfileHeight(isOpening) {
    var els = getEls();
    if (!els.menuContent) return;
    var targetW = isMobileViewport() ? Math.min(282, window.innerWidth - 28) : Math.max(282, profileState.baseW);
    profileState.openTargetW = targetW;
    els.menuContent.style.width = targetW + 'px';
    var measuredH = Math.min(els.menuContent.offsetHeight + 2, window.innerHeight - 86);
    profileState.openTargetH = Math.max(120, measuredH);

    if (isOpening) {
      profileSprings.h.value = profileState.openTargetH;
      profileSprings.h.target = profileState.openTargetH;
      profileSprings.h.velocity = 0;
    } else if (profileState.open) {
      profileSprings.h.setConfig(PROFILE_SPRING.resize);
      profileSprings.h.setTarget(profileState.openTargetH);
      startProfilePhysics();
    }
  }

  /* -------------------------------------------------------------------
     4. Open / Close / Actions
     ------------------------------------------------------------------- */
  function openProfileMenu() {
    var els = getEls();
    if (!els.shell || profileState.open) return;

    var legacyNotif = document.getElementById('notifPanel');
    if (legacyNotif && legacyNotif.classList.contains('open')) {
      legacyNotif.classList.remove('open');
    }

    measureClosedDimensions();
    profileState.open = true;
    document.body.classList.add('profile-open');
    if (els.backdrop) els.backdrop.classList.add('open');
    els.shell.classList.add('is-open');

    syncUserMeta();
    renderSelectedAvatar();
    renderNotifDrawer();
    syncProfileHeight(true);

    profileSprings.scale.setTarget(1);
    profileSprings.p.setConfig(PROFILE_SPRING.open);
    profileSprings.p.setTarget(1);
    startProfilePhysics();
  }

  function closeProfileMenu() {
    var els = getEls();
    if (!els.shell || !profileState.open) return;

    profileState.open = false;
    document.body.classList.remove('profile-open');
    if (els.backdrop) els.backdrop.classList.remove('open');
    els.shell.classList.remove('is-open');

    profileSprings.scale.setTarget(1);
    profileSprings.p.setConfig(PROFILE_SPRING.close);
    profileSprings.p.setTarget(0);
    startProfilePhysics();
  }

  function toggleProfileMenu(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (profileState.open) closeProfileMenu();
    else openProfileMenu();
  }

  function toggleNotifPeek(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    var els = getEls();
    profileState.notifPeekOpen = !profileState.notifPeekOpen;
    if (els.notifDrawer) {
      els.notifDrawer.classList.toggle('is-hidden', !profileState.notifPeekOpen);
    }
    if (profileState.notifPeekOpen) {
      renderNotifDrawer();
      try { localStorage.setItem(NOTIF_SEEN_KEY, String(Date.now())); } catch (_) {}
      setTimeout(renderNotifDrawer, 160);
    }
    requestAnimationFrame(function () { syncProfileHeight(false); });
  }

  function handlePmBell(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    closeProfileMenu();
    if (typeof window.__toggleNotifPanel === 'function') {
      window.__toggleNotifPanel();
    }
  }

  function handlePmLock(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    closeProfileMenu();
    if (typeof window.lockNow === 'function') {
      setTimeout(function () { window.lockNow(); }, 180);
    }
  }

  function handlePmPlus(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    closeProfileMenu();
    if (typeof window.handleSubscriptionClick === 'function') {
      window.handleSubscriptionClick();
    } else if (typeof window.toast === 'function') {
      window.toast('طرح‌های اشتراک سراج به‌زودی فعال می‌شوند', 'info');
    }
  }

  function handlePmSettings(e, tab) {
    if (e && e.stopPropagation) e.stopPropagation();
    closeProfileMenu();
    if (typeof window.openSettings === 'function') {
      if (tab) window.openSettings(tab);
      else window.openSettings();
    }
  }

  function handlePmClearNotifs(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    try { localStorage.setItem(NOTIF_STORAGE_KEY, '[]'); } catch (_) {}
    renderNotifDrawer();
    if (typeof window.__clearPmNotifs === 'function') {
      try { window.__clearPmNotifs(); } catch (_) {}
    }
    requestAnimationFrame(function () { syncProfileHeight(false); });
  }

  /* -------------------------------------------------------------------
     5. Bind Events & Public API
     ------------------------------------------------------------------- */
  function bindShellEvents() {
    var els = getEls();
    if (!els.shell || els.shell.dataset.pmBound) return;
    els.shell.dataset.pmBound = '1';

    els.shell.addEventListener('click', function (e) {
      if (!profileState.open) {
        if (e.target.closest('#pmOvalBell') || e.target.closest('#pmOvalLock')) return;
        e.stopPropagation();
        openProfileMenu();
      }
    });

    els.shell.addEventListener('pointerdown', function (e) {
      if (!profileState.open && !e.target.closest('#pmOvalBell') && !e.target.closest('#pmOvalLock')) {
        profileSprings.scale.setTarget(0.97);
        startProfilePhysics();
      }
    });

    els.shell.addEventListener('pointerup', function () {
      if (!profileState.open) {
        profileSprings.scale.setTarget(1);
        startProfilePhysics();
      }
    });

    els.shell.addEventListener('mouseenter', function () {
      if (!profileState.open) {
        profileSprings.scale.setTarget(1.015);
        startProfilePhysics();
      }
    });

    els.shell.addEventListener('mouseleave', function () {
      if (!profileState.open) {
        profileSprings.scale.setTarget(1);
        startProfilePhysics();
      }
    });
  }

  function ensureBackdropInHeader() {
    var bd = document.getElementById('pmBackdrop');
    var header = document.getElementById('sirajGlobalHeader') || document.querySelector('.siraj-global-header');
    if (bd && header && bd.parentNode !== header) {
      header.insertBefore(bd, header.firstChild);
    }
  }

  function initProfileMorph() {
    ensureBackdropInHeader();
    bindShellEvents();
    syncUserMeta();
    renderSelectedAvatar();
    renderNotifDrawer();
    measureClosedDimensions();
    applyProfileFrame();
    setTimeout(function () {
      syncUserMeta();
      measureClosedDimensions();
      if (!profileState.open) applyProfileFrame();
    }, 350);
  }

  document.addEventListener('click', function (e) {
    if (!profileState.open) return;
    if (!e.target.closest('#profileMorphShell')) {
      closeProfileMenu();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && profileState.open) {
      closeProfileMenu();
    }
  });

  window.addEventListener('resize', function () {
    measureClosedDimensions();
    if (profileState.open) {
      syncProfileHeight(false);
    } else {
      applyProfileFrame();
    }
  });

  setInterval(renderNotifDrawer, 15000);

  // Expose public APIs
  window.DaheptAvatars = {
    list: MINIMAL_AVATARS,
    getCurrent: getCurrentAvatar,
    setById: function (id) {
      if (!MINIMAL_AVATARS.some(function (a) { return a.id === id; })) return false;
      profileState.selectedAvatarId = id;
      try { localStorage.setItem(AVATAR_STORAGE_KEY, id); } catch (_) {}
      renderSelectedAvatar();
      return true;
    }
  };

  window.toggleProfileMenu = toggleProfileMenu;
  window.openProfileMenu = openProfileMenu;
  window.closeProfileMenu = closeProfileMenu;
  window.pmToggleNotifPeek = toggleNotifPeek;
  window.pmHandleBell = handlePmBell;
  window.pmHandleLock = handlePmLock;
  window.pmHandlePlus = handlePmPlus;
  window.pmHandleSettings = handlePmSettings;
  window.pmClearNotifs = handlePmClearNotifs;
  window.__renderPmNotifs = renderNotifDrawer;
  window.__syncPmProfile = function () {
    syncUserMeta();
    renderSelectedAvatar();
    renderNotifDrawer();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProfileMorph);
  } else {
    initProfileMorph();
  }
})();
