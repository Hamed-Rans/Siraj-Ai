/* Focused interaction layer for the Siraj AI workspace. */
(function () {
  'use strict';

  if (window.__sirajAiRedesignLoaded) return;
  window.__sirajAiRedesignLoaded = true;

  var TOUR_KEY = 'siraj_ai_picker_tour_v1';
  var THINKING_LABELS = { auto: 'خودکار', low: 'کم', medium: 'متوسط', high: 'زیاد' };
  var pickerPointer = null;
  var activeMotion = null;
  var islandRenderFrame = null;

  function getSettings() {
    try { return typeof settings !== 'undefined' ? settings : {}; } catch (_) { return {}; }
  }
  function getConfig() {
    try { return typeof APP_CONFIG !== 'undefined' ? APP_CONFIG : {}; } catch (_) { return {}; }
  }
  function getModels() {
    var s = getSettings();
    var cfg = getConfig();
    var models = Array.isArray(s.models) && s.models.length ? s.models : cfg.models;
    return Array.isArray(models) ? models : [];
  }
  function getDialects() {
    var cfg = getConfig();
    return Array.isArray(cfg.dialects) ? cfg.dialects : [];
  }
  function escape(value) {
    if (typeof window.escapeHtml === 'function') return window.escapeHtml(value == null ? '' : String(value));
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function currentPickerId(kind) {
    var s = getSettings();
    if (kind === 'model') return s.selectedModel || (getModels()[0] && getModels()[0].id) || 'hakim';
    return s.dialect || (getDialects()[0] && getDialects()[0].id) || 'fusha';
  }
  function getItems(kind) { return kind === 'model' ? getModels() : getDialects(); }

  function pickerButtonMarkup(kind, items, selectedId) {
    if (!items.length) return '';
    var index = items.findIndex(function (item) { return item.id === selectedId; });
    if (index < 0) index = 0;
    var item = items[index];
    var icon = kind === 'model'
      ? '<span class="ai-wheel-icon" aria-hidden="true">' + escape(item.emoji || '✦') + '</span>'
      : '<span class="ai-wheel-icon" aria-hidden="true"><svg viewBox="0 0 24 24">' + (item.icon || '<path d="M5 12h14M12 5v14"/>') + '</svg></span>';
    var subtitle = kind === 'model' ? (item.desc || 'مدل گفتگو') : 'گویش و لحن پاسخ';
    var label = kind === 'model' ? 'انتخاب مدل هوشواره' : 'انتخاب لهجه عربی';
    return '<button type="button" class="ai-wheel-picker-button" data-wheel-kind="' + kind + '" data-index="' + index + '" role="button" tabindex="0" aria-label="' + label + '، ' + escape(item.name) + '" aria-valuetext="' + escape(item.name) + '" title="برای تغییر، نگه‌دار و بالا/پایین بکش یا اسکرول کن">' +
      icon +
      '<span class="ai-wheel-copy"><span class="ai-wheel-value">' + escape(item.name) + '</span><small class="ai-wheel-subtitle">' + escape(subtitle) + '</small></span>' +
      '<span class="ai-wheel-motion" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m7 9 5-5 5 5M17 15l-5 5-5-5"/></svg><small>بکش</small></span>' +
      '</button>';
  }

  function syncWheelPicker(kind, selectedId, animated) {
    var items = getItems(kind);
    if (!items.length) return;
    var index = items.findIndex(function (item) { return item.id === selectedId; });
    if (index < 0) index = 0;
    var item = items[index];
    var ids = kind === 'model' ? ['cptModelsRow', 'adiModelsRow'] : ['cptDialectsRow', 'adiDialectsRow'];
    ids.forEach(function (id) {
      var root = document.getElementById(id);
      if (!root) return;
      var button = root.querySelector('.ai-wheel-picker-button');
      if (!button) {
        root.innerHTML = pickerButtonMarkup(kind, items, selectedId);
        return;
      }
      var value = button.querySelector('.ai-wheel-value');
      var subtitle = button.querySelector('.ai-wheel-subtitle');
      var icon = button.querySelector('.ai-wheel-icon');
      var name = String(item.name || '');
      var sub = kind === 'model' ? (item.desc || 'مدل گفتگو') : 'گویش و لحن پاسخ';
      button.dataset.index = String(index);
      button.setAttribute('aria-valuetext', name);
      button.setAttribute('aria-label', (kind === 'model' ? 'انتخاب مدل هوشواره، ' : 'انتخاب لهجه عربی، ') + name);
      if (icon) {
        if (kind === 'model') icon.textContent = item.emoji || '✦';
        else icon.innerHTML = '<svg viewBox="0 0 24 24">' + (item.icon || '<path d="M5 12h14M12 5v14"/>') + '</svg>';
      }
      if (subtitle) subtitle.textContent = sub;
      if (value) {
        if (!animated) {
          value.textContent = name;
          value.classList.remove('is-changing');
        } else {
          var sequence = (Number(button.dataset.changeSequence) || 0) + 1;
          button.dataset.changeSequence = String(sequence);
          value.classList.add('is-changing');
          window.setTimeout(function () {
            if (!document.body.contains(button) || button.dataset.changeSequence !== String(sequence)) return;
            value.textContent = name;
            requestAnimationFrame(function () { value.classList.remove('is-changing'); });
          }, 72);
        }
      }
    });
  }

  function syncThinkingControls() {
    var s = getSettings();
    var level = s.thinkingLevel || (s.thinking ? 'high' : 'auto');
    if (!THINKING_LABELS[level]) level = 'auto';
    [['adiThinkingLabel', 'adiThinkingBtn'], ['composerThinkingLabel', 'composerThinkingBtn']].forEach(function (pair) {
      var label = document.getElementById(pair[0]);
      var button = document.getElementById(pair[1]);
      if (label) label.textContent = THINKING_LABELS[level];
      if (button) {
        button.dataset.level = level;
        button.title = 'میزان تفکر: ' + THINKING_LABELS[level];
      }
    });
    document.querySelectorAll('.ai-thinking-option').forEach(function (option) {
      var active = option.dataset.level === level;
      option.classList.toggle('active', active);
      option.setAttribute('aria-checked', active ? 'true' : 'false');
    });
  }

  function syncDynamicIslandComposer() {
    var island = document.getElementById('aiDynamicIsland');
    var input = document.getElementById('aiIslandInput');
    var action = document.getElementById('adiVoiceBtn');
    var preview = document.getElementById('imagePreviewWrap');
    if (!island) return;
    var hasFile = !!(preview && preview.children.length);
    var hasContent = !!((input && input.value.trim()) || hasFile);
    island.classList.toggle('has-content', hasContent);
    island.classList.toggle('has-file', hasFile);
    if (action) {
      action.classList.toggle('has-content', hasContent);
      action.title = hasContent ? 'ارسال پیام' : 'تبدیل ویس به متن';
      action.setAttribute('aria-label', hasContent ? 'ارسال پیام' : 'تبدیل ویس به متن');
    }
    if (input && input.tagName === 'TEXTAREA') {
      input.style.height = 'auto';
      input.style.height = Math.min(90, Math.max(32, input.scrollHeight)) + 'px';
      input.style.overflowY = input.scrollHeight > 90 ? 'auto' : 'hidden';
    }
  }

  function setTutorialSeen() {
    try { localStorage.setItem(TOUR_KEY, '1'); } catch (_) {}
    document.querySelectorAll('.ai-picker-tour').forEach(function (tip) {
      tip.classList.remove('visible');
      tip.setAttribute('aria-hidden', 'true');
    });
  }
  function showPickerTutorial(wrap) {
    var seen = false;
    try { seen = localStorage.getItem(TOUR_KEY) === '1'; } catch (_) {}
    if (seen || !wrap) return;
    var tipId = wrap.id === 'adiPlusWrap' ? 'adiPickerTour' : 'composerPickerTour';
    var tip = document.getElementById(tipId);
    if (!tip) return;
    window.setTimeout(function () {
      if (!wrap.classList.contains('open')) return;
      tip.classList.add('visible');
      tip.setAttribute('aria-hidden', 'false');
    }, 55);
  }
  window.dismissAiPickerTour = function (ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    setTutorialSeen();
  };

  window.renderPlusTrayPills = function () {
    var models = getModels();
    var dialects = getDialects();
    var modelId = currentPickerId('model');
    var dialectId = currentPickerId('dialect');
    ['cptModelsRow', 'adiModelsRow'].forEach(function (id) {
      var root = document.getElementById(id);
      if (root) root.innerHTML = pickerButtonMarkup('model', models, modelId);
    });
    ['cptDialectsRow', 'adiDialectsRow'].forEach(function (id) {
      var root = document.getElementById(id);
      if (root) root.innerHTML = pickerButtonMarkup('dialect', dialects, dialectId);
    });
    syncThinkingControls();
    syncDynamicIslandComposer();
  };

  function selectWheelItem(kind, step) {
    var items = getItems(kind);
    if (!items.length) return;
    var selectedId = currentPickerId(kind);
    var oldIndex = items.findIndex(function (item) { return item.id === selectedId; });
    if (oldIndex < 0) oldIndex = 0;
    var nextIndex = ((oldIndex + step) % items.length + items.length) % items.length;
    if (nextIndex === oldIndex) return;
    var item = items[nextIndex];
    var s = getSettings();
    if (kind === 'model') {
      s.selectedModel = item.id;
      try { if (typeof saveSettings === 'function') saveSettings(); } catch (_) {}
      try { if (typeof window.renderModelsDropdown === 'function') window.renderModelsDropdown(); } catch (_) {}
    } else {
      s.dialect = item.id;
      try { if (typeof saveSettings === 'function') saveSettings(); } catch (_) {}
      try {
        if (typeof window.renderDropdown === 'function' && typeof APP_CONFIG !== 'undefined') {
          window.renderDropdown('dialectDD', APP_CONFIG.dialects, item.id, 'dialect');
        }
      } catch (_) {}
    }
    syncWheelPicker(kind, item.id, true);
    if (kind === 'model') syncWheelPicker('dialect', currentPickerId('dialect'), false);
    syncThinkingControls();
    syncDynamicIslandComposer();
    setTutorialSeen();
  }

  function installPickerEvents(root) {
    if (!root || root.dataset.wheelBound === '1') return;
    root.dataset.wheelBound = '1';
    root.addEventListener('pointerdown', function (ev) {
      var button = ev.target.closest('.ai-wheel-picker-button');
      if (!button || ev.button !== undefined && ev.button !== 0) return;
      pickerPointer = { id: ev.pointerId, button: button, lastY: ev.clientY, distance: 0, moved: false };
      button.classList.add('is-dragging');
      try { button.setPointerCapture(ev.pointerId); } catch (_) {}
      ev.preventDefault();
    });
    root.addEventListener('pointermove', function (ev) {
      if (!pickerPointer || pickerPointer.id !== ev.pointerId) return;
      var dy = ev.clientY - pickerPointer.lastY;
      pickerPointer.lastY = ev.clientY;
      pickerPointer.distance += dy;
      if (Math.abs(pickerPointer.distance) < 22) return;
      var direction = pickerPointer.distance < 0 ? 1 : -1;
      pickerPointer.distance += pickerPointer.distance < 0 ? 22 : -22;
      pickerPointer.moved = true;
      selectWheelItem(pickerPointer.button.dataset.wheelKind, direction);
      ev.preventDefault();
    });
    function endPointer(ev) {
      if (!pickerPointer || ev && pickerPointer.id !== ev.pointerId) return;
      var button = pickerPointer.button;
      if (button) {
        button.classList.remove('is-dragging');
        if (pickerPointer.moved) button.dataset.suppressClick = '1';
      }
      pickerPointer = null;
    }
    root.addEventListener('pointerup', endPointer);
    root.addEventListener('pointercancel', endPointer);
    root.addEventListener('lostpointercapture', endPointer);
    root.addEventListener('wheel', function (ev) {
      var button = ev.target.closest('.ai-wheel-picker-button');
      if (!button) return;
      ev.preventDefault();
      root._wheelDelta = (root._wheelDelta || 0) + ev.deltaY;
      var threshold = 34;
      while (Math.abs(root._wheelDelta) >= threshold) {
        var direction = root._wheelDelta > 0 ? 1 : -1;
        root._wheelDelta -= direction * threshold;
        selectWheelItem(button.dataset.wheelKind, direction);
      }
    }, { passive: false });
    root.addEventListener('keydown', function (ev) {
      var button = ev.target.closest('.ai-wheel-picker-button');
      if (!button) return;
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        selectWheelItem(button.dataset.wheelKind, ev.key === 'ArrowUp' ? -1 : 1);
      }
    });
    root.addEventListener('click', function (ev) {
      var button = ev.target.closest('.ai-wheel-picker-button');
      if (!button) return;
      if (button.dataset.suppressClick === '1') {
        delete button.dataset.suppressClick;
        ev.preventDefault();
        return;
      }
      selectWheelItem(button.dataset.wheelKind, 1);
    });
  }

  function closeThinkingMenus() {
    document.querySelectorAll('.ai-thinking-wrap.open').forEach(function (wrap) {
      wrap.classList.remove('open');
      var button = wrap.querySelector('.ai-thinking-btn');
      if (button) button.setAttribute('aria-expanded', 'false');
    });
  }
  window.closeAllPlusMenus = function () {
    ['composerPlusWrap', 'adiPlusWrap'].forEach(function (id) {
      var wrap = document.getElementById(id);
      if (wrap) wrap.classList.remove('open');
    });
    closeThinkingMenus();
  };
  window.toggleComposerPlusMenu = function (ev) {
    if (ev) ev.stopPropagation();
    var wrap = document.getElementById('composerPlusWrap');
    var islandWrap = document.getElementById('adiPlusWrap');
    if (!wrap) return;
    if (islandWrap) islandWrap.classList.remove('open');
    closeThinkingMenus();
    var opening = !wrap.classList.contains('open');
    wrap.classList.toggle('open', opening);
    if (opening) {
      window.renderPlusTrayPills();
      showPickerTutorial(wrap);
    }
  };
  window.toggleDynamicIslandPlus = function (ev) {
    if (ev) ev.stopPropagation();
    var wrap = document.getElementById('adiPlusWrap');
    var composerWrap = document.getElementById('composerPlusWrap');
    if (!wrap) return;
    if (composerWrap) composerWrap.classList.remove('open');
    closeThinkingMenus();
    var opening = !wrap.classList.contains('open');
    wrap.classList.toggle('open', opening);
    if (opening) {
      window.renderPlusTrayPills();
      showPickerTutorial(wrap);
    }
  };
  window.toggleAiThinkingMenu = function (ev, menuId) {
    if (ev) ev.stopPropagation();
    var menu = document.getElementById(menuId);
    var wrap = menu && menu.closest('.ai-thinking-wrap');
    if (!wrap) return;
    document.querySelectorAll('.composer-plus-wrap.open,.adi-plus-wrap.open').forEach(function (plus) { plus.classList.remove('open'); });
    var opening = !wrap.classList.contains('open');
    closeThinkingMenus();
    wrap.classList.toggle('open', opening);
    var button = wrap.querySelector('.ai-thinking-btn');
    if (button) button.setAttribute('aria-expanded', opening ? 'true' : 'false');
  };
  window.selectAiThinkingLevel = function (level, ev) {
    if (ev) ev.stopPropagation();
    if (typeof window.setThinkingLevel === 'function') window.setThinkingLevel(level, ev);
    closeThinkingMenus();
    syncThinkingControls();
  };

  var originalSetThinkingLevel = window.setThinkingLevel;
  if (typeof originalSetThinkingLevel === 'function') {
    window.setThinkingLevel = function (level, ev) {
      var result = originalSetThinkingLevel.call(this, level, ev);
      syncThinkingControls();
      return result;
    };
  }

  window.handleDynamicIslandInput = function () { syncDynamicIslandComposer(); };
  window.handleDynamicIslandAction = function (ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    var input = document.getElementById('aiIslandInput');
    var preview = document.getElementById('imagePreviewWrap');
    var hasText = !!(input && input.value.trim());
    var hasFile = !!(preview && preview.children.length);
    if (hasText || hasFile) return window.sendFromDynamicIsland(ev);
    if (typeof window.toggleDynamicIslandVoice === 'function') return window.toggleDynamicIslandVoice(ev);
  };
  window.handleDynamicIslandClick = function (ev) {
    if (ev) ev.stopPropagation();
    var island = document.getElementById('aiDynamicIsland');
    if (!island || island.classList.contains('response-open') || island.classList.contains('response-closing')) return;
    if (window.__aiIslandStreamActive || window.__pendingIslandReveal) {
      showIslandResponse();
      return;
    }
    if (!island.classList.contains('expanded')) {
      island.classList.add('expanded');
      island.setAttribute('aria-expanded', 'true');
      window.setTimeout(function () {
        var input = document.getElementById('aiIslandInput');
        if (input) { try { input.focus(); } catch (_) {} }
      }, 230);
    }
  };
  window.collapseDynamicIsland = function () {
    var island = document.getElementById('aiDynamicIsland');
    if (!island) return;
    island.classList.remove('expanded');
    island.setAttribute('aria-expanded', island.classList.contains('response-open') ? 'true' : 'false');
    window.closeAllPlusMenus();
  };

  function setResponseStatus(text) {
    var status = document.getElementById('adiResponseStatus');
    if (status) status.textContent = text;
  }
  function showIslandResponse() {
    var island = document.getElementById('aiDynamicIsland');
    if (!island) return;
    island.classList.remove('expanded', 'response-closing');
    island.classList.add('response-open');
    island.setAttribute('aria-expanded', 'true');
    island.classList.toggle('response-ready', !window.__aiIslandStreamActive && !!window.__aiIslandResponseText);
    window.closeAllPlusMenus();
    if (window.__aiIslandStreamActive || window.__pendingIslandReveal) setResponseStatus('سراج در حال پاسخ است…');
    else if (window.__aiIslandResponseText) setResponseStatus('پاسخ آماده است');
    window.__updateDynamicIslandResponse(window.__aiIslandResponseText || '');
  }
  window.__showDynamicIslandResponse = showIslandResponse;
  window.revealAiFromIslandIfPending = function () {
    var island = document.getElementById('aiDynamicIsland');
    if (!island) return;
    island.classList.remove('ai-waiting');
    if (!window.__pendingIslandReveal) return;
    window.__pendingIslandReveal = false;
    if (typeof window.getAiStage === 'function' && window.getAiStage() !== 'island') return;
    showIslandResponse();
  };
  window.__updateDynamicIslandResponse = function (text) {
    window.__aiIslandResponseText = String(text || '');
    var island = document.getElementById('aiDynamicIsland');
    if (!document.getElementById('adiResponseContent') || !island) return;
    if (!window.__pendingIslandReveal && !island.classList.contains('response-open')) return;
    if (islandRenderFrame !== null) return;

    var paintLatestResponse = function () {
      islandRenderFrame = null;
      var currentIsland = document.getElementById('aiDynamicIsland');
      var content = document.getElementById('adiResponseContent');
      if (!content || !currentIsland) return;
      if (!window.__pendingIslandReveal && !currentIsland.classList.contains('response-open')) return;
      var latest = window.__aiIslandResponseText || '';
      content.innerHTML = latest ? (typeof window.formatMd === 'function' ? window.formatMd(latest) : escape(latest)) : '';
      content.scrollTop = content.scrollHeight;
    };
    if (typeof window.requestAnimationFrame === 'function') islandRenderFrame = window.requestAnimationFrame(paintLatestResponse);
    else paintLatestResponse();
  };
  window.__finishDynamicIslandResponse = function (text) {
    if (text != null) window.__updateDynamicIslandResponse(text);
    if (window.__pendingIslandReveal) window.revealAiFromIslandIfPending();
    var island = document.getElementById('aiDynamicIsland');
    if (island && island.classList.contains('response-open')) {
      island.classList.add('response-ready');
      setResponseStatus('پاسخ آماده است');
    }
    window.__aiIslandStreamActive = false;
    window.__pendingIslandReveal = false;
    if (island) island.classList.remove('ai-waiting');
  };
  window.__setDynamicIslandBusy = function (busy) {
    var island = document.getElementById('aiDynamicIsland');
    var label = document.getElementById('adiPillLabel');
    if (!island) return;
    island.classList.toggle('ai-busy', !!busy);
    if (busy) {
      if (window.__aiIslandStreamActive || window.__pendingIslandReveal) island.classList.add('ai-waiting');
      if (!island.classList.contains('response-open') && label) label.textContent = 'سراج در حال فکر کردن…';
      if (island.classList.contains('response-open')) setResponseStatus('سراج در حال پاسخ است…');
    } else {
      island.classList.remove('ai-waiting');
      if (!island.classList.contains('response-open') && label) label.textContent = 'از هوشواره سراج بپرس...';
      if (island.classList.contains('response-open') && window.__aiIslandResponseText) {
        island.classList.add('response-ready');
        setResponseStatus('پاسخ آماده است');
      }
    }
  };

  window.closeDynamicIslandResponse = function (ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    var island = document.getElementById('aiDynamicIsland');
    if (!island || !island.classList.contains('response-open')) return;
    island.classList.add('response-closing');
    island.setAttribute('aria-expanded', 'false');
    window.setTimeout(function () {
      island.classList.remove('response-open', 'response-closing', 'response-ready');
      if (!document.body.classList.contains('siraj-ai-busy')) {
        var label = document.getElementById('adiPillLabel');
        if (label) label.textContent = 'از هوشواره سراج بپرس...';
      }
    }, 390);
  };
  window.openAiDockedFromIsland = function (ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    var island = document.getElementById('aiDynamicIsland');
    if (island) {
      island.classList.remove('expanded', 'response-closing');
      island.setAttribute('aria-expanded', 'false');
    }
    window.closeAllPlusMenus();
    window.__pendingIslandReveal = false;
    if (typeof window.setAiStage === 'function') window.setAiStage('docked');
    if (island) {
      window.setTimeout(function () { island.classList.remove('response-open', 'response-ready', 'ai-waiting'); }, 540);
    }
  };
  window.sendFromDynamicIsland = function (ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    var island = document.getElementById('aiDynamicIsland');
    var islandInput = document.getElementById('aiIslandInput');
    var q = document.getElementById('q');
    var preview = document.getElementById('imagePreviewWrap');
    var text = islandInput ? islandInput.value.trim() : '';
    var hasFile = !!(preview && preview.children.length);
    if (!text && !hasFile) return;
    if (document.body.classList.contains('siraj-ai-busy')) {
      if (typeof window.toast === 'function') window.toast('پاسخ قبلی هنوز در حال آماده‌شدن است.', 'info');
      return;
    }
    if (islandInput) { islandInput.value = ''; islandInput.style.height = 'auto'; }
    if (island) {
      island.classList.remove('expanded', 'response-open', 'response-ready', 'response-closing');
      island.classList.add('ai-waiting');
      island.setAttribute('aria-expanded', 'false');
    }
    window.closeAllPlusMenus();
    if (q) {
      q.value = text;
      if (typeof window.handleInput === 'function') window.handleInput();
    }
    window.__aiIslandResponseText = '';
    window.__aiIslandStreamActive = true;
    window.__pendingIslandReveal = typeof window.getAiStage === 'function' && window.getAiStage() === 'island';
    var content = document.getElementById('adiResponseContent');
    if (content) content.innerHTML = '';
    setResponseStatus('سراج در حال پاسخ است…');
    syncDynamicIslandComposer();
    if (typeof window.send === 'function') return window.send({ text: text, fromIsland: true });
  };

  function getStageRect(el) {
    if (!el || !el.getBoundingClientRect) return null;
    var r = el.getBoundingClientRect();
    if (!r || !Number.isFinite(r.width) || !Number.isFinite(r.height)) return null;
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }
  function cancelActiveMotion(workspace) {
    if (!activeMotion) return;
    var state = activeMotion;
    activeMotion = null;
    if (state.animation) {
      state.animation.onfinish = null;
      state.animation.cancel();
    }
    if (workspace) {
      workspace.classList.remove('ai-morphing', 'ai-closing-to-island', 'ai-entering-stage');
      workspace.style.transition = state.transition;
      workspace.style.willChange = state.willChange;
    }
  }
  function transformBetween(source, target) {
    var sx = target.width ? source.width / target.width : 1;
    var sy = target.height ? source.height / target.height : 1;
    var dx = source.left - target.left;
    var dy = source.top - target.top;
    return 'translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
  }
  function animateWorkspace(workspace, source, target, closing, finish) {
    if (!workspace || !source || !target || !source.width || !source.height || !target.width || !target.height || typeof workspace.animate !== 'function') {
      finish();
      return;
    }
    var state = {
      transition: workspace.style.transition,
      willChange: workspace.style.willChange,
      animation: null,
      closing: closing
    };
    activeMotion = state;
    workspace.style.transition = 'none';
    workspace.style.willChange = 'transform, opacity, filter, border-radius';
    workspace.classList.add('ai-morphing', closing ? 'ai-closing-to-island' : 'ai-entering-stage');
    var startTransform = transformBetween(source, target);
    state.animation = workspace.animate(closing ? [
      { transformOrigin: 'top left', transform: 'none', opacity: 1, borderRadius: getComputedStyle(workspace).borderRadius, filter: 'blur(0px)' },
      { transformOrigin: 'top left', transform: startTransform, opacity: .14, borderRadius: '999px', filter: 'blur(3px)' }
    ] : [
      { transformOrigin: 'top left', transform: startTransform, opacity: .28, borderRadius: '999px', filter: 'blur(4px)' },
      { transformOrigin: 'top left', transform: 'none', opacity: 1, borderRadius: '28px', filter: 'blur(0px)' }
    ], {
      duration: closing ? 470 : 560,
      easing: 'cubic-bezier(.22,1,.36,1)',
      fill: 'both'
    });
    state.animation.onfinish = function () {
      if (activeMotion !== state) return;
      state.animation.onfinish = null;
      if (closing) finish();
      state.animation.cancel();
      workspace.classList.remove('ai-morphing', 'ai-closing-to-island', 'ai-entering-stage');
      workspace.style.transition = state.transition;
      workspace.style.willChange = state.willChange;
      activeMotion = null;
    };
  }
  window.__sirajMorphWorkspace = function (fromStage, toStage, workspace, island, applyStage) {
    var reduced = false;
    try { reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) {}
    var animate = !reduced && workspace && island && typeof workspace.animate === 'function';
    if (!animate) { applyStage(); return; }

    cancelActiveMotion(workspace);
    var closing = toStage === 'island' && fromStage !== 'island';
    if (closing && fromStage === 'fullscreen') {
      var app = document.getElementById('appContainer');
      if (app) app.classList.add('ai-header-revealing');
    }
    var sourceElement = fromStage === 'island' ? island : workspace;
    var sourceRect = getStageRect(sourceElement);

    if (closing) {
      var targetRect = getStageRect(island);
      if (!sourceRect || !targetRect) { applyStage(); return; }
      animateWorkspace(workspace, sourceRect, targetRect, true, function () {
        applyStage();
        var app = document.getElementById('appContainer');
        if (app) {
          window.setTimeout(function () { app.classList.remove('ai-header-revealing'); }, 280);
        }
      });
      return;
    }

    var oldTransition = workspace.style.transition;
    workspace.style.transition = 'none';
    applyStage();
    // Read the destination box only after the new stage has laid out.
    requestAnimationFrame(function () {
      if (!document.body.contains(workspace)) { workspace.style.transition = oldTransition; return; }
      var targetRect = getStageRect(workspace);
      if (!sourceRect || !targetRect) { workspace.style.transition = oldTransition; return; }
      animateWorkspace(workspace, sourceRect, targetRect, false, function () {});
      if (activeMotion) activeMotion.transition = oldTransition;
      else workspace.style.transition = oldTransition;
    });
  };

  function boot() {
    ['cptModelsRow', 'adiModelsRow', 'cptDialectsRow', 'adiDialectsRow'].forEach(function (id) {
      installPickerEvents(document.getElementById(id));
    });
    window.renderPlusTrayPills();
    syncThinkingControls();
    syncDynamicIslandComposer();

    var imagePreview = document.getElementById('imagePreviewWrap');
    if (imagePreview && window.MutationObserver) {
      new MutationObserver(syncDynamicIslandComposer).observe(imagePreview, { childList: true, subtree: true, characterData: true });
    }
    var island = document.getElementById('aiDynamicIsland');
    if (island && window.MutationObserver) {
      new MutationObserver(function () {
        island.setAttribute('aria-expanded', island.classList.contains('expanded') || island.classList.contains('response-open') ? 'true' : 'false');
      }).observe(island, { attributes: true, attributeFilter: ['class'] });
    }
    document.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!target.closest('.ai-thinking-wrap')) closeThinkingMenus();
      if (island && island.classList.contains('response-open') && !island.contains(target)) {
        window.closeDynamicIslandResponse();
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        window.closeAllPlusMenus();
        if (island && island.classList.contains('response-open')) window.closeDynamicIslandResponse();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
