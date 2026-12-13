// Modul Komponen UI States: Loading, Empty, dan Error + Retry (ES Module Scope)

export const renderLoadingState = (tbodyElement, colspan = 5) => {
  tbodyElement.innerHTML = `
    <tr>
      <td colspan="${colspan}">
        <div class="state-box">
          <div class="spinner"></div>
          <p class="state-title">Memuat data dari server...</p>
          <p class="state-desc">Menghubungi REST API Farm Management (Port 5000)</p>
        </div>
      </td>
    </tr>
  `;
};

export const renderEmptyState = (tbodyElement, searchQuery = '', onResetCallback = null, colspan = 5) => {
  const pesan = searchQuery
    ? `Tidak ditemukan data dengan kata kunci "<strong>${searchQuery}</strong>".`
    : 'Belum ada data yang tersimpan pada tabel ini.';

  tbodyElement.innerHTML = `
    <tr>
      <td colspan="${colspan}">
        <div class="state-box">
          <div class="state-icon">🌱</div>
          <p class="state-title">Data Kosong (Empty State)</p>
          <p class="state-desc">${pesan}</p>
          ${searchQuery ? '<button type="button" id="btn-empty-reset" class="btn-secondary" style="margin-top:8px;">Reset Pencarian</button>' : ''}
        </div>
      </td>
    </tr>
  `;

  if (searchQuery && typeof onResetCallback === 'function') {
    document.getElementById('btn-empty-reset')?.addEventListener('click', onResetCallback);
  }
};

export const renderErrorState = (tbodyElement, errorMessage, onRetryCallback, colspan = 5) => {
  tbodyElement.innerHTML = `
    <tr>
      <td colspan="${colspan}">
        <div class="state-box error-state">
          <div class="state-icon">⚠️</div>
          <p class="state-title">Gagal Mengambil Data dari Server!</p>
          <p class="state-desc">${errorMessage}</p>
          <button type="button" id="btn-retry-fetch" class="btn-retry">🔄 Coba Lagi (Retry)</button>
        </div>
      </td>
    </tr>
  `;

  const retryBtn = document.getElementById('btn-retry-fetch');
  if (retryBtn && typeof onRetryCallback === 'function') {
    retryBtn.addEventListener('click', onRetryCallback);
  }
};