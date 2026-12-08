(() => {
  let token = '', notify, timer, busy = false, clientId, panel;
  let current = { owner: false, jarCount: 0, jarStatus: '' };
  const emit = patch => {
    current = { ...current, ...patch };
    notify?.(current);
    if (panel) {
      panel.querySelector('summary').textContent = current.owner ? 'Owner tools' : 'Owner access';
      panel.querySelector('#owner-google-button').hidden = current.owner;
      panel.querySelector('.owner-signout').hidden = !current.owner;
      panel.querySelector('.owner-intro').hidden = current.owner;
    }
  };
  async function refresh() {
    try {
      const res = await fetch('/api/jar', { headers: token ? { Authorization: `Bearer ${token}` } : {}, cache: 'no-store' });
      const data = await res.json();
      clientId = data.clientId || clientId;
      if (!res.ok) throw new Error(data.error || 'The cookie jar could not load.');
      if (token && !data.owner) { token = ''; emit({ jarStatus: 'This account does not have owner access.' }); }
      emit({ owner: !!data.owner, jarCount: data.count, jarStatus: '' });
    } catch (e) { emit({ owner: false, jarStatus: e.message }); }
  }
  function ownerPanel() {
    const box = document.createElement('details');
    box.className = 'owner-signin';
    box.innerHTML = '<summary>Owner access</summary><p class="owner-intro">Sign in with an authorized Google account to add cookies to the jar.</p><div id="owner-google-button"></div><p id="owner-login-status" role="status"></p><button type="button" class="owner-signout">Sign out</button>';
    const mount = document.getElementById('owner-access-mount');
    if (!mount) return;
    panel = box;
    mount.append(box);
    box.querySelector('.owner-signout').hidden = !current.owner;
    box.querySelector('.owner-signout').onclick = () => { token = ''; window.google?.accounts.id.disableAutoSelect(); emit({ owner: false, jarStatus: 'Signed out' }); refresh(); };
    box.addEventListener('toggle', async () => {
      if (!box.open || box.dataset.loaded) return;
      await refresh();
      const status = box.querySelector('#owner-login-status');
      if (!clientId) { status.textContent = 'Owner sign-in is not set up yet.'; return; }
      box.dataset.loaded = 'true';
      const script = document.createElement('script'); script.src = 'https://accounts.google.com/gsi/client';
      script.onload = () => {
        window.google.accounts.id.initialize({ client_id: clientId, callback: async response => {
          token = response.credential; await refresh();
          status.textContent = current.owner ? 'Signed in. Use the buttons under the cookie jar.' : 'This account is not authorized.';
          if (current.owner) { box.open = false; document.getElementById('jar')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        } });
        window.google.accounts.id.renderButton(box.querySelector('#owner-google-button'), { theme: 'outline', size: 'large' });
      };
      script.onerror = () => { status.textContent = 'Google sign-in could not load. Please try again.'; delete box.dataset.loaded; };
      document.head.append(script);
    });
  }
  window.OwnerProgress = {
    connect(fn) { notify = fn; refresh(); if (!timer) { timer = setInterval(() => { if (!busy && !document.hidden) refresh(); }, 30000); ownerPanel(); } },
    async addCookie(delta) {
      if (!current.owner || !token || busy) return;
      busy = true; emit({ jarStatus: 'Saving…' });
      try {
        const res = await fetch('/api/jar', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ delta }) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Save failed.');
        emit({ jarCount: data.count, jarStatus: delta > 0 ? 'Cookie added.' : 'Cookie removed.' });
      } catch (e) { emit({ jarStatus: e.message + ' Nothing was changed.' }); }
      finally { busy = false; }
    }
  };
})();
