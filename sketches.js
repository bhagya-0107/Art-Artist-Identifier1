// "My sketches": upload your own drawings so the app can recognise them as yours.
// Uses helpers from app.js: AppState, apiFetch, toast, openAuthModal, escHtml.
(function () {
  const btn = document.getElementById('sketchesBtn');
  if (!btn) return;

  async function loadList() {
    const box = document.getElementById('sketchList');
    if (!box) return;
    try {
      const items = await apiFetch('GET', '/api/sketches');
      box.innerHTML = items.length
        ? `<div class="history-grid">${items.map(s => `
            <div class="history-card">
              <img src="${escHtml(s.imageUrl)}" alt="${escHtml(s.title)}" />
              <div class="history-card-body">
                <div class="history-artist">${escHtml(s.title)}</div>
                <button class="btn btn-ghost btn-sm" data-del="${s.id}" style="margin-top:.5rem">Delete</button>
              </div>
            </div>`).join('')}</div>`
        : '<p class="text-muted">No sketches yet.</p>';
      box.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
        try { await apiFetch('DELETE', '/api/sketches/' + b.dataset.del); toast('Sketch deleted.', 'info'); loadList(); }
        catch (e) { toast(e.message, 'error'); }
      });
    } catch (e) { box.textContent = e.message; }
  }

  async function upload() {
    const file = document.getElementById('sketchFile').files[0];
    const err = document.getElementById('sketchErr');
    err.classList.add('hidden');
    if (!file) { err.textContent = 'Please choose an image first.'; err.classList.remove('hidden'); return; }
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', document.getElementById('sketchTitle').value);
    try {
      await apiFetch('POST', '/api/sketches', fd, true);
      toast('Sketch saved.', 'success');
      document.getElementById('sketchFile').value = '';
      document.getElementById('sketchTitle').value = '';
      loadList();
    } catch (e) { err.textContent = e.message; err.classList.remove('hidden'); }
  }

  function open() {
    if (!AppState.jwt) { toast('Please log in to manage your sketches.', 'info'); openAuthModal('login'); return; }
    document.getElementById('sketchModal')?.remove();
    const el = document.createElement('div');
    el.className = 'modal-backdrop';
    el.id = 'sketchModal';
    el.innerHTML = `
      <div class="modal" style="width:min(760px,100%);max-height:90vh;overflow:auto">
        <div class="modal-header"><h2>My sketches</h2>
          <button class="modal-close" id="sketchClose" aria-label="Close">&times;</button></div>
        <p class="text-muted">Upload your own drawings. When someone uploads a copy of one, the app recognises it as yours.</p>
        <div class="form-group"><label for="sketchTitle">Title (optional)</label>
          <input id="sketchTitle" type="text" placeholder="Portrait study" /></div>
        <div class="form-group"><input id="sketchFile" type="file" accept="image/png,image/jpeg" /></div>
        <div class="form-error hidden" id="sketchErr"></div>
        <button class="btn btn-primary" id="sketchUpload">Upload sketch</button>
        <div id="sketchList" style="margin-top:1.4rem"></div>
      </div>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el) el.remove(); });
    el.querySelector('#sketchClose').onclick = () => el.remove();
    el.querySelector('#sketchUpload').onclick = upload;
    loadList();
  }

  btn.addEventListener('click', open);
})();
