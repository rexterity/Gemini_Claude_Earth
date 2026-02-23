/**
 * WindowManager — Draggable, resizable, minimizable floating window system.
 * Panels from World Monitor are rendered inside these windows overlaid on the globe.
 */

const STORAGE_KEY = 'globe-monitor-windows';
let zCounter = 100;

function loadWindowState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveWindowState(states) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(states));
  } catch { /* quota */ }
}

export class DraggableWindow {
  constructor({ id, title, icon, x, y, width, height, minWidth, minHeight, content, onClose, collapsed }) {
    this.id = id;
    this.title = title;
    this.icon = icon || '';
    this.width = width || 380;
    this.height = height || 320;
    this.minWidth = minWidth || 280;
    this.minHeight = minHeight || 180;
    this.onClose = onClose;
    this.collapsed = collapsed || false;
    this.minimized = false;

    // Restore saved position/size
    const saved = loadWindowState()[id];
    if (saved) {
      this.x = saved.x ?? x ?? 40;
      this.y = saved.y ?? y ?? 40;
      this.width = saved.width ?? this.width;
      this.height = saved.height ?? this.height;
      this.collapsed = saved.collapsed ?? this.collapsed;
    } else {
      this.x = x ?? 40;
      this.y = y ?? 40;
    }

    this.el = this._build(content);
    this._setupDrag();
    this._setupResize();
    this._applyState();
  }

  _build(content) {
    const win = document.createElement('div');
    win.className = 'gm-window' + (this.collapsed ? ' collapsed' : '');
    win.dataset.windowId = this.id;

    // Header
    const header = document.createElement('div');
    header.className = 'gm-window-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'gm-window-title-wrap';

    if (this.icon) {
      const iconEl = document.createElement('span');
      iconEl.className = 'gm-window-icon';
      iconEl.textContent = this.icon;
      titleWrap.appendChild(iconEl);
    }

    const titleEl = document.createElement('span');
    titleEl.className = 'gm-window-title';
    titleEl.textContent = this.title;
    titleWrap.appendChild(titleEl);

    header.appendChild(titleWrap);

    // Window controls
    const controls = document.createElement('div');
    controls.className = 'gm-window-controls';

    const collapseBtn = document.createElement('button');
    collapseBtn.className = 'gm-window-btn gm-btn-collapse';
    collapseBtn.innerHTML = this.collapsed ? '&#9650;' : '&#9660;';
    collapseBtn.title = 'Collapse / Expand';
    collapseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleCollapse();
      collapseBtn.innerHTML = this.collapsed ? '&#9650;' : '&#9660;';
    });
    controls.appendChild(collapseBtn);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'gm-window-btn gm-btn-close';
    closeBtn.innerHTML = '&times;';
    closeBtn.title = 'Close';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
    controls.appendChild(closeBtn);

    header.appendChild(controls);
    win.appendChild(header);

    // Body
    const body = document.createElement('div');
    body.className = 'gm-window-body';
    if (typeof content === 'string') {
      body.innerHTML = content;
    } else if (content instanceof HTMLElement) {
      body.appendChild(content);
    }
    win.appendChild(body);
    this.bodyEl = body;

    // Resize handle
    const resizeHandle = document.createElement('div');
    resizeHandle.className = 'gm-window-resize';
    win.appendChild(resizeHandle);
    this.resizeHandle = resizeHandle;

    // Live badge
    const badge = document.createElement('span');
    badge.className = 'gm-window-badge';
    badge.style.display = 'none';
    header.insertBefore(badge, controls);
    this.badgeEl = badge;

    return win;
  }

  _applyState() {
    this.el.style.left = this.x + 'px';
    this.el.style.top = this.y + 'px';
    this.el.style.width = this.width + 'px';
    if (!this.collapsed) {
      this.el.style.height = this.height + 'px';
    }
    this.el.style.zIndex = ++zCounter;
  }

  _saveState() {
    const states = loadWindowState();
    states[this.id] = {
      x: this.x, y: this.y,
      width: this.width, height: this.height,
      collapsed: this.collapsed
    };
    saveWindowState(states);
  }

  _setupDrag() {
    const header = this.el.querySelector('.gm-window-header');
    let startX, startY, origX, origY;

    const onMouseDown = (e) => {
      if (e.target.closest('.gm-window-controls')) return;
      e.preventDefault();
      this.el.style.zIndex = ++zCounter;
      startX = e.clientX;
      startY = e.clientY;
      origX = this.x;
      origY = this.y;
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      this.el.classList.add('dragging');
    };

    const onMouseMove = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      this.x = Math.max(0, Math.min(window.innerWidth - 100, origX + dx));
      this.y = Math.max(0, Math.min(window.innerHeight - 40, origY + dy));
      this.el.style.left = this.x + 'px';
      this.el.style.top = this.y + 'px';
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      this.el.classList.remove('dragging');
      this._saveState();
    };

    header.addEventListener('mousedown', onMouseDown);

    // Touch support
    header.addEventListener('touchstart', (e) => {
      if (e.target.closest('.gm-window-controls')) return;
      const touch = e.touches[0];
      this.el.style.zIndex = ++zCounter;
      startX = touch.clientX;
      startY = touch.clientY;
      origX = this.x;
      origY = this.y;
      this.el.classList.add('dragging');

      const onTouchMove = (e2) => {
        const t = e2.touches[0];
        const dx = t.clientX - startX;
        const dy = t.clientY - startY;
        this.x = Math.max(0, Math.min(window.innerWidth - 100, origX + dx));
        this.y = Math.max(0, Math.min(window.innerHeight - 40, origY + dy));
        this.el.style.left = this.x + 'px';
        this.el.style.top = this.y + 'px';
      };

      const onTouchEnd = () => {
        document.removeEventListener('touchmove', onTouchMove);
        document.removeEventListener('touchend', onTouchEnd);
        this.el.classList.remove('dragging');
        this._saveState();
      };

      document.addEventListener('touchmove', onTouchMove, { passive: true });
      document.addEventListener('touchend', onTouchEnd);
    }, { passive: true });
  }

  _setupResize() {
    let startX, startY, origW, origH;

    const onMouseDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      startX = e.clientX;
      startY = e.clientY;
      origW = this.width;
      origH = this.height;
      this.el.classList.add('resizing');
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    };

    const onMouseMove = (e) => {
      this.width = Math.max(this.minWidth, origW + (e.clientX - startX));
      this.height = Math.max(this.minHeight, origH + (e.clientY - startY));
      this.el.style.width = this.width + 'px';
      this.el.style.height = this.height + 'px';
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      this.el.classList.remove('resizing');
      this._saveState();
    };

    this.resizeHandle.addEventListener('mousedown', onMouseDown);
  }

  toggleCollapse() {
    this.collapsed = !this.collapsed;
    this.el.classList.toggle('collapsed', this.collapsed);
    if (!this.collapsed) {
      this.el.style.height = this.height + 'px';
    } else {
      this.el.style.height = '';
    }
    this._saveState();
  }

  close() {
    this.el.remove();
    if (this.onClose) this.onClose(this.id);
  }

  setContent(html) {
    if (typeof html === 'string') {
      this.bodyEl.innerHTML = html;
    } else if (html instanceof HTMLElement) {
      this.bodyEl.innerHTML = '';
      this.bodyEl.appendChild(html);
    }
  }

  setBadge(text, type) {
    if (!text) {
      this.badgeEl.style.display = 'none';
      return;
    }
    this.badgeEl.textContent = text;
    this.badgeEl.className = 'gm-window-badge ' + (type || 'live');
    this.badgeEl.style.display = 'inline-flex';
  }

  bringToFront() {
    this.el.style.zIndex = ++zCounter;
  }

  show() {
    this.el.style.display = '';
    this.el.style.zIndex = ++zCounter;
  }

  hide() {
    this.el.style.display = 'none';
  }

  getBody() {
    return this.bodyEl;
  }
}

