import {
  getToken,
  getCurrentUser,
  clearSession,
  fetchResourceList,
  createResourceItem,
  deleteResourceItem
} from './api_service.js';
import {
  renderLoadingState,
  renderEmptyState,
  renderErrorState
} from './state_ui.js';
import {
  saveSearchPreference,
  loadSearchPreference,
  savePerPagePreference,
  loadPerPagePreference,
  validateLandForm,
  debounce
} from './storage_validator.js';

// 1. CEK LOGIN & ROLE USER (ADMIN vs USER)
const token = getToken();
const currentUser = getCurrentUser();
if (!token || !currentUser) {
  window.location.href = 'login.html';
}

const isAdmin = currentUser?.role === 'admin';
document.getElementById('nav-username').textContent = `${currentUser.username} (${currentUser.email})`;

const roleBadge = document.getElementById('nav-role');
roleBadge.textContent = currentUser.role;
roleBadge.classList.add(isAdmin ? 'role-admin' : 'role-user');

// Jika bukan admin, sembunyikan form tambah & kolom aksi
if (!isAdmin) {
  document.getElementById('create-card').classList.add('hidden');
  document.getElementById('th-aksi').classList.add('hidden');
  document.getElementById('readonly-notice').classList.remove('hidden');
}

document.getElementById('btn-logout').addEventListener('click', () => {
  clearSession();
  window.location.href = 'login.html';
});

// 2. INISIALISASI STATE DARI LOCALSTORAGE (TAHAN REFRESH F5)
let currentPage = 1;
let perPage = loadPerPagePreference(5);
let currentSearch = loadSearchPreference();

// 3. AMBIL ELEMEN HTML
const tbodyEl = document.getElementById('lands-tbody');
const formEl = document.getElementById('land-form');
const crudAlertEl = document.getElementById('crud-alert');
const searchInputEl = document.getElementById('search-input');
const perPageSelectEl = document.getElementById('per-page-select');
const btnSubmitEl = document.getElementById('btn-submit');
const pageInfoEl = document.getElementById('pagination-info');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');

const formFields = {
  nameInput: document.getElementById('land-name'),
  areaInput: document.getElementById('land-area'),
  ownerInput: document.getElementById('land-owner'),
  nameErr: document.getElementById('name-error'),
  areaErr: document.getElementById('area-error'),
  ownerErr: document.getElementById('owner-error')
};

const showAlert = (msg, type = 'success') => {
  crudAlertEl.textContent = msg;
  crudAlertEl.className = `alert show ${type === 'success' ? 'alert-success' : 'alert-error'}`;
};

// 4. FUNGSI MEMUAT DATA TABEL LAHAN (GET)
const loadLandsAsync = async () => {
  const colspan = isAdmin ? 5 : 4;
  renderLoadingState(tbodyEl, colspan);
  btnPrev.disabled = true;
  btnNext.disabled = true;

  try {
    const envelope = await fetchResourceList('lands', currentPage, perPage, currentSearch);
    const items = envelope.data?.items || [];
    const meta = envelope.data?.pagination;

    if (meta) {
      pageInfoEl.textContent = `Halaman ${meta.current_page} dari ${meta.total_pages || 1} (Total: ${meta.total_items} item)`;
      btnPrev.disabled = meta.current_page <= 1;
      btnNext.disabled = meta.current_page >= meta.total_pages;
    }

    if (items.length === 0) {
      renderEmptyState(tbodyEl, currentSearch, resetFilter, colspan);
      return;
    }

    tbodyEl.innerHTML = '';
    items.forEach((item) => {
      const tr = document.createElement('tr');
      const aksiKolom = isAdmin
        ? `<td><button type="button" class="btn-del" data-id="${item.id}">Hapus</button></td>`
        : '';

      tr.innerHTML = `
        <td>#${item.id}</td>
        <td>${item.name}</td>
        <td>${item.area} Ha</td>
        <td><span class="badge">Owner #${item.owner_id}</span></td>
        ${aksiKolom}
      `;
      tbodyEl.appendChild(tr);
    });
  } catch (err) {
    pageInfoEl.textContent = 'Gagal memuat data';
    renderErrorState(tbodyEl, err.message, loadLandsAsync, colspan);
  }
};

// 5. SIMPAN DATA BARU DENGAN VALIDASI CLIENT-SIDE SEBELUM POST
formEl.addEventListener('submit', async (event) => {
  event.preventDefault();
  crudAlertEl.className = 'alert';

  // Berhenti di sini jika input tidak valid (0 request ke backend)
  if (!validateLandForm(formFields)) return;

  btnSubmitEl.disabled = true;
  btnSubmitEl.textContent = 'Menyimpan...';

  const payload = {
    name: formFields.nameInput.value.trim(),
    area: Number(formFields.areaInput.value),
    owner_id: Number(formFields.ownerInput.value)
  };

  try {
    const res = await createResourceItem('lands', payload);
    showAlert(`✓ ${res.message || 'Data lahan berhasil disimpan'}`, 'success');
    formEl.reset();
    currentPage = 1;
    await loadLandsAsync();
  } catch (err) {
    showAlert(`✕ ${err.message}`, 'error');
  } finally {
    btnSubmitEl.disabled = false;
    btnSubmitEl.textContent = 'Simpan Data (POST)';
  }
});

// 6. LIVE SEARCH DENGAN DEBOUNCE (400ms) & SIMPAN KE LOCALSTORAGE
const handleDebouncedSearch = debounce((keyword) => {
  currentSearch = keyword;
  saveSearchPreference(currentSearch);
  currentPage = 1;
  loadLandsAsync();
}, 400);

searchInputEl.addEventListener('input', (event) => {
  handleDebouncedSearch(event.target.value);
});

// 7. PILIHAN ITEM PER HALAMAN & SIMPAN KE LOCALSTORAGE
perPageSelectEl.addEventListener('change', (event) => {
  perPage = Number(event.target.value);
  savePerPagePreference(perPage);
  currentPage = 1;
  loadLandsAsync();
});

// 8. RESET FILTER & HAPUS DATA
const resetFilter = () => {
  searchInputEl.value = '';
  currentSearch = '';
  saveSearchPreference('');
  currentPage = 1;
  loadLandsAsync();
};

document.getElementById('btn-reset').addEventListener('click', resetFilter);

tbodyEl.addEventListener('click', async (event) => {
  if (!event.target.classList.contains('btn-del')) return;
  const id = event.target.dataset.id;
  if (!confirm(`Yakin ingin menghapus Lahan ID #${id}?`)) return;

  try {
    const res = await deleteResourceItem('lands', id);
    showAlert(`✓ ${res.message || 'Data lahan berhasil dihapus'}`, 'success');
    await loadLandsAsync();
  } catch (err) {
    showAlert(`✕ ${err.message}`, 'error');
  }
});

btnPrev.addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage--;
    loadLandsAsync();
  }
});

btnNext.addEventListener('click', () => {
  currentPage++;
  loadLandsAsync();
});

// 9. PULIHKAN NILAI LOCALSTORAGE KE UI SAAT HALAMAN PERTAMA DIBUKA
document.addEventListener('DOMContentLoaded', () => {
  searchInputEl.value = currentSearch;
  perPageSelectEl.value = String(perPage);
  loadLandsAsync();
});