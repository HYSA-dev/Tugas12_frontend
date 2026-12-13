// Modul Pertemuan 12: Validasi Input, Web Storage (localStorage), & Debounce

const STORAGE_KEYS = {
  LAST_SEARCH: 'farm_lands_last_search',
  PER_PAGE: 'farm_lands_per_page'
};

// 1. SIMPAN & MUAT KATA KUNCI PENCARIAN (DILINDUNGI TRY-CATCH)
export const saveSearchPreference = (keyword) => {
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_SEARCH, keyword.trim());
  } catch (err) {
    console.warn('[Storage Warning] Gagal menyimpan pencarian:', err.message);
  }
};

export const loadSearchPreference = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.LAST_SEARCH) || '';
  } catch {
    return '';
  }
};

// 2. SIMPAN & MUAT PILIHAN JUMLAH ITEM PER HALAMAN (5, 10, atau 20)
export const savePerPagePreference = (perPageValue) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PER_PAGE, String(perPageValue));
  } catch (err) {
    console.warn('[Storage Warning] Gagal menyimpan per_page:', err.message);
  }
};

export const loadPerPagePreference = (defaultLimit = 5) => {
  try {
    const saved = Number(localStorage.getItem(STORAGE_KEYS.PER_PAGE));
    return [5, 10, 20].includes(saved) ? saved : defaultLimit;
  } catch {
    return defaultLimit;
  }
};

// 3. HELPER MENAMPILKAN PESAN ERROR DI BAWAH KOLOM INPUT
const setFieldValidity = (inputEl, errorEl, errorMessage) => {
  if (errorMessage) {
    inputEl.classList.add('input-invalid');
    inputEl.setAttribute('aria-invalid', 'true');
    errorEl.textContent = errorMessage;
    return false;
  }
  inputEl.classList.remove('input-invalid');
  inputEl.removeAttribute('aria-invalid');
  errorEl.textContent = '';
  return true;
};

// 4. VALIDASI FORM TAMBAH DATA LAHAN SEBELUM DIKIRIM KE SERVER (POST)
export const validateLandForm = (fields) => {
  const { nameInput, areaInput, ownerInput, nameErr, areaErr, ownerErr } = fields;

  // Aturan 1: Nama lahan minimal 3 karakter (setelah .trim())
  const isNameValid = setFieldValidity(
    nameInput,
    nameErr,
    nameInput.value.trim().length < 3
      ? 'Nama lahan wajib diisi minimal 3 karakter.'
      : ''
  );

  // Aturan 2: Luas lahan harus angka valid > 0
  const numericArea = Number(areaInput.value);
  const isAreaValid = setFieldValidity(
    areaInput,
    areaErr,
    !areaInput.value || Number.isNaN(numericArea) || numericArea <= 0
      ? 'Luas lahan wajib berupa angka lebih dari 0 Ha.'
      : ''
  );

  // Aturan 3: Owner ID harus bilangan bulat >= 1
  const numericOwner = Number(ownerInput.value);
  const isOwnerValid = setFieldValidity(
    ownerInput,
    ownerErr,
    !ownerInput.value || !Number.isInteger(numericOwner) || numericOwner < 1
      ? 'Owner ID wajib berupa angka bulat minimal 1.'
      : ''
  );

  // Arahkan kursor otomatis ke kolom pertama yang salah
  if (!isNameValid) nameInput.focus();
  else if (!isAreaValid) areaInput.focus();
  else if (!isOwnerValid) ownerInput.focus();

  return isNameValid && isAreaValid && isOwnerValid;
};

// 5. HIGHER-ORDER FUNCTION: DEBOUNCE (JEDA 400ms SAAT MENGETIK PENCARIAN)
export const debounce = (callbackFn, delayMs = 400) => {
  let timerId = null;
  return (...args) => {
    if (timerId) clearTimeout(timerId);
    timerId = setTimeout(() => {
      callbackFn(...args);
    }, delayMs);
  };
};