export class WindowManager {
  constructor(container) {
    this.container = container || document.getElementById('window-layer');
    this.windows = new Map();
    this.taskbar = null;
    this._buildTaskbar();
  }

  _buildTaskbar() {
    this.taskbar = document.createElement('div');
    this.taskbar.className = 'gm-taskbar';
    this.taskbar.id = 'gm-taskbar';

    const label = document.createElement('span');
    label.className = 'gm-taskbar-label';
    label.textContent = 'PANELS';
    this.taskbar.appendChild(label);

    this.taskbarBtns = document.createElement('div');
    this.taskbarBtns.className = 'gm-taskbar-btns';
    this.taskbar.appendChild(this.taskbarBtns);

    document.body.appendChild(this.taskbar);
  }

  register(windowConfig) {
    const win = new DraggableWindow({
      ...windowConfig,
      onClose: (id) => {
        this.windows.delete(id);
        this._updateTaskbar();
        if (windowConfig.onClose) windowConfig.onClose(id);
      }
    });

    this.windows.set(windowConfig.id, win);
    this.container.appendChild(win.el);
    this._addTaskbarButton(windowConfig.id, windowConfig.icon, windowConfig.title);
    return win;
  }

  _addTaskbarButton(id, icon, title) {
    const btn = document.createElement('button');
    btn.className = 'gm-taskbar-btn';
    btn.dataset.windowId = id;
    btn.title = title;
    btn.textContent = (icon || '') + ' ' + title;
    btn.addEventListener('click', () => {
      const win = this.windows.get(id);
      if (win) {
        if (win.el.style.display === 'none') {
          win.show();
        } else {
          win.bringToFront();
        }
      }
    });
    this.taskbarBtns.appendChild(btn);
  }

  _updateTaskbar() {
    const btns = this.taskbarBtns.querySelectorAll('.gm-taskbar-btn');
    btns.forEach(btn => {
      const id = btn.dataset.windowId;
      if (!this.windows.has(id)) {
        btn.remove();
      }
    });
  }

  get(id) {
    return this.windows.get(id);
  }

  getAll() {
    return this.windows;
  }
}
