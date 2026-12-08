/**
 * ============================================================================
 * Nama Aplikasi : ENJIN - AI Vehicle Diagnostic & Service Platform
 * Nama Modul    : Logika Aplikasi Utama (js/app.js)
 * Versi         : v1.1
 * Tim Pencipta  : Marvel Ardo Guritno, Raditya Yusuf Tri Arnindra,
 *                 Sayf Istighfarotul Jihad, Almer Muhammad Fahrizal
 * Deskripsi     : Mengelola state kendaraan pada localStorage, tema tampilan
 *                 Light & Dark Mode, alur percakapan interaktif Symptom
 *                 Checker AI, kalkulasi hasil diagnosis, simulasi booking
 *                 bengkel, pelacakan bantuan darurat 24/7, serta penyimpanan
 *                 otomatis ke Vehicle Service History.
 * ============================================================================
 */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
   * Konstanta Kunci Penyimpanan & Data Bawaan
   * ------------------------------------------------------------------------ */
  const STORAGE_KEYS = {
    VEHICLE: "enjin_vehicle_profile",
    DIAGNOSIS: "enjin_latest_diagnosis",
    HISTORY: "enjin_service_history",
    THEME: "enjin_theme_mode"
  };

  const DEFAULT_VEHICLE = {
    brand: "Honda",
    model: "Civic",
    year: "2018",
    engine: "1.8L",
    transmission: "Manual",
    mileage: "45.000"
  };

  const DEFAULT_DIAGNOSIS = {
    id: "diag-default-fuelpump",
    problem: "Fuel Pump (Pompa Bahan Bakar)",
    urgency: "Tinggi",
    costEstimate: "Rp 1.500.000 - 2.500.000",
    checkEngineStatus: "Ya, menyala",
    summary:
      "Gejala mesin tiba-tiba mati saat berhenti (idle) mengindikasikan suplai tekanan bahan bakar tidak stabil menuju ruang bakar.",
    technicalDetail:
      "Pada Honda Civic 1.8L, penurunan tekanan fuel pump atau filter bensin yang tersumbat menyebabkan mesin kehilangan pasokan bahan bakar saat putaran rendah. Disarankan segera melakukan uji fuel pressure gauge sebelum melakukan perjalanan jauh.",
    nextSteps: [
      "Cek tekanan bahan bakar",
      "Periksa kondisi fuel pump",
      "Lakukan penggantian jika diperlukan"
    ],
    timestamp: new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    })
  };

  const SEED_HISTORY = [
    {
      id: "hist-seed-1",
      type: "Servis",
      title: "Servis Berkala 40.000 km & Ganti Oli",
      vehicle: "Honda Civic 1.8 • 2018",
      date: "14 Okt 2026",
      cost: "Rp 850.000",
      status: "Selesai"
    },
    {
      id: "hist-seed-2",
      type: "Diagnosa",
      title: "Pengecekan Kampas Rem & Minyak Rem",
      vehicle: "Honda Civic 1.8 • 2018",
      date: "02 Nov 2026",
      cost: "Rp 450.000",
      status: "Selesai"
    }
  ];

  const PARTNER_WORKSHOPS = [
    {
      id: "bengkel-1",
      name: "ENJIN Auto Care Sudirman",
      address: "Jl. Jend. Sudirman Kav. 42, Jakarta Pusat",
      distance: "1.2 km",
      rating: "4.9",
      reviews: 318,
      specialty: "Mesin & Sistem Bahan Bakar",
      costEstimate: "Rp 1.500.000 - 2.200.000",
      eta: "Tersedia Hari Ini • 14:00"
    },
    {
      id: "bengkel-2",
      name: "Bengkel Prima Motor Kemang",
      address: "Jl. Kemang Raya No. 88, Jakarta Selatan",
      distance: "2.8 km",
      rating: "4.8",
      reviews: 204,
      specialty: "Diagnostik OBD-II & Injeksi",
      costEstimate: "Rp 1.600.000 - 2.450.000",
      eta: "Tersedia Hari Ini • 15:30"
    },
    {
      id: "bengkel-3",
      name: "Sentral Honda Specialist Senayan",
      address: "Jl. Asia Afrika No. 19, Jakarta Pusat",
      distance: "3.5 km",
      rating: "4.9",
      reviews: 412,
      specialty: "Spesialis Honda & Fuel System",
      costEstimate: "Rp 1.750.000 - 2.500.000",
      eta: "Tersedia Besok • 09:00"
    }
  ];

  /* ------------------------------------------------------------------------
   * Utilitas Penyimpanan (localStorage) & Helper UI
   * ------------------------------------------------------------------------ */

  /**
   * Mengambil data profil kendaraan aktif dari localStorage.
   * Jika belum tersedia, mengembalikan data default Honda Civic 2018.
   */
  function getVehicleData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VEHICLE);
      if (!raw) return { ...DEFAULT_VEHICLE };
      return { ...DEFAULT_VEHICLE, ...JSON.parse(raw) };
    } catch (error) {
      return { ...DEFAULT_VEHICLE };
    }
  }

  /**
   * Menyimpan data profil kendaraan ke localStorage.
   */
  function saveVehicleData(vehicleObj) {
    localStorage.setItem(STORAGE_KEYS.VEHICLE, JSON.stringify(vehicleObj));
  }

  /**
   * Membentuk ringkasan teks kendaraan sesuai format kartu Beranda.
   * Contoh: "Honda Civic 1.8 • 2018 • Manual • 45.000 km"
   */
  function formatVehicleSummary(vehicle) {
    const engineShort = String(vehicle.engine || "1.8L").replace(/L$/i, "");
    return `${vehicle.brand} ${vehicle.model} ${engineShort} • ${vehicle.year} • ${vehicle.transmission} • ${vehicle.mileage} km`;
  }

  /**
   * Mengambil daftar riwayat layanan kendaraan dari localStorage.
   */
  function getServiceHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(SEED_HISTORY));
        return [...SEED_HISTORY];
      }
      return JSON.parse(raw);
    } catch (error) {
      return [...SEED_HISTORY];
    }
  }

  /**
   * Menambahkan catatan baru ke Vehicle Service History tanpa duplikasi ID.
   */
  function addHistoryEntry(entry) {
    const history = getServiceHistory();
    const exists = history.some((item) => item.id === entry.id);
    if (exists) return;

    history.unshift(entry);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  }

  /**
   * Menampilkan pesan toast singkat di bagian atas layar aplikasi.
   */
  function showToast(message) {
    let toast = document.getElementById("enjin-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "enjin-toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toast._hideTimer);
    toast._hideTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  /**
   * Mengambil tema aktif dari URL (?theme=), localStorage, atau window.name
   * agar tetap konsisten saat berpindah halaman (baik di localhost maupun file://).
   */
  function getCurrentTheme(preferStoredOnly) {
    if (!preferStoredOnly) {
      const urlTheme = new URLSearchParams(window.location.search).get("theme");
      if (urlTheme === "light" || urlTheme === "dark") return urlTheme;
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === "light" || saved === "dark") return saved;
    } catch (error) {
      /* Abaikan jika localStorage dibatasi pada mode file:// */
    }

    const nameMatch = String(window.name || "").match(/ENJIN_THEME=(light|dark)/);
    if (nameMatch) return nameMatch[1];

    return "dark";
  }

  /**
   * Menambahkan parameter ?theme= pada tautan internal .html.
   */
  function buildThemedUrl(rawHref, theme) {
    if (!rawHref || !/\.html($|[?#])/i.test(rawHref)) return rawHref;
    const [baseAndQuery, hashPart] = rawHref.split("#");
    const [pathname, queryPart] = baseAndQuery.split("?");
    const params = new URLSearchParams(queryPart || "");
    params.set("theme", theme);
    const rebuilt = `${pathname}?${params.toString()}`;
    return hashPart !== undefined ? `${rebuilt}#${hashPart}` : rebuilt;
  }

  /**
   * Memperbarui seluruh tautan halaman internal agar membawa status tema aktif.
   */
  function syncLinksWithTheme(theme) {
    document.querySelectorAll("a[href]").forEach((anchor) => {
      const href = anchor.getAttribute("href");
      if (href && !href.startsWith("http") && /\.html($|[?#])/i.test(href)) {
        anchor.setAttribute("href", buildThemedUrl(href, theme));
      }
    });
  }

  /**
   * Menerapkan tema ke elemen root, menyinkronkan penyimpanan lintas-halaman,
   * serta memperbarui ikon/label tombol tema.
   */
  function applyTheme(theme) {
    const normalized = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", normalized);

    try {
      localStorage.setItem(STORAGE_KEYS.THEME, normalized);
    } catch (error) {
      /* Abaikan jika localStorage dibatasi */
    }
    window.name = `ENJIN_THEME=${normalized}`;

    try {
      const url = new URL(window.location.href);
      url.searchParams.set("theme", normalized);
      window.history.replaceState(null, "", url.toString());
    } catch (error) {
      /* Abaikan jika replaceState tidak didukung */
    }

    syncLinksWithTheme(normalized);

    const headerToggleBtn = document.getElementById("btn-theme-toggle");
    if (headerToggleBtn) {
      const isLight = normalized === "light";
      headerToggleBtn.setAttribute(
        "aria-label",
        isLight ? "Ganti ke Mode Gelap" : "Ganti ke Mode Terang"
      );
      headerToggleBtn.setAttribute(
        "title",
        isLight ? "Mode Gelap" : "Mode Terang"
      );
      headerToggleBtn.innerHTML = isLight
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
    }

    const modalToggleBtn = document.getElementById("modal-theme-toggle");
    if (modalToggleBtn) {
      modalToggleBtn.textContent =
        normalized === "light"
          ? "Beralih ke Mode Gelap (Dark)"
          : "Beralih ke Mode Terang (Light)";
    }
  }

  /**
   * Menginisialisasi tombol pengubah tema Light & Dark Mode serta sinkronisasi
   * saat berpindah halaman maupun tombol Back/Forward browser (bfcache).
   */
  function initThemeToggle() {
    applyTheme(getCurrentTheme(false));

    const handleToggle = () => {
      const nextTheme = getCurrentTheme(false) === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      showToast(
        nextTheme === "light"
          ? "Tampilan Light Mode diaktifkan"
          : "Tampilan Dark Mode diaktifkan"
      );
    };

    const headerToggleBtn = document.getElementById("btn-theme-toggle");
    const modalToggleBtn = document.getElementById("modal-theme-toggle");

    if (headerToggleBtn) {
      headerToggleBtn.addEventListener("click", handleToggle);
    }
    if (modalToggleBtn) {
      modalToggleBtn.addEventListener("click", handleToggle);
    }

    document.addEventListener("click", (event) => {
      const anchor = event.target.closest("a[href]");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (href && !href.startsWith("http") && /\.html($|[?#])/i.test(href)) {
        anchor.setAttribute("href", buildThemedUrl(href, getCurrentTheme(false)));
      }
    });

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        applyTheme(getCurrentTheme(true));
      }
    });
  }

  /**
   * Mengatur tombol notifikasi dan modal Akun pada seluruh halaman.
   */
  function initGlobalInteractions() {
    initThemeToggle();
    const notifBtn = document.getElementById("btn-notif");
    if (notifBtn) {
      notifBtn.addEventListener("click", () => {
        showToast("Tidak ada peringatan darurat baru. Jadwal servis aman.");
      });
    }

    const accountBtn = document.getElementById("nav-akun-btn");
    const accountModal = document.getElementById("account-modal");
    const closeModalBtn = document.getElementById("close-account-modal");

    if (accountBtn && accountModal) {
      accountBtn.addEventListener("click", () => {
        const vehicle = getVehicleData();
        const summaryTarget = document.getElementById("modal-vehicle-summary");
        if (summaryTarget) {
          summaryTarget.textContent = formatVehicleSummary(vehicle);
        }
        accountModal.classList.add("is-open");
      });
    }

    if (closeModalBtn && accountModal) {
      closeModalBtn.addEventListener("click", () => {
        accountModal.classList.remove("is-open");
      });
      accountModal.addEventListener("click", (event) => {
        if (event.target === accountModal) {
          accountModal.classList.remove("is-open");
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 1. Halaman Beranda (index.html)
   * ------------------------------------------------------------------------ */

  /**
   * Memuat data kendaraan aktif ke kartu profil kendaraan di Layar Beranda.
   */
  function initHomePage() {
    const vehicle = getVehicleData();
    const summaryEl = document.getElementById("home-vehicle-summary");
    const engineEl = document.getElementById("home-spec-engine");
    const transEl = document.getElementById("home-spec-transmission");
    const mileageEl = document.getElementById("home-spec-mileage");

    if (summaryEl) {
      summaryEl.textContent = `Kendaraan Saya: ${formatVehicleSummary(vehicle)}`;
    }
    if (engineEl) engineEl.textContent = vehicle.engine;
    if (transEl) transEl.textContent = vehicle.transmission;
    if (mileageEl) mileageEl.textContent = `${vehicle.mileage} km`;
  }

  /* ------------------------------------------------------------------------
   * 2. Halaman Data Kendaraan (kendaraan.html)
   * ------------------------------------------------------------------------ */

  /**
   * Mengisi form kendaraan dari localStorage dan menangani aksi tombol Simpan.
   */
  function initVehiclePage() {
    const form = document.getElementById("vehicle-form");
    if (!form) return;

    const vehicle = getVehicleData();
    const fields = {
      brand: document.getElementById("input-brand"),
      model: document.getElementById("input-model"),
      year: document.getElementById("input-year"),
      engine: document.getElementById("input-engine"),
      transmission: document.getElementById("input-transmission"),
      mileage: document.getElementById("input-mileage")
    };

    Object.keys(fields).forEach((key) => {
      if (fields[key]) {
        fields[key].value = vehicle[key] || DEFAULT_VEHICLE[key];
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const updatedVehicle = {
        brand: fields.brand.value.trim() || DEFAULT_VEHICLE.brand,
        model: fields.model.value.trim() || DEFAULT_VEHICLE.model,
        year: fields.year.value.trim() || DEFAULT_VEHICLE.year,
        engine: fields.engine.value.trim() || DEFAULT_VEHICLE.engine,
        transmission: fields.transmission.value || DEFAULT_VEHICLE.transmission,
        mileage: fields.mileage.value.trim() || DEFAULT_VEHICLE.mileage
      };

      saveVehicleData(updatedVehicle);
      showToast("Data kendaraan berhasil disimpan!");

      window.setTimeout(() => {
        window.location.href = buildThemedUrl("index.html", getCurrentTheme(false));
      }, 700);
    });
  }

  /* ------------------------------------------------------------------------
   * 3. Halaman Diagnosa AI (diagnosa.html)
   * ------------------------------------------------------------------------ */

  /**
   * Menghitung hasil diagnosis AI berdasarkan jawaban pengguna pada chat.
   */
  function calculateDiagnosis(symptomConfirmed, checkEngineAnswer) {
    const normalized = String(checkEngineAnswer || "").toLowerCase();
    const isStallIssue = symptomConfirmed !== false;

    if (isStallIssue) {
      let urgency = "Tinggi";
      let costEstimate = "Rp 1.500.000 - 2.500.000";
      if (normalized.includes("tidak tahu")) {
        costEstimate = "Rp 1.500.000 - 2.500.000";
      } else if (normalized === "tidak") {
        urgency = "Tinggi";
      }

      return {
        id: `diag-${Date.now()}`,
        problem: "Fuel Pump (Pompa Bahan Bakar)",
        urgency,
        costEstimate,
        checkEngineStatus: checkEngineAnswer,
        summary:
          "Gejala mesin mati mendadak saat berhenti di lampu merah mengarah kuat pada gangguan suplai bahan bakar dari Fuel Pump.",
        technicalDetail:
          "Ketika kendaraan berhenti (idle), tekanan pompa bahan bakar yang melemah tidak mampu mempertahankan aliran bensin ke injektor sehingga mesin mati tiba-tiba. Kondisi ini berisiko mogok di tengah lalu lintas.",
        nextSteps: [
          "Cek tekanan bahan bakar",
          "Periksa kondisi fuel pump",
          "Lakukan penggantian jika diperlukan"
        ],
        timestamp: new Date().toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        })
      };
    }

    return {
      id: `diag-${Date.now()}`,
      problem: "Sistem Pengapian / Throttle Body",
      urgency: "Sedang",
      costEstimate: "Rp 450.000 - 1.200.000",
      checkEngineStatus: checkEngineAnswer,
      summary:
        "Gejala yang dilaporkan memerlukan pemeriksaan sistem pengapian, busi, dan pembersihan throttle body.",
      technicalDetail:
        "Pembakaran tidak sempurna atau kotoran pada throttle body dapat membuat putaran mesin tidak stabil.",
      nextSteps: [
        "Lakukan pemindaian OBD-II scanner",
        "Periksa busi dan koil pengapian",
        "Bersihkan throttle body secara berkala"
      ],
      timestamp: new Date().toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    };
  }

  /**
   * Mengelola alur percakapan interaktif Symptom Checker AI di diagnosa.html.
   */
  function initDiagnosisPage() {
    const chatThread = document.getElementById("chat-thread");
    const quickReplies = document.getElementById("quick-replies");
    const chatForm = document.getElementById("chat-form");
    const chatInput = document.getElementById("chat-input");
    const vehicleBanner = document.getElementById("diag-vehicle-label");

    if (!chatThread || !quickReplies || !chatForm || !chatInput) return;

    const vehicle = getVehicleData();
    if (vehicleBanner) {
      vehicleBanner.textContent = `${vehicle.brand} ${vehicle.model} (${vehicle.year})`;
    }

    const state = {
      step: 1,
      symptomConfirmed: true,
      checkEngineAnswer: ""
    };

    function appendBubble(sender, text) {
      const row = document.createElement("div");
      row.className = sender === "user" ? "chat-row chat-row--user" : "chat-row";

      if (sender === "ai") {
        const avatar = document.createElement("div");
        avatar.className = "ai-avatar";
        avatar.textContent = "AI";
        row.appendChild(avatar);
      }

      const bubble = document.createElement("div");
      bubble.className =
        sender === "user" ? "chat-bubble chat-bubble--user" : "chat-bubble chat-bubble--ai";
      bubble.textContent = text;
      row.appendChild(bubble);

      chatThread.appendChild(row);
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }

    function renderQuickButtons(options) {
      quickReplies.innerHTML = "";
      options.forEach((label) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quick-reply-btn";
        btn.textContent = label;
        btn.addEventListener("click", () => handleUserAnswer(label));
        quickReplies.appendChild(btn);
      });
    }

    function handleUserAnswer(answerText) {
      const cleaned = answerText.trim();
      if (!cleaned) return;

      appendBubble("user", cleaned);
      chatInput.value = "";
      quickReplies.innerHTML = "";

      if (state.step === 1) {
        const lower = cleaned.toLowerCase();
        state.symptomConfirmed =
          lower.includes("iya") || lower.includes("ya") || lower.includes("benar") || lower.includes("mati");
        state.step = 2;

        window.setTimeout(() => {
          appendBubble(
            "ai",
            "Apakah ada indikator check engine menyala di dashboard?"
          );
          renderQuickButtons(["Ya, menyala", "Tidak", "Tidak tahu"]);
        }, 350);
        return;
      }

      if (state.step === 2) {
        state.checkEngineAnswer = cleaned;
        state.step = 3;

        const diagnosisResult = calculateDiagnosis(
          state.symptomConfirmed,
          state.checkEngineAnswer
        );
        localStorage.setItem(
          STORAGE_KEYS.DIAGNOSIS,
          JSON.stringify(diagnosisResult)
        );

        addHistoryEntry({
          id: diagnosisResult.id,
          type: "Diagnosa",
          title: diagnosisResult.problem,
          vehicle: `${vehicle.brand} ${vehicle.model} • ${vehicle.year}`,
          date: diagnosisResult.timestamp,
          cost: diagnosisResult.costEstimate,
          status: `Urgensi ${diagnosisResult.urgency}`
        });

        window.setTimeout(() => {
          appendBubble(
            "ai",
            "Analisa selesai! Menyiapkan hasil diagnosa dan estimasi perbaikan kendaraan kamu..."
          );

          const resultLinkBtn = document.createElement("a");
          resultLinkBtn.href = buildThemedUrl("hasil-diagnosa.html", getCurrentTheme(false));
          resultLinkBtn.className = "btn btn-primary";
          resultLinkBtn.style.marginTop = "6px";
          resultLinkBtn.textContent = "Lihat Hasil Diagnosa →";
          quickReplies.appendChild(resultLinkBtn);

          window.setTimeout(() => {
            window.location.href = buildThemedUrl("hasil-diagnosa.html", getCurrentTheme(false));
          }, 1100);
        }, 400);
      }
    }

    // Pesan pembuka AI sesuai alur simulasi percakapan bertahap
    appendBubble(
      "ai",
      "Halo! Saya AI ENJIN. Kendaraan kamu tiba-tiba mati saat berhenti di lampu merah, ya?"
    );
    renderQuickButtons(["Iya, benar", "Mesin brebet / bergetar"]);

    chatForm.addEventListener("submit", (event) => {
      event.preventDefault();
      handleUserAnswer(chatInput.value);
    });
  }

  /* ------------------------------------------------------------------------
   * 4. Halaman Hasil Diagnosa (hasil-diagnosa.html)
   * ------------------------------------------------------------------------ */

  /**
   * Menampilkan hasil kalkulasi diagnosa AI dan menyimpannya ke riwayat servis.
   */
  function initResultPage() {
    const problemEl = document.getElementById("result-problem-title");
    if (!problemEl) return;

    let result = { ...DEFAULT_DIAGNOSIS };
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.DIAGNOSIS);
      if (stored) {
        result = { ...DEFAULT_DIAGNOSIS, ...JSON.parse(stored) };
      } else {
        localStorage.setItem(STORAGE_KEYS.DIAGNOSIS, JSON.stringify(result));
      }
    } catch (error) {
      result = { ...DEFAULT_DIAGNOSIS };
    }

    const vehicle = getVehicleData();
    addHistoryEntry({
      id: result.id || DEFAULT_DIAGNOSIS.id,
      type: "Diagnosa",
      title: result.problem,
      vehicle: `${vehicle.brand} ${vehicle.model} • ${vehicle.year}`,
      date: result.timestamp || DEFAULT_DIAGNOSIS.timestamp,
      cost: result.costEstimate,
      status: `Urgensi ${result.urgency}`
    });

    const urgencyEl = document.getElementById("result-urgency");
    const costEl = document.getElementById("result-cost");
    const summaryEl = document.getElementById("result-summary");
    const detailTextEl = document.getElementById("result-detail-text");
    const stepsListEl = document.getElementById("result-steps-list");
    const toggleDetailBtn = document.getElementById("btn-toggle-detail");
    const detailPanel = document.getElementById("result-detail-panel");

    problemEl.textContent = `Kemungkinan Masalah: ${result.problem}`;
    if (urgencyEl) urgencyEl.textContent = `Tingkat Urgensi: ${result.urgency}`;
    if (costEl) costEl.textContent = `Estimasi Biaya: ${result.costEstimate}`;
    if (summaryEl) summaryEl.textContent = result.summary;
    if (detailTextEl) detailTextEl.textContent = result.technicalDetail;

    if (stepsListEl && Array.isArray(result.nextSteps)) {
      stepsListEl.innerHTML = "";
      result.nextSteps.forEach((stepText, index) => {
        const li = document.createElement("li");
        const num = document.createElement("span");
        num.className = "step-number";
        num.textContent = String(index + 1);

        const span = document.createElement("span");
        span.textContent = stepText;

        li.appendChild(num);
        li.appendChild(span);
        stepsListEl.appendChild(li);
      });
    }

    if (toggleDetailBtn && detailPanel) {
      toggleDetailBtn.addEventListener("click", () => {
        const isOpen = detailPanel.classList.toggle("is-open");
        toggleDetailBtn.textContent = isOpen
          ? "Sembunyikan Detail & Rekomendasi"
          : "Lihat Detail & Rekomendasi";
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 5. Halaman Bengkel Mitra (bengkel.html)
   * ------------------------------------------------------------------------ */

  /**
   * Merender daftar bengkel mitra terdekat dan menangani konfirmasi booking instan.
   */
  function initWorkshopPage() {
    const listContainer = document.getElementById("workshop-list");
    if (!listContainer) return;

    const modal = document.getElementById("booking-modal");
    const closeBookingBtn = document.getElementById("close-booking-modal");
    const modalTitle = document.getElementById("booking-workshop-name");
    const modalCode = document.getElementById("booking-code");
    const vehicle = getVehicleData();

    listContainer.innerHTML = "";
    PARTNER_WORKSHOPS.forEach((workshop) => {
      const card = document.createElement("article");
      card.className = "card workshop-card";
      card.innerHTML = `
        <div class="workshop-header">
          <div>
            <h2 class="workshop-name">${workshop.name}</h2>
            <p class="workshop-address">${workshop.address}</p>
          </div>
          <span class="rating-pill">★ ${workshop.rating} (${workshop.reviews})</span>
        </div>
        <div class="workshop-meta">
          <span>Jarak: <strong>${workshop.distance}</strong></span>
          <span>Estimasi: <strong>${workshop.costEstimate}</strong></span>
        </div>
        <div class="workshop-actions">
          <span class="workshop-eta">${workshop.eta}</span>
          <button type="button" class="btn btn-primary btn-sm book-btn">Booking Service</button>
        </div>
      `;

      const bookBtn = card.querySelector(".book-btn");
      bookBtn.addEventListener("click", () => {
        const code = `ENJ-${Math.floor(1000 + Math.random() * 9000)}`;
        addHistoryEntry({
          id: `book-${Date.now()}`,
          type: "Booking",
          title: `Booking Servis - ${workshop.name}`,
          vehicle: `${vehicle.brand} ${vehicle.model} • ${vehicle.year}`,
          date: new Date().toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric"
          }),
          cost: workshop.costEstimate,
          status: `Terjadwal (${code})`
        });

        bookBtn.textContent = "Sudah Dibooking ✓";
        bookBtn.classList.remove("btn-primary");
        bookBtn.classList.add("btn-secondary");
        bookBtn.disabled = true;

        if (modal && modalTitle && modalCode) {
          modalTitle.textContent = workshop.name;
          modalCode.textContent = code;
          modal.classList.add("is-open");
        } else {
          showToast(`Booking berhasil di ${workshop.name} (${code})`);
        }
      });

      listContainer.appendChild(card);
    });

    if (closeBookingBtn && modal) {
      closeBookingBtn.addEventListener("click", () => {
        modal.classList.remove("is-open");
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 6. Halaman Bantuan Darurat 24/7 (bantuan.html)
   * ------------------------------------------------------------------------ */

  /**
   * Mengelola panggilan darurat mekanik/towing serta simulasi pelacakan status.
   */
  function initEmergencyPage() {
    const mechanicBtn = document.getElementById("btn-call-mechanic");
    const towingBtn = document.getElementById("btn-call-towing");
    const trackerCard = document.getElementById("emergency-tracker");
    const trackerTitle = document.getElementById("tracker-service-title");
    const trackerEta = document.getElementById("tracker-eta");
    const cancelBtn = document.getElementById("btn-cancel-emergency");
    const stepNodes = document.querySelectorAll(".tracker-step");

    if (!mechanicBtn || !towingBtn || !trackerCard) return;

    let progressTimer = null;
    const vehicle = getVehicleData();

    function startDispatch(serviceType) {
      window.clearInterval(progressTimer);
      trackerCard.style.display = "block";
      trackerTitle.textContent =
        serviceType === "towing"
          ? "Unit Towing Darurat dalam Perjalanan"
          : "Mekanik Darurat 24/7 Menuju Lokasi";
      trackerEta.textContent =
        serviceType === "towing" ? "Estimasi tiba: 18 menit" : "Estimasi tiba: 12 menit";

      let currentStep = 0;
      const updateSteps = (activeIdx) => {
        stepNodes.forEach((node, idx) => {
          node.classList.toggle("is-active", idx <= activeIdx);
        });
      };

      updateSteps(0);
      addHistoryEntry({
        id: `sos-${Date.now()}`,
        type: "Darurat",
        title:
          serviceType === "towing"
            ? "Panggilan Towing Darurat 24/7"
            : "Panggilan Mekanik Darurat 24/7",
        vehicle: `${vehicle.brand} ${vehicle.model} • ${vehicle.year}`,
        date: new Date().toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }),
        cost: serviceType === "towing" ? "Rp 450.000" : "Rp 250.000",
        status: "Diproses"
      });

      showToast("Permintaan bantuan darurat dikirim!");

      progressTimer = window.setInterval(() => {
        currentStep += 1;
        if (currentStep >= stepNodes.length) {
          window.clearInterval(progressTimer);
          trackerEta.textContent = "Petugas telah tiba di lokasi Anda";
          return;
        }
        updateSteps(currentStep);
      }, 1800);
    }

    mechanicBtn.addEventListener("click", () => startDispatch("mechanic"));
    towingBtn.addEventListener("click", () => startDispatch("towing"));

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        window.clearInterval(progressTimer);
        trackerCard.style.display = "none";
        showToast("Permintaan darurat dibatalkan.");
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 7. Halaman Riwayat Servis & Diagnosa (riwayat.html)
   * ------------------------------------------------------------------------ */

  /**
   * Memuat daftar riwayat servis & diagnosis kendaraan dari localStorage.
   */
  function initHistoryPage() {
    const container = document.getElementById("history-list");
    const filterButtons = document.querySelectorAll("[data-history-filter]");
    if (!container) return;

    function renderList(filterType) {
      const records = getServiceHistory();
      const filtered =
        filterType === "Semua"
          ? records
          : records.filter((item) => item.type === filterType);

      container.innerHTML = "";
      if (filtered.length === 0) {
        container.innerHTML =
          '<div class="card"><p class="text-body-sm">Belum ada catatan pada kategori ini.</p></div>';
        return;
      }

      filtered.forEach((item) => {
        let badgeClass = "status-badge--done";
        if (String(item.status).toLowerCase().includes("tinggi")) {
          badgeClass = "status-badge--high";
        } else if (
          String(item.status).toLowerCase().includes("terjadwal") ||
          String(item.status).toLowerCase().includes("diproses")
        ) {
          badgeClass = "status-badge--warn";
        }

        const card = document.createElement("article");
        card.className = "card";
        card.innerHTML = `
          <div class="history-card-top">
            <div>
              <span class="history-meta-tag">${item.type} • ${item.date}</span>
              <h2 class="history-title">${item.title}</h2>
            </div>
            <span class="status-badge ${badgeClass}">${item.status}</span>
          </div>
          <div class="history-footer">
            <span>${item.vehicle}</span>
            <strong class="history-cost">${item.cost}</strong>
          </div>
        `;
        container.appendChild(card);
      });
    }

    renderList("Semua");

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("btn-primary"));
        filterButtons.forEach((b) => b.classList.add("btn-secondary"));
        btn.classList.remove("btn-secondary");
        btn.classList.add("btn-primary");
        renderList(btn.getAttribute("data-history-filter"));
      });
    });
  }

  /* ------------------------------------------------------------------------
   * Inisialisasi Otomatis Saat DOM Siap
   * ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initGlobalInteractions();
    initHomePage();
    initVehiclePage();
    initDiagnosisPage();
    initResultPage();
    initWorkshopPage();
    initEmergencyPage();
    initHistoryPage();
  });
})();
