(function () {
  'use strict';

  let SCHEMA = null;
  let currentSection = null;
  let currentData = {};

  const $ = (sel) => document.querySelector(sel);

  const el = {
    loginView: $('#view-login'),
    appView: $('#view-app'),
    loginForm: $('#login-form'),
    password: $('#password'),
    loginError: $('#login-error'),
    sectionNav: $('#section-nav'),
    editorTitle: $('#editor-title'),
    editorSub: $('#editor-sub'),
    editorForm: $('#editor-form'),
    saveBtn: $('#save-btn'),
    logoutBtn: $('#logout-btn'),
    toast: $('#toast'),
  };

  function showToast(msg, type) {
    el.toast.textContent = msg;
    el.toast.className = 'toast visible ' + (type || '');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.toast.classList.add('hidden'), 2600);
  }

  async function api(path, options) {
    const res = await fetch(path, options);
    let body = null;
    try {
      body = await res.json();
    } catch (e) { /* no body */ }
    if (!res.ok) {
      throw new Error((body && body.error) || 'Request failed');
    }
    return body;
  }

  /* ---------------- SESSION ---------------- */
  async function checkSession() {
    try {
      const s = await api('/api/session');
      if (s.authed) {
        showApp();
      } else {
        showLogin();
      }
    } catch (e) {
      showLogin();
    }
  }

  function showLogin() {
    el.loginView.classList.remove('hidden');
    el.appView.classList.add('hidden');
  }

  async function showApp() {
    el.loginView.classList.add('hidden');
    el.appView.classList.remove('hidden');
    try {
      const schema = await api('/api/schema');
      SCHEMA = schema.sections;
      renderNav();
    } catch (e) {
      showToast('Failed to load sections: ' + e.message, 'error');
    }
  }

  /* ---------------- NAV ---------------- */
  function renderNav() {
    el.sectionNav.innerHTML = '';
    SCHEMA.forEach((section) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'section-nav__btn';
      btn.dataset.name = section.name;
      btn.innerHTML =
        '<span>' + escapeHtml(section.label) + '</span><span class="section-nav__count">' + section.fields.length + '</span>';
      btn.addEventListener('click', () => selectSection(section.name));
      el.sectionNav.appendChild(btn);
    });
  }

  /* ---------------- SECTION FORM ---------------- */
  async function selectSection(name) {
    currentSection = name;
    document.querySelectorAll('.section-nav__btn').forEach((b) => b.classList.toggle('active', b.dataset.name === name));

    const section = SCHEMA.find((s) => s.name === name);
    el.editorTitle.textContent = section.label;
    el.editorSub.textContent = name + ' — ' + section.fields.length + ' editable fields';
    el.saveBtn.disabled = true;

    try {
      const res = await api('/api/content/' + name);
      currentData = res.data || {};
      renderForm(section);
      el.saveBtn.disabled = false;
    } catch (e) {
      el.editorForm.innerHTML = '<div class="empty-state">Failed to load section: ' + escapeHtml(e.message) + '</div>';
    }
  }

  function renderForm(section) {
    el.editorForm.innerHTML = '';
    section.fields.forEach((field) => {
      el.editorForm.appendChild(renderField(field, currentData[field.key], null));
    });
  }

  function renderField(field, value, listKey) {
    const wrap = document.createElement('div');
    wrap.className = 'field-group';

    const head = document.createElement('div');
    head.className = 'field-group__head';
    const label = document.createElement('span');
    label.className = 'field-group__label';
    label.textContent = field.label;
    head.appendChild(label);
    wrap.appendChild(head);

    const ctrl = document.createElement('div');

    switch (field.type) {
      case 'text':
      case 'select': {
        if (field.type === 'select') {
          const sel = document.createElement('select');
          sel.className = 'field-select';
          sel.dataset.key = field.key;
          field.options.forEach((opt) => {
            const o = document.createElement('option');
            o.value = opt;
            o.textContent = opt;
            if (opt === value) o.selected = true;
            sel.appendChild(o);
          });
          sel.addEventListener('input', onFieldInput);
          ctrl.appendChild(sel);
        } else {
          const input = document.createElement('input');
          input.type = 'text';
          input.className = 'field-input';
          input.dataset.key = field.key;
          input.value = value == null ? '' : value;
          input.addEventListener('input', onFieldInput);
          ctrl.appendChild(input);
        }
        if (field.note) {
          const note = document.createElement('p');
          note.className = 'field-note';
          note.textContent = field.note;
          ctrl.appendChild(note);
        }
        break;
      }
      case 'textarea':
      case 'html': {
        const ta = document.createElement('textarea');
        ta.className = 'field-textarea';
        ta.dataset.key = field.key;
        ta.value = value == null ? '' : value;
        ta.addEventListener('input', onFieldInput);
        ctrl.appendChild(ta);
        if (field.note) {
          const note = document.createElement('p');
          note.className = 'field-note';
          note.textContent = field.note;
          ctrl.appendChild(note);
        }
        break;
      }
      case 'image': {
        ctrl.className = 'image-field';
        ctrl.dataset.key = field.key;

        const preview = document.createElement('img');
        preview.className = 'image-preview';
        preview.alt = '';
        if (value) {
          preview.src = value;
          preview.classList.add('visible');
        }
        ctrl.appendChild(preview);

        const actions = document.createElement('div');
        actions.className = 'image-actions';

        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.className = 'file-input';
        fileInput.accept = 'image/*';

        const uploadBtn = document.createElement('button');
        uploadBtn.type = 'button';
        uploadBtn.className = 'image-upload-btn';
        uploadBtn.textContent = value ? 'Replace Image' : 'Upload Image';
        uploadBtn.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', () => uploadImage(fileInput, preview, uploadBtn, ctrl));

        const urlEl = document.createElement('span');
        urlEl.className = 'image-url';
        if (value) urlEl.textContent = value;

        actions.appendChild(uploadBtn);
        ctrl.appendChild(actions);
        ctrl.appendChild(urlEl);
        ctrl.appendChild(fileInput);

        // keep value in a hidden input so form collection works
        const hidden = document.createElement('input');
        hidden.type = 'hidden';
        hidden.dataset.key = field.key;
        hidden.value = value || '';
        ctrl.appendChild(hidden);
        break;
      }
      case 'list': {
        ctrl.className = 'list-editor';
        ctrl.dataset.key = field.key;
        renderListEditor(ctrl, field, value);
        break;
      }
      case 'strings': {
        const ta = document.createElement('textarea');
        ta.className = 'field-textarea';
        ta.dataset.key = field.key;
        ta.dataset.strings = '1';
        ta.value = Array.isArray(value) ? value.join('\n') : '';
        ta.placeholder = 'One item per line';
        ta.addEventListener('input', onFieldInput);
        ctrl.appendChild(ta);
        const hint = document.createElement('p');
        hint.className = 'strings-hint';
        hint.textContent = 'One item per line';
        ctrl.appendChild(hint);
        break;
      }
      default:
        break;
    }

    wrap.appendChild(ctrl);
    return wrap;
  }

  function renderListEditor(container, field, value) {
    const items = Array.isArray(value) ? value : [];
    const listEl = document.createElement('div');
    listEl.className = 'list-items';

    items.forEach((item, idx) => {
      listEl.appendChild(renderListItem(field, item, idx));
    });

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'add-item-btn';
    addBtn.textContent = '+ Add ' + field.label.replace(/s$/, '');
    addBtn.addEventListener('click', () => {
      const blank = {};
      field.itemFields.forEach((f) => {
        if (f.type === 'strings') blank[f.key] = [];
        else if (f.type === 'list') blank[f.key] = [];
        else blank[f.key] = '';
      });
      listEl.appendChild(renderListItem(field, blank, listEl.children.length));
      onFieldInput();
    });

    container.appendChild(listEl);
    container.appendChild(addBtn);
  }

  function renderListItem(field, item, index) {
    const itemEl = document.createElement('div');
    itemEl.className = 'list-item';
    itemEl.dataset.index = index;

    const head = document.createElement('div');
    head.className = 'list-item__head';

    const title = document.createElement('span');
    title.className = 'list-item__title';
    title.textContent = 'Item ' + (index + 1) + (item.title ? ' — ' + item.title : '');
    head.appendChild(title);

    const actions = document.createElement('div');
    actions.className = 'list-item__actions';

    const btnUp = document.createElement('button');
    btnUp.type = 'button';
    btnUp.className = 'icon-btn';
    btnUp.title = 'Move up';
    btnUp.innerHTML = '&uarr;';
    btnUp.addEventListener('click', () => moveItem(field, itemEl, -1));

    const btnDown = document.createElement('button');
    btnDown.type = 'button';
    btnDown.className = 'icon-btn';
    btnDown.title = 'Move down';
    btnDown.innerHTML = '&darr;';
    btnDown.addEventListener('click', () => moveItem(field, itemEl, 1));

    const btnDel = document.createElement('button');
    btnDel.type = 'button';
    btnDel.className = 'icon-btn icon-btn--danger';
    btnDel.title = 'Remove';
    btnDel.innerHTML = '&times;';
    btnDel.addEventListener('click', () => {
      if (confirm('Remove this item?')) {
        itemEl.remove();
        onFieldInput();
      }
    });

    actions.appendChild(btnUp);
    actions.appendChild(btnDown);
    actions.appendChild(btnDel);
    head.appendChild(actions);

    itemEl.appendChild(head);

    const body = document.createElement('div');
    field.itemFields.forEach((f) => {
      body.appendChild(renderField(f, item[f.key], field.key));
    });
    itemEl.appendChild(body);

    return itemEl;
  }

  function moveItem(field, itemEl, delta) {
    const listEl = itemEl.parentElement;
    const items = Array.from(listEl.children);
    const idx = items.indexOf(itemEl);
    const target = idx + delta;
    if (target < 0 || target >= items.length) return;
    listEl.insertBefore(itemEl, items[target + (delta > 0 ? 1 : 0)]);
    onFieldInput();
  }

  function onFieldInput() {
    el.saveBtn.disabled = false;
  }

  /* ---------------- IMAGE UPLOAD ---------------- */
  async function uploadImage(fileInput, preview, uploadBtn, container) {
    const file = fileInput.files[0];
    if (!file) return;

    container.classList.add('uploading');
    uploadBtn.textContent = 'Uploading…';
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api('/api/upload', { method: 'POST', body: fd });
      const hidden = container.querySelector('input[type="hidden"]');
      hidden.value = res.url;
      preview.src = res.url;
      preview.classList.add('visible');
      uploadBtn.textContent = 'Replace Image';
      container.querySelector('.image-url').textContent = res.url;
      onFieldInput();
      showToast('Image uploaded', 'success');
    } catch (e) {
      showToast('Upload failed: ' + e.message, 'error');
      uploadBtn.textContent = 'Upload Image';
    } finally {
      container.classList.remove('uploading');
    }
  }

  /* ---------------- COLLECT & SAVE ---------------- */
  function collectData() {
    const data = {};
    el.editorForm.querySelectorAll('[data-key]').forEach((ctrl) => {
      if (ctrl.classList.contains('image-field') || ctrl.classList.contains('list-editor')) return;

      const key = ctrl.dataset.key;
      if (ctrl.classList.contains('list-items')) return;

      if (ctrl.type === 'hidden') {
        data[key] = ctrl.value;
      } else if (ctrl.dataset.strings) {
        data[key] = ctrl.value.split('\n').map((s) => s.trim()).filter(Boolean);
      } else if (ctrl.tagName === 'TEXTAREA') {
        data[key] = ctrl.value;
      } else if (ctrl.tagName === 'SELECT') {
        data[key] = ctrl.value;
      } else if (ctrl.tagName === 'INPUT') {
        data[key] = ctrl.value;
      }
    });

    // lists
    el.editorForm.querySelectorAll('.list-editor').forEach((listCtl) => {
      const key = listCtl.dataset.key;
      const items = [];
      listCtl.querySelectorAll(':scope > .list-items > .list-item').forEach((itemEl) => {
        const item = {};
        itemEl.querySelectorAll('[data-key]').forEach((ctrl) => {
          if (ctrl.classList.contains('image-field') || ctrl.classList.contains('list-editor')) return;
          if (ctrl.classList.contains('list-items')) return;

          if (ctrl.type === 'hidden') {
            item[ctrl.dataset.key] = ctrl.value;
          } else if (ctrl.dataset.strings) {
            item[ctrl.dataset.key] = ctrl.value.split('\n').map((s) => s.trim()).filter(Boolean);
          } else if (ctrl.tagName === 'TEXTAREA') {
            item[ctrl.dataset.key] = ctrl.value;
          } else if (ctrl.tagName === 'SELECT') {
            item[ctrl.dataset.key] = ctrl.value;
          } else if (ctrl.tagName === 'INPUT') {
            item[ctrl.dataset.key] = ctrl.value;
          }
        });
        items.push(item);
      });
      data[key] = items;
    });

    return data;
  }

  async function save() {
    if (!currentSection) return;
    el.saveBtn.disabled = true;
    document.body.classList.add('saving');
    el.saveBtn.textContent = 'Saving…';
    try {
      const data = collectData();
      await api('/api/content/' + currentSection, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ data }),
      });
      currentData = data;
      showToast('Saved — live site updated', 'success');
    } catch (e) {
      showToast('Save failed: ' + e.message, 'error');
    } finally {
      document.body.classList.remove('saving');
      el.saveBtn.textContent = 'Save Changes';
    }
  }

  /* ---------------- EVENTS ---------------- */
  el.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    el.loginError.classList.add('hidden');
    const btn = $('#login-btn');
    btn.disabled = true;
    btn.textContent = 'Signing in…';
    try {
      await api('/api/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password: el.password.value }),
      });
      el.password.value = '';
      await showApp();
    } catch (err) {
      el.loginError.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign In';
    }
  });

  el.logoutBtn.addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    showLogin();
  });

  el.saveBtn.addEventListener('click', save);

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  checkSession();
})();
