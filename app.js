// app.js - Logika Aplikasi Pembuat Silsilah Keluarga

document.addEventListener("DOMContentLoaded", () => {
  // ==========================================================================
  // STATE APLIKASI (KONDISI AKTIF)
  // ==========================================================================
  let state = {
    members: [], // List semua anggota keluarga
    selectedMemberId: null, // ID anggota terpilih di sidebar
    focusMemberId: null, // ID anggota sebagai pusat Tampilan Fokus (3 generasi)
    activeTab: "interactive", // 'interactive', 'full-tree', 'table-list'
    zoomLevels: {
      interactive: 1.0,
      "full-tree": 1.0
    }
  };

  // Sampel Data Historis: Silsilah Kerajaan Majapahit Awal
  const SAMPLE_DATA = [
    {
      id: "raden_wijaya",
      name: "Raden Wijaya (Kertarajasa)",
      gender: "Laki-laki",
      birthPlace: "Kediri",
      birthDate: "1273-01-01",
      deathPlace: "Trowulan",
      deathDate: "1309-01-01",
      notes: "Pendiri dan Raja pertama Majapahit (1293–1309).",
      fatherId: null,
      motherId: null,
      spouseId: "gayatri"
    },
    {
      id: "gayatri",
      name: "Gayatri (Rajapatni)",
      gender: "Perempuan",
      birthPlace: "Singhasari",
      birthDate: "1276-01-01",
      deathPlace: "Trowulan",
      deathDate: "1350-01-01",
      notes: "Putri bungsu Kertanegara (Raja Singhasari), Ibu Suri Majapahit.",
      fatherId: null,
      motherId: null,
      spouseId: "raden_wijaya"
    },
    {
      id: "tribhuwana",
      name: "Tribhuwana Wijayatunggadewi",
      gender: "Perempuan",
      birthPlace: "Trowulan",
      birthDate: "1309-01-01",
      deathPlace: "Trowulan",
      deathDate: "1372-01-01",
      notes: "Ratu ketiga Majapahit (Raja wanita pertama, berkuasa 1328-1350).",
      fatherId: "raden_wijaya",
      motherId: "gayatri",
      spouseId: "cakradhara"
    },
    {
      id: "cakradhara",
      name: "Cakradhara (Kertawardhana)",
      gender: "Laki-laki",
      birthPlace: "Singhasari",
      birthDate: "1305-01-01",
      deathPlace: "Singhasari",
      deathDate: "1386-01-01",
      notes: "Suami Tribhuwana, Bhre Tumapel.",
      fatherId: null,
      motherId: null,
      spouseId: "tribhuwana"
    },
    {
      id: "hayam_wuruk",
      name: "Hayam Wuruk (Sri Rajasanagara)",
      gender: "Laki-laki",
      birthPlace: "Trowulan",
      birthDate: "1334-01-01",
      deathPlace: "Trowulan",
      deathDate: "1389-01-01",
      notes: "Raja keempat Majapahit. Membawa Majapahit ke puncak keemasan bersama Gajah Mada.",
      fatherId: "cakradhara",
      motherId: "tribhuwana",
      spouseId: "paduka_sori"
    },
    {
      id: "paduka_sori",
      name: "Sri Sudewi (Paduka Sori)",
      gender: "Perempuan",
      birthPlace: "Trowulan",
      birthDate: "1336-01-01",
      deathPlace: "Trowulan",
      deathDate: "1390-01-01",
      notes: "Permaisuri Hayam Wuruk.",
      fatherId: null,
      motherId: null,
      spouseId: "hayam_wuruk"
    },
    {
      id: "wikramawardhana",
      name: "Wikramawardhana",
      gender: "Laki-laki",
      birthPlace: "Trowulan",
      birthDate: "1360-01-01",
      deathPlace: "Trowulan",
      deathDate: "1429-01-01",
      notes: "Raja kelima Majapahit, keponakan sekaligus menantu Hayam Wuruk.",
      fatherId: null,
      motherId: null,
      spouseId: "kusumawardhani"
    },
    {
      id: "kusumawardhani",
      name: "Kusumawardhani",
      gender: "Perempuan",
      birthPlace: "Trowulan",
      birthDate: "1362-01-01",
      deathPlace: "Trowulan",
      deathDate: "1429-01-01",
      notes: "Putri Hayam Wuruk dan Paduka Sori.",
      fatherId: "hayam_wuruk",
      motherId: "paduka_sori",
      spouseId: "wikramawardhana"
    }
  ];

  // ==========================================================================
  // DOM SELECTORS
  // ==========================================================================
  const addForm = document.getElementById("add-member-form");
  const editForm = document.getElementById("edit-member-form");
  const relationForm = document.getElementById("relation-form");
  
  const sidebarList = document.getElementById("member-sidebar-list");
  const searchInput = document.getElementById("member-search");
  
  const selectedPanel = document.getElementById("selected-member-panel");
  const pName = document.getElementById("panel-member-name");
  const pGender = document.getElementById("panel-member-gender");
  const pBirth = document.getElementById("panel-member-birth");
  const pDeath = document.getElementById("panel-member-death");
  const pNotes = document.getElementById("panel-member-notes");
  
  const btnEdit = document.getElementById("btn-edit-member");
  const btnAddRel = document.getElementById("btn-add-relation");
  const btnPrint = document.getElementById("btn-print");
  const btnExport = document.getElementById("btn-export");
  const btnTriggerImport = document.getElementById("btn-trigger-import");
  const importFileInput = document.getElementById("import-file-input");
  const btnLoadSample = document.getElementById("btn-load-sample");
  const btnClearAll = document.getElementById("btn-clear-all");
  
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");
  const canvasTitle = document.getElementById("canvas-active-title");
  
  const btnZoomIn = document.getElementById("btn-zoom-in");
  const btnZoomOut = document.getElementById("btn-zoom-out");
  const btnZoomReset = document.getElementById("btn-zoom-reset");
  
  const interactiveRoot = document.getElementById("interactive-tree-root");
  const fullTreeRoot = document.getElementById("full-tree-root");
  const tableBody = document.getElementById("family-table-body");
  
  // Modals
  const editModal = document.getElementById("edit-modal");
  const relationModal = document.getElementById("relation-modal");
  const relSourceName = document.getElementById("relation-source-name");
  const relTargetSelect = document.getElementById("relation-target-select");
  const relTypeSelect = document.getElementById("relation-type");

  // Close modal buttons
  document.getElementById("btn-close-edit-modal").addEventListener("click", () => closeModal(editModal));
  document.getElementById("btn-cancel-edit").addEventListener("click", () => closeModal(editModal));
  document.getElementById("btn-close-relation-modal").addEventListener("click", () => closeModal(relationModal));
  document.getElementById("btn-cancel-relation").addEventListener("click", () => closeModal(relationModal));
  
  const themeToggle = document.getElementById("theme-toggle");

  // ==========================================================================
  // INITIALIZATION
  // ==========================================================================
  function init() {
    loadFromLocalStorage();
    setupTheme();
    setupEventListeners();
    renderUI();
  }

  // ==========================================================================
  // STORAGE & THEME
  // ==========================================================================
  function loadFromLocalStorage() {
    const saved = localStorage.getItem("silsilah_members");
    if (saved) {
      state.members = JSON.parse(saved);
      if (state.members.length > 0) {
        state.selectedMemberId = state.members[0].id;
        state.focusMemberId = state.members[0].id;
      }
    }
  }

  function saveToLocalStorage() {
    localStorage.setItem("silsilah_members", JSON.stringify(state.members));
  }

  function setupTheme() {
    const savedTheme = localStorage.getItem("silsilah_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeToggleUI(savedTheme);
  }

  function updateThemeToggleUI(theme) {
    const sunIcon = themeToggle.querySelector(".sun-icon");
    const moonIcon = themeToggle.querySelector(".moon-icon");
    if (theme === "dark") {
      sunIcon.style.display = "none";
      moonIcon.style.display = "block";
    } else {
      sunIcon.style.display = "block";
      moonIcon.style.display = "none";
    }
  }

  // ==========================================================================
  // GENEALOGY HELPER QUERIES (Manipulasi Graf Silsilah)
  // ==========================================================================
  function findMember(id) {
    return state.members.find(m => m.id === id) || null;
  }

  function getParents(id) {
    const member = findMember(id);
    if (!member) return { father: null, mother: null };
    return {
      father: member.fatherId ? findMember(member.fatherId) : null,
      mother: member.motherId ? findMember(member.motherId) : null
    };
  }

  function getSpouse(id) {
    const member = findMember(id);
    if (!member || !member.spouseId) return null;
    return findMember(member.spouseId);
  }

  function getChildren(id) {
    if (!id) return [];
    return state.members.filter(m => m.fatherId === id || m.motherId === id);
  }

  // Menemukan leluhur teratas (orang yang tidak memiliki ayah dan ibu di database)
  function getRoots() {
    return state.members.filter(m => !m.fatherId && !m.motherId);
  }

  // ==========================================================================
  // CRUD & RELATION OPERATIONS
  // ==========================================================================
  
  // 1. Tambah Anggota
  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("new-name").value.trim();
    const gender = document.querySelector('input[name="new-gender"]:checked').value;
    const birthPlace = document.getElementById("new-birth-place").value.trim();
    const birthDate = document.getElementById("new-birth-date").value;
    const deathPlace = document.getElementById("new-death-place").value.trim();
    const deathDate = document.getElementById("new-death-date").value;
    const notes = document.getElementById("new-notes").value.trim();

    const newMember = {
      id: "member_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      name,
      gender,
      birthPlace: birthPlace || null,
      birthDate: birthDate || null,
      deathPlace: deathPlace || null,
      deathDate: deathDate || null,
      notes: notes || null,
      fatherId: null,
      motherId: null,
      spouseId: null
    };

    state.members.push(newMember);
    state.selectedMemberId = newMember.id;
    
    // Jika ini anggota pertama, jadikan juga focus silsilah
    if (!state.focusMemberId) {
      state.focusMemberId = newMember.id;
    }

    saveToLocalStorage();
    addForm.reset();
    renderUI();
  });

  // 2. Edit Anggota
  btnEdit.addEventListener("click", () => {
    const member = findMember(state.selectedMemberId);
    if (!member) return;

    // Isi formulir modal edit
    document.getElementById("edit-id").value = member.id;
    document.getElementById("edit-name").value = member.name;
    
    if (member.gender === "Laki-laki") {
      document.getElementById("edit-gender-l").checked = true;
    } else {
      document.getElementById("edit-gender-p").checked = true;
    }
    
    document.getElementById("edit-birth-place").value = member.birthPlace || "";
    document.getElementById("edit-birth-date").value = member.birthDate || "";
    document.getElementById("edit-death-place").value = member.deathPlace || "";
    document.getElementById("edit-death-date").value = member.deathDate || "";
    document.getElementById("edit-notes").value = member.notes || "";

    openModal(editModal);
  });

  editForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("edit-id").value;
    const name = document.getElementById("edit-name").value.trim();
    const gender = document.querySelector('input[name="edit-gender"]:checked').value;
    const birthPlace = document.getElementById("edit-birth-place").value.trim();
    const birthDate = document.getElementById("edit-birth-date").value;
    const deathPlace = document.getElementById("edit-death-place").value.trim();
    const deathDate = document.getElementById("edit-death-date").value;
    const notes = document.getElementById("edit-notes").value.trim();

    const member = findMember(id);
    if (member) {
      member.name = name;
      member.gender = gender;
      member.birthPlace = birthPlace || null;
      member.birthDate = birthDate || null;
      member.deathPlace = deathPlace || null;
      member.deathDate = deathDate || null;
      member.notes = notes || null;

      saveToLocalStorage();
      closeModal(editModal);
      renderUI();
    }
  });

  // 3. Hapus Anggota
  function deleteMember(id) {
    if (!confirm("Apakah Anda yakin ingin menghapus anggota ini? Seluruh data hubungan keluarga dengan orang ini juga akan diputuskan.")) return;

    // Bersihkan hubungan yang merujuk ke ID ini pada anggota lain
    state.members.forEach(m => {
      if (m.fatherId === id) m.fatherId = null;
      if (m.motherId === id) m.motherId = null;
      if (m.spouseId === id) m.spouseId = null;
    });

    // Buang anggota dari array
    state.members = state.members.filter(m => m.id !== id);

    // Reset pilihan jika dihapus
    if (state.selectedMemberId === id) {
      state.selectedMemberId = state.members.length > 0 ? state.members[0].id : null;
    }
    if (state.focusMemberId === id) {
      state.focusMemberId = state.members.length > 0 ? state.members[0].id : null;
    }

    saveToLocalStorage();
    renderUI();
  }

  // 4. Tambah Hubungan Keluarga
  btnAddRel.addEventListener("click", () => {
    const member = findMember(state.selectedMemberId);
    if (!member) return;

    relSourceName.value = member.name;
    
    // Isi dropdown dengan kandidat target (kandidat !== diri sendiri)
    relTargetSelect.innerHTML = "";
    const candidates = state.members.filter(m => m.id !== member.id);
    
    if (candidates.length === 0) {
      alert("Masukkan anggota keluarga lain terlebih dahulu sebelum menghubungkan relasi.");
      return;
    }

    candidates.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.innerText = `${c.name} (${c.gender})`;
      relTargetSelect.appendChild(opt);
    });

    // Sesuaikan pilihan jenis kelamin secara otomatis berdasarkan tipe hubungan awal
    updateRelationOptions(member);
    openModal(relationModal);
  });

  // Pastikan filter gender berjalan saat tipe relasi diubah
  relTypeSelect.addEventListener("change", () => {
    const member = findMember(state.selectedMemberId);
    if (member) updateRelationOptions(member);
  });

  function updateRelationOptions(member) {
    const type = relTypeSelect.value;
    const candidates = state.members.filter(m => m.id !== member.id);
    
    relTargetSelect.innerHTML = "";
    
    // Terapkan filter gender opsional untuk memudahkan pemilihan
    let filtered = candidates;
    if (type === "father") {
      filtered = candidates.filter(c => c.gender === "Laki-laki");
    } else if (type === "mother") {
      filtered = candidates.filter(c => c.gender === "Perempuan");
    } else if (type === "spouse") {
      // Pasangan berlawanan jenis kelamin atau bebas
      const targetGender = member.gender === "Laki-laki" ? "Perempuan" : "Laki-laki";
      filtered = candidates.filter(c => c.gender === targetGender);
    }

    if (filtered.length === 0) {
      const opt = document.createElement("option");
      opt.disabled = true;
      opt.selected = true;
      opt.innerText = "-- Tidak ada anggota dengan kelamin yang cocok --";
      relTargetSelect.appendChild(opt);
    } else {
      filtered.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.innerText = `${c.name} (${c.gender})`;
        relTargetSelect.appendChild(opt);
      });
    }
  }

  relationForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const sourceId = state.selectedMemberId;
    const targetId = relTargetSelect.value;
    const type = relTypeSelect.value;

    if (!targetId) {
      alert("Silakan pilih anggota keluarga target.");
      return;
    }

    const source = findMember(sourceId);
    const target = findMember(targetId);

    if (source && target) {
      if (type === "father") {
        source.fatherId = target.id;
      } else if (type === "mother") {
        source.motherId = target.id;
      } else if (type === "spouse") {
        // Hubungan timbal balik untuk pasangan
        // Putuskan hubungan lama jika ada
        if (source.spouseId) {
          const oldSpouse = findMember(source.spouseId);
          if (oldSpouse) oldSpouse.spouseId = null;
        }
        if (target.spouseId) {
          const oldSpouse = findMember(target.spouseId);
          if (oldSpouse) oldSpouse.spouseId = null;
        }
        source.spouseId = target.id;
        target.spouseId = source.id;
      } else if (type === "child") {
        // Tentukan siapa orang tua berdasarkan gender pelaku
        if (source.gender === "Laki-laki") {
          target.fatherId = source.id;
        } else {
          target.motherId = source.id;
        }
      }

      saveToLocalStorage();
      closeModal(relationModal);
      renderUI();
    }
  });

  // ==========================================================================
  // EVENT LISTENERS GLOBAL
  // ==========================================================================
  function setupEventListeners() {
    // Theme toggle
    themeToggle.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme");
      const newTheme = currentTheme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", newTheme);
      localStorage.setItem("silsilah_theme", newTheme);
      updateThemeToggleUI(newTheme);
    });

    // Refresh logo
    document.getElementById("logo-refresh").addEventListener("click", () => {
      if (state.members.length > 0) {
        state.focusMemberId = state.members[0].id;
        state.selectedMemberId = state.members[0].id;
        switchTab("interactive");
      }
    });

    // Sidebar search
    searchInput.addEventListener("input", (e) => {
      renderSidebarList(e.target.value);
    });

    // Tab switching
    tabButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-tab");
        switchTab(tab);
      });
    });

    // Zooming
    btnZoomIn.addEventListener("click", () => adjustZoom(0.1));
    btnZoomOut.addEventListener("click", () => adjustZoom(-0.1));
    btnZoomReset.addEventListener("click", () => adjustZoom(0, true));

    // Printing
    btnPrint.addEventListener("click", () => {
      window.print();
    });

    // Backup: Ekspor JSON
    btnExport.addEventListener("click", () => {
      if (state.members.length === 0) {
        alert("Database kosong! Tidak ada data untuk diekspor.");
        return;
      }
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.members, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "cadangan_silsilah_keluarga.json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    });

    // Backup: Impor JSON
    btnTriggerImport.addEventListener("click", () => {
      importFileInput.click();
    });

    importFileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(evt) {
        try {
          const imported = JSON.parse(evt.target.result);
          if (Array.isArray(imported)) {
            if (confirm(`Anda akan mengimpor ${imported.length} data anggota keluarga. Data saat ini akan ditimpa. Lanjutkan?`)) {
              state.members = imported;
              if (state.members.length > 0) {
                state.selectedMemberId = state.members[0].id;
                state.focusMemberId = state.members[0].id;
              } else {
                state.selectedMemberId = null;
                state.focusMemberId = null;
              }
              saveToLocalStorage();
              renderUI();
              alert("Data berhasil diimpor!");
            }
          } else {
            alert("Format file JSON cadangan tidak valid (harus berupa array).");
          }
        } catch (err) {
          alert("Gagal membaca file JSON: " + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = ""; // Reset input
    });

    // Muat data sampel
    btnLoadSample.addEventListener("click", () => {
      if (state.members.length > 0) {
        if (!confirm("Memuat data contoh akan menimpa data yang ada saat ini. Lanjutkan?")) return;
      }
      state.members = JSON.parse(JSON.stringify(SAMPLE_DATA)); // Deep copy
      state.selectedMemberId = "raden_wijaya";
      state.focusMemberId = "raden_wijaya";
      saveToLocalStorage();
      renderUI();
    });

    // Kosongkan database
    btnClearAll.addEventListener("click", () => {
      if (!confirm("PERINGATAN! Anda akan menghapus SELURUH data silsilah keluarga secara permanen. Tindakan ini tidak dapat dibatalkan. Lanjutkan?")) return;
      state.members = [];
      state.selectedMemberId = null;
      state.focusMemberId = null;
      saveToLocalStorage();
      renderUI();
    });
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    tabButtons.forEach(btn => {
      if (btn.getAttribute("data-tab") === tabName) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    tabPanes.forEach(pane => {
      if (pane.id === `tab-${tabName}`) {
        pane.classList.add("active");
      } else {
        pane.classList.remove("active");
      }
    });

    // Perbarui judul kanvas
    if (tabName === "interactive") {
      canvasTitle.innerText = "Pohon Fokus Keluarga (Generasi Terpilih)";
    } else if (tabName === "full-tree") {
      canvasTitle.innerText = "Bagan Silsilah Lengkap (Seluruh Keturunan)";
    } else {
      canvasTitle.innerText = "Daftar Tabel Anggota Keluarga";
    }

    renderActiveTabContent();
  }

  function adjustZoom(amount, reset = false) {
    const tab = state.activeTab;
    if (tab === "table-list") return; // Tidak ada zoom untuk tabel
    
    if (reset) {
      state.zoomLevels[tab] = 1.0;
    } else {
      let nextZoom = state.zoomLevels[tab] + amount;
      if (nextZoom >= 0.5 && nextZoom <= 2.0) {
        state.zoomLevels[tab] = parseFloat(nextZoom.toFixed(1));
      }
    }

    // Terapkan zoom sebagai CSS transform
    const targetEl = tab === "interactive" ? interactiveRoot : fullTreeRoot;
    targetEl.style.transform = `scale(${state.zoomLevels[tab]})`;
    targetEl.style.transformOrigin = "top center";
    
    // Update teks tombol reset zoom
    btnZoomReset.innerText = `${Math.round(state.zoomLevels[tab] * 100)}%`;
  }

  // ==========================================================================
  // VIEW RENDERERS (RENDER UI DINAMIS)
  // ==========================================================================
  function renderUI() {
    renderSidebarList();
    renderSelectedMemberPanel();
    renderActiveTabContent();
  }

  function renderActiveTabContent() {
    // Reset zoom ke default visual
    adjustZoom(0, true);

    if (state.members.length === 0) {
      renderEmptyState();
      return;
    }

    if (state.activeTab === "interactive") {
      renderInteractiveTree();
    } else if (state.activeTab === "full-tree") {
      renderFullTree();
    } else if (state.activeTab === "table-list") {
      renderTableList();
    }
  }

  function renderEmptyState() {
    const html = `
      <div class="empty-state">
        <div class="empty-state-icon">🌳</div>
        <h3>Database Silsilah Kosong</h3>
        <p>Silakan isi data keluarga Anda pada formulir di sebelah kiri atau muat data contoh silsilah kerajaan Majapahit.</p>
        <button class="btn btn-primary" onclick="document.getElementById('btn-load-sample').click()">Muat Data Contoh</button>
      </div>
    `;
    interactiveRoot.innerHTML = html;
    fullTreeRoot.innerHTML = html;
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 40px;">
          Database kosong. Masukkan data di panel kiri.
        </td>
      </tr>
    `;
  }

  // Render List Anggota di Sidebar
  function renderSidebarList(filterText = "") {
    sidebarList.innerHTML = "";
    const cleanFilter = filterText.toLowerCase().trim();

    const filtered = state.members.filter(m => m.name.toLowerCase().includes(cleanFilter));

    if (filtered.length === 0) {
      sidebarList.innerHTML = `<div style="text-align: center; font-size: 0.8rem; color: var(--text-muted); padding: 12px;">Tidak ditemukan nama "${filterText}"</div>`;
      return;
    }

    filtered.forEach(m => {
      const isSelected = m.id === state.selectedMemberId;
      const birthYear = m.birthDate ? m.birthDate.split("-")[0] : "?";
      const deathYear = m.deathDate ? m.deathDate.split("-")[0] : (m.deathPlace ? "Wafat" : "Hidup");
      
      const item = document.createElement("div");
      item.className = `member-list-item ${isSelected ? 'active' : ''}`;
      
      item.innerHTML = `
        <div class="member-list-info">
          <span class="member-list-name">
            <span class="member-list-gender-dot ${m.gender === 'Laki-laki' ? 'l' : 'p'}"></span>
            ${m.name}
          </span>
          <span class="member-list-meta">${birthYear} – ${deathYear}</span>
        </div>
        <div class="member-list-actions">
          <button class="list-action-btn focus-btn" title="Jadikan Fokus Pohon">🎯</button>
          <button class="list-action-btn delete-btn" title="Hapus Anggota">🗑️</button>
        </div>
      `;

      // Clicks
      item.addEventListener("click", (e) => {
        // Cegah trigger jika mengklik tombol aksi
        if (e.target.closest(".list-action-btn")) return;
        state.selectedMemberId = m.id;
        renderSidebarList(filterText);
        renderSelectedMemberPanel();
      });

      item.querySelector(".focus-btn").addEventListener("click", () => {
        state.focusMemberId = m.id;
        state.selectedMemberId = m.id;
        switchTab("interactive");
      });

      item.querySelector(".delete-btn").addEventListener("click", () => {
        deleteMember(m.id);
      });

      sidebarList.appendChild(item);
    });
  }

  // Render Panel Info Anggota Terpilih di Sidebar
  function renderSelectedMemberPanel() {
    const member = findMember(state.selectedMemberId);
    if (!member) {
      selectedPanel.classList.remove("active");
      return;
    }

    selectedPanel.classList.add("active");
    pName.innerText = member.name;
    pGender.innerText = member.gender;
    
    const bDate = member.birthDate ? formatDateIndo(member.birthDate) : "-";
    const bPlace = member.birthPlace ? `di ${member.birthPlace}` : "";
    pBirth.innerText = `${bDate} ${bPlace}` || "-";
    
    if (member.deathDate || member.deathPlace) {
      const dDate = member.deathDate ? formatDateIndo(member.deathDate) : "-";
      const dPlace = member.deathPlace ? `di ${member.deathPlace}` : "";
      pDeath.innerText = `${dDate} ${dPlace}`;
    } else {
      pDeath.innerText = "Masih Hidup / Tidak ada data";
    }

    pNotes.innerText = member.notes || "-";
  }

  // RENDER TAB 1: POHON FOKUS INTERAKTIF (3 GENERASI)
  function renderInteractiveTree() {
    interactiveRoot.innerHTML = "";
    
    const focusMember = findMember(state.focusMemberId);
    if (!focusMember) return;

    // 1. Dapatkan relasi
    const parents = getParents(focusMember.id);
    const spouse = getSpouse(focusMember.id);
    const children = getChildren(focusMember.id);

    // ====================================
    // ROW 1: ORANG TUA (Parents Row)
    // ====================================
    const parentsRow = document.createElement("div");
    parentsRow.className = "tree-row tree-row-parents";

    // Bapak
    if (parents.father) {
      parentsRow.appendChild(createMemberCardHTML(parents.father));
    } else {
      parentsRow.appendChild(createEmptyCardHTML("Tambah Ayah", () => {
        openAddRelationFromShortcut(focusMember.id, "father");
      }));
    }

    // Ibu
    if (parents.mother) {
      parentsRow.appendChild(createMemberCardHTML(parents.mother));
    } else {
      parentsRow.appendChild(createEmptyCardHTML("Tambah Ibu", () => {
        openAddRelationFromShortcut(focusMember.id, "mother");
      }));
    }

    interactiveRoot.appendChild(parentsRow);

    // ====================================
    // ROW 2: FOKUS & PASANGAN (Focus Row)
    // ====================================
    const focusRow = document.createElement("div");
    focusRow.className = "tree-row tree-row-focus";
    
    const coupleWrapper = document.createElement("div");
    coupleWrapper.className = "focus-spouse-wrapper";
    
    // Kartu Utama
    coupleWrapper.appendChild(createMemberCardHTML(focusMember, true));

    // Penghubung Hati / Pernikahan
    if (spouse) {
      const heart = document.createElement("div");
      heart.className = "spouse-connector-heart";
      heart.innerHTML = "❤️";
      heart.title = "Pasangan Nikah";
      coupleWrapper.appendChild(heart);
      coupleWrapper.appendChild(createMemberCardHTML(spouse));
    } else {
      // Tampilkan tombol tambah pasangan
      const heart = document.createElement("div");
      heart.className = "spouse-connector-heart";
      heart.innerHTML = "➕";
      coupleWrapper.appendChild(heart);
      
      coupleWrapper.appendChild(createEmptyCardHTML("Tambah Pasangan", () => {
        openAddRelationFromShortcut(focusMember.id, "spouse");
      }));
    }

    focusRow.appendChild(coupleWrapper);
    interactiveRoot.appendChild(focusRow);

    // ====================================
    // ROW 3: ANAK-ANAK (Children Row)
    // ====================================
    const childrenRow = document.createElement("div");
    childrenRow.className = "tree-row tree-row-children";

    if (children.length > 0) {
      children.forEach(child => {
        childrenRow.appendChild(createMemberCardHTML(child));
      });
    }
    
    // Selalu tampilkan tombol tambah anak baru di baris anak
    childrenRow.appendChild(createEmptyCardHTML("Tambah Anak", () => {
      openAddRelationFromShortcut(focusMember.id, "child");
    }));

    interactiveRoot.appendChild(childrenRow);
  }

  // Pembuat Kartu Anggota HTML untuk Tampilan Fokus
  function createMemberCardHTML(member, isFocused = false) {
    const birthYear = member.birthDate ? member.birthDate.split("-")[0] : "?";
    const deathYear = member.deathDate ? member.deathDate.split("-")[0] : (member.deathPlace ? "Wafat" : "Hidup");
    
    const card = document.createElement("div");
    card.className = `member-card ${member.gender === 'Laki-laki' ? 'male' : 'female'} ${isFocused ? 'focused' : ''}`;
    
    card.innerHTML = `
      <div class="card-avatar">${member.gender === 'Laki-laki' ? '👨' : '👩'}</div>
      <div class="card-name" title="${member.name}">${member.name}</div>
      <div class="card-lifespan">${birthYear} – ${deathYear}</div>
    `;

    // Clicks pada kartu mengubah fokus silsilah
    card.addEventListener("click", () => {
      state.focusMemberId = member.id;
      state.selectedMemberId = member.id;
      renderUI();
    });

    return card;
  }

  // Pembuat Kartu Kosong (Pintasan Tambah Hubungan)
  function createEmptyCardHTML(labelText, clickCallback) {
    const card = document.createElement("div");
    card.className = "member-card member-card-empty";
    card.innerHTML = `
      <span style="font-size: 1.25rem;">➕</span>
      <span class="empty-card-title">${labelText}</span>
    `;
    card.addEventListener("click", clickCallback);
    return card;
  }

  // Membuka modal tambah hubungan langsung dengan parameter autofill
  function openAddRelationFromShortcut(sourceId, relationType) {
    state.selectedMemberId = sourceId;
    const source = findMember(sourceId);
    if (!source) return;

    relSourceName.value = source.name;
    relTypeSelect.value = relationType;

    // Isi target select
    updateRelationOptions(source);
    openModal(relationModal);
  }

  // ==========================================================================
  // RENDER TAB 2: BAGAN SILSILAH LENGKAP REKURSIF (CSS ORG CHART)
  // ==========================================================================
  function renderFullTree() {
    fullTreeRoot.innerHTML = "";
    
    // 1. Temukan semua leluhur awal (roots)
    const roots = getRoots();

    if (roots.length === 0) {
      // Jika graf melingkar atau aneh, ambil anggota pertama sebagai root cadangan
      if (state.members.length > 0) {
        roots.push(state.members[0]);
      } else {
        return;
      }
    }

    // Kita buat wadah <ul> utama pohon
    const mainUl = document.createElement("ul");

    roots.forEach(root => {
      // Render simpul leluhur secara rekursif
      mainUl.appendChild(buildRecursiveTreeNode(root));
    });

    fullTreeRoot.appendChild(mainUl);
  }

  // Fungsi rekursif untuk menyusun pohon HTML bercabang silsilah keluarga
  function buildRecursiveTreeNode(member) {
    const li = document.createElement("li");
    
    // Siapkan kotak couple (Suami + Istri) jika ada pasangan
    const spouse = getSpouse(member.id);
    const nodeBox = document.createElement("div");
    nodeBox.className = "node-couple";

    // Kartu Suami/Istri Utama
    const mainCard = createMinimalCardHTML(member);
    nodeBox.appendChild(mainCard);

    if (spouse) {
      // Penghubung tanda nikah
      const connector = document.createElement("span");
      connector.className = "spouse-link-line";
      connector.innerText = "💍";
      nodeBox.appendChild(connector);
      
      // Kartu Pasangan
      const spouseCard = createMinimalCardHTML(spouse);
      nodeBox.appendChild(spouseCard);
    }

    li.appendChild(nodeBox);

    // Kueri anak-anak dari pasangan ini
    // Untuk menghindari perulangan render anak di kartu pasangan, kita hanya menggambar anak jika member adalah Suami (Laki-laki)
    // ATAU jika istri tidak memiliki suami terdaftar di DB (kasus single mother)
    let drawChildren = false;
    if (member.gender === "Laki-laki") {
      drawChildren = true;
    } else if (member.gender === "Perempuan" && !member.spouseId) {
      drawChildren = true;
    }

    if (drawChildren) {
      const children = getChildren(member.id);
      if (children.length > 0) {
        const childrenUl = document.createElement("ul");
        children.forEach(child => {
          childrenUl.appendChild(buildRecursiveTreeNode(child));
        });
        li.appendChild(childrenUl);
      }
    }

    return li;
  }

  // Pembuat Kartu Minimalis untuk Tampilan Bagan Garis
  function createMinimalCardHTML(member) {
    const birthYear = member.birthDate ? member.birthDate.split("-")[0] : "?";
    const deathYear = member.deathDate ? member.deathDate.split("-")[0] : (member.deathPlace ? "Wafat" : "Hidup");

    const card = document.createElement("div");
    card.className = `member-card ${member.gender === 'Laki-laki' ? 'male' : 'female'}`;
    
    card.innerHTML = `
      <div class="card-avatar" style="font-size:0.8rem; width:24px; height:24px; margin-bottom: 4px;">
        ${member.gender === 'Laki-laki' ? '👨' : '👩'}
      </div>
      <div class="card-name" style="font-size:0.75rem; font-weight:700;">${member.name}</div>
      <div class="card-lifespan" style="font-size:0.65rem;">${birthYear} – ${deathYear}</div>
    `;

    // Clicks pada kartu full tree mengubah focus & selected
    card.addEventListener("click", (e) => {
      e.stopPropagation(); // Cegah bubling
      state.selectedMemberId = member.id;
      state.focusMemberId = member.id;
      renderUI();
      // Beralih ke tab fokus untuk navigasi interaktif
      switchTab("interactive");
    });

    return card;
  }

  // ==========================================================================
  // RENDER TAB 3: TABEL DAFTAR KELUARGA (TABLE VIEW)
  // ==========================================================================
  function renderTableList() {
    tableBody.innerHTML = "";

    state.members.forEach(m => {
      const birth = m.birthDate ? `${formatDateIndo(m.birthDate)} (${m.birthPlace || '-'})` : "-";
      const death = m.deathDate ? `${formatDateIndo(m.deathDate)} (${m.deathPlace || '-'})` : (m.deathPlace ? "Wafat" : "Hidup");
      
      const parents = getParents(m.id);
      const fatherName = parents.father ? parents.father.name : "";
      const motherName = parents.mother ? parents.mother.name : "";
      
      let parentText = "-";
      if (fatherName && motherName) {
        parentText = `Ayah: ${fatherName}<br>Ibu: ${motherName}`;
      } else if (fatherName) {
        parentText = `Ayah: ${fatherName}`;
      } else if (motherName) {
        parentText = `Ibu: ${motherName}`;
      }

      const spouse = getSpouse(m.id);
      const spouseText = spouse ? spouse.name : "-";

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${m.name}</strong></td>
        <td>${m.gender}</td>
        <td>Lahir: ${birth}<br>Wafat: ${death}</td>
        <td>${parentText}</td>
        <td>${spouseText}</td>
        <td>${m.notes || "-"}</td>
      `;

      tableBody.appendChild(tr);
    });
  }

  // ==========================================================================
  // HELPER MODALS & DATE FORMATTERS
  // ==========================================================================
  function openModal(modalEl) {
    modalEl.classList.add("open");
  }

  function closeModal(modalEl) {
    modalEl.classList.remove("open");
  }

  function formatDateIndo(dateString) {
    if (!dateString) return "";
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    const parts = dateString.split("-");
    if (parts.length !== 3) return dateString; // Fallback jika tidak sesuai format YYYY-MM-DD
    
    const year = parts[0];
    const month = months[parseInt(parts[1], 10) - 1];
    const day = parseInt(parts[2], 10);
    
    return `${day} ${month} ${year}`;
  }

  // Jalankan inisialisasi aplikasi
  init();
});
