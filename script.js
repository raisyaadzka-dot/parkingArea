// ============ CREDENTIALS ============
    const CREDS = {
      admin: { username: 'Admin', password: 'Admin123' },
      petugas: { username: 'Petugas', password: 'Petugas123' },
      owner: { username: 'Owner', password: 'Owner123' },
    };
    let currentRole = 'admin';
    let pwVisible = false;
    let hapusTarget = null;
    let editTarifRow = null;

    // ============ INIT ============
    window.addEventListener('DOMContentLoaded', () => {
      renderSlots();
      const saved = localStorage.getItem('parking_remember');
      if (saved) {
        const { username, role } = JSON.parse(saved);
        document.getElementById('loginUser').value = username;
        document.getElementById('rememberMe').checked = true;
        currentRole = role;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-btn').forEach(b => {
          if ((role === 'admin' && b.textContent.includes('Admin')) ||
            (role === 'petugas' && b.textContent.includes('Petugas')) ||
            (role === 'owner' && b.textContent.includes('Owner')))
            b.classList.add('active');
        });
        document.getElementById('roleLabelAuth').textContent = role.charAt(0).toUpperCase() + role.slice(1);
      }
      document.querySelectorAll('.modal-overlay, .confirm-dialog').forEach(m => {
        m.addEventListener('click', e => { if (e.target === m) { m.classList.remove('open'); hapusTarget = null; } });
      });
    });

    // ============ AUTH ============
    function setRole(r, btn) {
      currentRole = r;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('roleLabelAuth').textContent = btn.textContent.replace('Login ', '');
      document.getElementById('authAlert').classList.remove('show');
      document.getElementById('loginUser').value = '';
      document.getElementById('loginPass').value = '';
      pwVisible = false; updateEyeIcon();
    }

    function togglePw() {
      pwVisible = !pwVisible;
      document.getElementById('loginPass').type = pwVisible ? 'text' : 'password';
      updateEyeIcon();
    }
    function updateEyeIcon() {
      const ic = document.getElementById('eyeIconAuth');
      ic.innerHTML = pwVisible
        ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>`
        : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
    }

    function doLogin() {
      const user = document.getElementById('loginUser').value.trim();
      const pass = document.getElementById('loginPass').value.trim();
      const cred = CREDS[currentRole];
      const alertEl = document.getElementById('authAlert');
      const btn = document.getElementById('btnLogin');

      if (!user || !pass) { alertEl.classList.remove('show'); void alertEl.offsetWidth; alertEl.textContent = 'Username dan password wajib diisi!'; alertEl.classList.add('show'); return; }

      if (user === cred.username && pass === cred.password) {
        alertEl.classList.remove('show');
        if (document.getElementById('rememberMe').checked)
          localStorage.setItem('parking_remember', JSON.stringify({ username: user, role: currentRole }));
        else localStorage.removeItem('parking_remember');

        btn.textContent = '✓ Berhasil!'; btn.style.background = '#2e7d32'; btn.disabled = true;
        setTimeout(() => {
          btn.textContent = 'Login'; btn.style.background = ''; btn.disabled = false;
          document.getElementById('authScreen').style.display = 'none';
          const map = { admin: 'adminApp', petugas: 'petugasApp', owner: 'ownerApp' };
          document.getElementById(map[currentRole]).classList.add('active');
          showToast('Selamat datang, ' + cred.username + '!', '#2e7d32');
        }, 600);
      } else {
        alertEl.classList.remove('show'); void alertEl.offsetWidth;
        alertEl.textContent = 'Username atau password salah!'; alertEl.classList.add('show');
      }
    }

    function doLogout() {
      document.querySelectorAll('.app').forEach(a => a.classList.remove('active'));
      document.getElementById('authScreen').style.display = 'flex';
      document.getElementById('loginPass').value = '';
      pwVisible = false; updateEyeIcon();
      showToast('Berhasil logout', '#607D8B');
    }

    // ============ PAGE NAVIGATION ============
    function showPage(prefix, name, el, menuScope) {
      document.querySelectorAll('[id^="' + prefix + '-"]').forEach(p => p.classList.remove('active'));
      const pg = document.getElementById(prefix + '-' + name);
      if (pg) pg.classList.add('active');
      const menu = menuScope ? document.querySelector(menuScope) : document;
      menu.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
      if (el) el.classList.add('active');
    }
    function showAdminPage(n, el) { showPage('admin', n, el, '#adminApp'); }
    function showPetugasPage(n, el) { showPage('petugas', n, el, '#petugasApp'); }
    function showOwnerPage(n, el) { showPage('owner', n, el, '#ownerApp'); }

    // ============ MODAL ============
    function openModal(id) { document.getElementById(id).classList.add('open'); }
    function closeModal(id) { document.getElementById(id).classList.remove('open'); }

    // ============ TOAST ============
    function showToast(msg, color = '#2e7d32') {
      const t = document.getElementById('toastEl');
      t.textContent = msg; t.style.background = color;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 3000);
    }

    // ============ KONFIRMASI HAPUS ============
    function hapusKonfirmasi(btn) {
      hapusTarget = btn.closest('tr');
      document.getElementById('confirmDialog').classList.add('open');
    }
    function closeConfirm() {
      document.getElementById('confirmDialog').classList.remove('open');
      hapusTarget = null;
    }
    function eksekusiHapus() {
      if (hapusTarget) { hapusTarget.remove(); showToast('Data berhasil dihapus', '#c62828'); }
      closeConfirm();
    }

    // ============ TARIF ============
    function tambahTarif() {
      const jenis = document.getElementById('tarifJenis').value;
      const perJam = document.getElementById('tarifPerJam').value || '1.000';
      const min = document.getElementById('tarifMin').value || '2.000';
      if (!perJam || !min) { showToast('Lengkapi semua field!', '#c62828'); return; }
      const tb = document.getElementById('tarifTable');
      const tr = tb.insertRow();
      const tgl = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
      tr.innerHTML = `<td>${jenis}</td><td class="rp">Rp ${Number(perJam).toLocaleString('id-ID')}</td><td class="rp">Rp ${Number(min).toLocaleString('id-ID')}</td><td>${tgl}</td><td><div class="btn-group"><button class="btn btn-warning btn-sm" onclick="editTarif(this)">✏️ Edit</button><button class="btn btn-danger btn-sm" onclick="hapusKonfirmasi(this)">🗑️ Hapus</button></div></td>`;
      closeModal('modalTambahTarif');
      ['tarifJenis', 'tarifPerJam', 'tarifMin'].forEach(id => { const el = document.getElementById(id); if (el.tagName === 'SELECT') el.selectedIndex = 0; else el.value = ''; });
      showToast('Tarif berhasil ditambahkan!');
    }

    function editTarif(btn) {
      editTarifRow = btn.closest('tr');
      const cells = editTarifRow.cells;
      document.getElementById('editTarifJenis').value = cells[0].textContent;
      document.getElementById('editTarifPerJam').value = cells[1].textContent.replace('Rp ', '').replace(/\./g, '');
      document.getElementById('editTarifMin').value = cells[2].textContent.replace('Rp ', '').replace(/\./g, '');
      openModal('modalEditTarif');
    }
    function simpanEditTarif() {
      if (!editTarifRow) return;
      const cells = editTarifRow.cells;
      cells[0].textContent = document.getElementById('editTarifJenis').value;
      cells[1].innerHTML = `<span class="rp">Rp ${Number(document.getElementById('editTarifPerJam').value).toLocaleString('id-ID')}</span>`;
      cells[2].innerHTML = `<span class="rp">Rp ${Number(document.getElementById('editTarifMin').value).toLocaleString('id-ID')}</span>`;
      closeModal('modalEditTarif');
      showToast('Tarif berhasil diperbarui!');
    }

    // ============ AREA ============
    function tambahArea() {
      const nama = document.getElementById('areaNama').value.trim();
      const motor = document.getElementById('areaMotor').value || '0';
      const mobil = document.getElementById('areaMobil').value || '0';
      const pj = document.getElementById('areaPJ').value.trim() || '-';
      const tarif = document.getElementById('areaTarif').value || '1000';
      if (!nama) { showToast('Nama area wajib diisi!', '#c62828'); return; }
      const tb = document.getElementById('areaTable');
      const tr = tb.insertRow();
      tr.innerHTML = `<td><b>${nama}</b></td><td>${motor}</td><td>${mobil}</td><td>${pj}</td><td class="rp">Rp ${Number(tarif).toLocaleString('id-ID')}/jam</td><td><div class="btn-group"><button class="btn btn-warning btn-sm" onclick="editBaris(this)">✏️ Edit</button><button class="btn btn-danger btn-sm" onclick="hapusKonfirmasi(this)">🗑️ Hapus</button></div></td>`;
      closeModal('modalTambahArea');
      ['areaNama', 'areaMotor', 'areaMobil', 'areaPJ', 'areaTarif'].forEach(id => { document.getElementById(id).value = ''; });
      showToast('Area parkir berhasil ditambahkan!');
    }

    // Edit baris umum (inline sederhana)
    function editBaris(btn) {
      const row = btn.closest('tr');
      const cells = Array.from(row.cells).slice(0, -1);
      cells.forEach(td => {
        const val = td.textContent.trim();
        td.innerHTML = `<input class="edit-input" value="${val}" />`;
      });
      const actCell = row.cells[row.cells.length - 1];
      actCell.innerHTML = `<div class="btn-group"><button class="btn btn-success btn-sm" onclick="simpanBaris(this)">💾 Simpan</button><button class="btn btn-secondary btn-sm" onclick="batalEdit(this)">Batal</button></div>`;
      actCell.dataset.orig = JSON.stringify(cells.map(td => td.querySelector('input').defaultValue));
    }
    function simpanBaris(btn) {
      const row = btn.closest('tr');
      const inputs = Array.from(row.querySelectorAll('.edit-input'));
      inputs.forEach(inp => { inp.parentElement.textContent = inp.value; });
      const actCell = row.cells[row.cells.length - 1];
      actCell.innerHTML = `<div class="btn-group"><button class="btn btn-warning btn-sm" onclick="editBaris(this)">✏️ Edit</button><button class="btn btn-danger btn-sm" onclick="hapusKonfirmasi(this)">🗑️ Hapus</button></div>`;
      showToast('Data berhasil diperbarui!');
    }
    function batalEdit(btn) {
      const row = btn.closest('tr');
      const actCell = row.cells[row.cells.length - 1];
      const origs = JSON.parse(actCell.dataset.orig || '[]');
      Array.from(row.cells).slice(0, -1).forEach((td, i) => { td.textContent = origs[i] || ''; });
      actCell.innerHTML = `<div class="btn-group"><button class="btn btn-warning btn-sm" onclick="editBaris(this)">✏️ Edit</button><button class="btn btn-danger btn-sm" onclick="hapusKonfirmasi(this)">🗑️ Hapus</button></div>`;
    }

    // ============ KENDARAAN ============
    function tambahKendaraan() {
      const plat = document.getElementById('newPlat').value.trim();
      const jenis = document.getElementById('newJenis').value;
      const pemilik = document.getElementById('newPemilik').value.trim();
      const telp = document.getElementById('newTelp').value.trim();
      if (!plat || !pemilik) { showToast('Plat nomor & nama pemilik wajib diisi!', '#c62828'); return; }
      const badge = jenis === 'Motor' ? 'badge-motor' : 'badge-mobil';
      const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

      // Tambah ke admin table
      const tb = document.getElementById('kendaraanTable');
      const tr = tb.insertRow(0);
      tr.innerHTML = `<td><b>${plat.toUpperCase()}</b></td><td><span class="badge ${badge}">${jenis}</span></td><td>${pemilik}</td><td>${telp || '-'}</td><td>${tgl}</td><td><div class="btn-group"><button class="btn btn-primary btn-sm" onclick="parkirCepatAdmin(this)">🚗 Parkir</button><button class="btn btn-danger btn-sm" onclick="hapusKonfirmasi(this)">🗑️</button></div></td>`;

      // Tambah ke owner table juga
      const tb2 = document.getElementById('ownerKendaraanTable');
      if (tb2) {
        const tr2 = tb2.insertRow(0);
        tr2.innerHTML = `<td><b>${plat.toUpperCase()}</b></td><td><span class="badge ${badge}">${jenis}</span></td><td>${pemilik}</td><td>${telp || '-'}</td><td>${tgl}</td>`;
      }

      closeModal('modalTambahKendaraan');
      ['newPlat', 'newPemilik', 'newTelp'].forEach(id => document.getElementById(id).value = '');
      document.getElementById('newJenis').selectedIndex = 0;
      showToast('Kendaraan berhasil ditambahkan!');
    }

    function parkirCepatAdmin(btn) {
      const row = btn.closest('tr');
      const plat = row.cells[0].textContent.trim();
      const jenis = row.cells[1].textContent.trim();
      document.getElementById('parkirPlat').value = plat;
      document.getElementById('parkirJenis').value = jenis;
      openModal('modalParkir');
    }

    function filterKendaraan(val, tableId) {
      const rows = document.querySelectorAll('#' + tableId + ' tr');
      rows.forEach(r => {
        r.style.display = r.textContent.toLowerCase().includes(val.toLowerCase()) ? '' : 'none';
      });
    }

    // ============ PARKIR MASUK / KELUAR ============
    function parkirMasuk() {
      const plat = document.getElementById('parkirPlat').value.trim();
      const jenis = document.getElementById('parkirJenis').value;
      const area = document.getElementById('parkirArea').value;
      const nama = document.getElementById('parkirNama').value.trim();
      if (!plat) { showToast('Plat nomor wajib diisi!', '#c62828'); return; }
      const now = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      const biaya = jenis === 'Motor' ? 'Rp 2.000' : 'Rp 5.000';
      const d = document.createElement('div');
      d.className = 'tx-card';
      d.innerHTML = `<div class="tx-plate">${plat.toUpperCase()}</div><div class="tx-info"><div class="tx-name">${nama || 'Pemilik'} – ${jenis}</div><div class="tx-meta">${area} · Masuk: ${now}</div></div><div class="tx-actions"><div class="tx-cost">${biaya}</div><button class="btn btn-success btn-sm" onclick="parkout(this)">✓ Keluar</button></div>`;
      document.getElementById('aktivTxList').prepend(d);

      // Update slot dan stat
      updateSlot(jenis === 'Motor' ? 'A' : 'B', 1);
      updateStatAktif(1);

      closeModal('modalParkir');
      ['parkirPlat', 'parkirNama'].forEach(id => document.getElementById(id).value = '');
      showToast('Kendaraan ' + plat.toUpperCase() + ' berhasil masuk!');
    }

    function parkout(btn) {
      const card = btn.closest('.tx-card');
      const plat = card.querySelector('.tx-plate').textContent.trim();
      const jenis = card.querySelector('.tx-name').textContent.includes('Motor') ? 'Motor' : 'Mobil';
      const meta = card.querySelector('.tx-meta').textContent;
      const biaya = card.querySelector('.tx-cost').textContent.trim();
      const now = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

      // Tambah ke riwayat petugas
      const area = meta.split(' · ')[0];
      const masuk = meta.split('Masuk: ')[1] || '-';
      const pRiwayat = document.getElementById('petugasRiwayatTable');
      const tr = pRiwayat.insertRow(0);
      tr.innerHTML = `<td><b>${plat}</b></td><td><span class="badge badge-${jenis.toLowerCase()}">${jenis}</span></td><td>${area}</td><td>${masuk}</td><td>${now}</td><td>—</td><td class="rp">${biaya}</td>`;

      // Tambah ke riwayat admin
      const aRiwayat = document.getElementById('adminRiwayatTable');
      if (aRiwayat) {
        const tr2 = aRiwayat.insertRow(0);
        tr2.innerHTML = `<td><b>${plat}</b></td><td><span class="badge badge-${jenis.toLowerCase()}">${jenis}</span></td><td>${area}</td><td>${masuk}</td><td>${now}</td><td>—</td><td class="rp">${biaya}</td>`;
      }

      updateSlot(jenis === 'Motor' ? 'A' : 'B', -1);
      updateStatAktif(-1);
      updateStatSelesai(1);

      // Animasi remove
      card.style.transition = 'opacity .3s, transform .3s';
      card.style.opacity = '0'; card.style.transform = 'translateX(30px)';
      setTimeout(() => card.remove(), 300);
      showToast('Kendaraan ' + plat + ' berhasil keluar!', '#2e7d32');
    }

    // ============ SLOT ============
    let slotState = { A: { total: 100, taken: 14 }, B: { total: 100, taken: 4 } };

    function renderSlots() {
      ['A', 'B'].forEach(id => {
        const el = document.getElementById('slot' + id);
        if (!el) return;
        const { total, taken } = slotState[id];
        el.innerHTML = '';
        for (let i = 1; i <= total; i++) {
          const s = document.createElement('div');
          s.className = 'slot ' + (i <= taken ? 'taken' : 'free');
          s.title = 'Slot ' + i + ': ' + (i <= taken ? 'Terisi' : 'Kosong');
          s.textContent = String(i).padStart(2, '0');
          el.appendChild(s);
        }
        updateAreaInfo(id);
      });
    }

    function updateSlot(id, delta) {
      slotState[id].taken = Math.max(0, Math.min(slotState[id].total, slotState[id].taken + delta));
      renderSlots();
    }

    function updateAreaInfo(id) {
      const { total, taken } = slotState[id];
      const el = document.getElementById('infoSlot' + id);
      if (el) el.textContent = `Kapasitas: ${total} | Terisi: ${taken} | Kosong: ${total - taken}`;
    }

    function updateStatAktif(delta) {
      const el = document.getElementById('statAktif');
      if (el) el.textContent = Math.max(0, parseInt(el.textContent) + delta);
    }
    function updateStatSelesai(delta) {
      const el = document.getElementById('statSelesai');
      if (el) el.textContent = parseInt(el.textContent) + delta;
    }

    // Enter key login
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && document.getElementById('authScreen').style.display !== 'none')
        doLogin();
    });
