const app = {
  state: { idx: 0, answers: [] },

  init() {
    document.getElementById(
      "total-questions"
    ).innerText = `/ ${questions.length}`;
    this.renderLibrary(); // Prepare library

    const saved = localStorage.getItem("careerCompassStatePro");
    if (saved) {
      const parsed = JSON.parse(saved);
      this.state = parsed;

      // Check validation
      if (
        this.state.answers.length >= questions.length &&
        this.state.answers[questions.length - 1]
      ) {
        // Already finished
        this.calculateResult();
        document.getElementById("landing-view").classList.add("hidden");
      } else if (this.state.answers.length > 0) {
        // In progress
        document.getElementById("start-text").innerText = "Lanjutkan Tes";
        // Ensure index matches answer length
        this.state.idx = this.state.answers.length;
        if (this.state.idx >= questions.length)
          this.state.idx = questions.length - 1;
      }
    }
  },

  // --- NAVIGATION LOGIC ---
  startQuiz() {
    this.hideAllViews();
    document.getElementById("quiz-view").classList.remove("hidden");
    this.renderQuestion();
  },

  showLibrary() {
    this.hideAllViews();
    document.getElementById("library-view").classList.remove("hidden");
    window.scrollTo(0, 0);
  },

  hideAllViews() {
    document.getElementById("landing-view").classList.add("hidden");
    document.getElementById("quiz-view").classList.add("hidden");
    document.getElementById("result-view").classList.add("hidden");
    document.getElementById("library-view").classList.add("hidden");
    document.getElementById("loading-view").classList.add("hidden");
  },

  // --- QUIZ LOGIC ---
  renderQuestion() {
    const q = questions[this.state.idx];

    // Update Text
    document.getElementById("question-counter-big").innerText =
      this.state.idx + 1;
    document.getElementById("question-text").innerText = q.q;
    document.getElementById("option-a-text").innerText = q.a;
    document.getElementById("option-b-text").innerText = q.b;

    // Update Progress Bar
    const pct = Math.round((this.state.idx / questions.length) * 100);
    document.getElementById("progress-bar").style.width = `${pct}%`;
    document.getElementById("progress-text").innerText = `${pct}%`;

    // Update Buttons Visibility & Style
    this.updateUI();

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  updateUI() {
    const currentAns = this.state.answers[this.state.idx];

    const btnA = document.getElementById("btn-option-a");
    const btnB = document.getElementById("btn-option-b");
    const iconA = document.getElementById("icon-a");
    const iconB = document.getElementById("icon-b");

    // Reset Styles
    btnA.className =
      "btn-option group relative overflow-hidden w-full text-left p-6 md:p-8 rounded-3xl border-2 border-slate-100 bg-white/80 hover:border-primary-300 hover:shadow-xl hover:shadow-primary-100/50 transition-all backdrop-blur-sm";
    btnB.className =
      "btn-option group relative overflow-hidden w-full text-left p-6 md:p-8 rounded-3xl border-2 border-slate-100 bg-white/80 hover:border-secondary-300 hover:shadow-xl hover:shadow-secondary-100/50 transition-all backdrop-blur-sm";

    iconA.className =
      "flex-shrink-0 w-14 h-14 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center font-bold text-xl transition-all group-hover:bg-primary-500 group-hover:text-white shadow-inner group-hover:shadow-primary-500/30";
    iconB.className =
      "flex-shrink-0 w-14 h-14 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center font-bold text-xl transition-all group-hover:bg-secondary-500 group-hover:text-white shadow-inner group-hover:shadow-secondary-500/30";

    // Apply Active Style if answered
    if (currentAns === "A") {
      btnA.classList.add("btn-active-primary");
      iconA.classList.remove(
        "bg-slate-50",
        "text-slate-400",
        "group-hover:bg-primary-500"
      );
      iconA.classList.add("bg-primary-500", "text-white");
    } else if (currentAns === "B") {
      btnB.classList.add("btn-active-secondary");
      iconB.classList.remove(
        "bg-slate-50",
        "text-slate-400",
        "group-hover:bg-secondary-500"
      );
      iconB.classList.add("bg-secondary-500", "text-white");
    }

    // Button Back Logic
    const btnBack = document.getElementById("btn-back");
    if (this.state.idx === 0) {
      btnBack.disabled = true;
      btnBack.classList.add("opacity-0");
    } else {
      btnBack.disabled = false;
      btnBack.classList.remove("opacity-0");
    }
  },

  answer(choice) {
    // Save answer
    this.state.answers[this.state.idx] = choice;

    // Sync UI immediately (visual feedback)
    this.updateUI();

    // Save to LocalStorage
    localStorage.setItem("careerCompassStatePro", JSON.stringify(this.state));

    // Delay next question
    setTimeout(() => {
      if (this.state.idx < questions.length - 1) {
        this.state.idx++;
        this.renderQuestion();
      } else {
        // FINISH
        document.getElementById("progress-bar").style.width = "100%";
        document.getElementById("progress-text").innerText = "100%";
        this.calculateResult();
      }
    }, 300);
  },

  prevQuestion() {
    if (this.state.idx > 0) {
      this.state.idx--;
      this.renderQuestion();
    }
  },

  // --- CALCULATION LOGIC ---
  calculateResult() {
    let scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

    this.state.answers.forEach((ans, i) => {
      if (questions[i]) {
        if (ans === "A") scores[questions[i].valA]++;
        else if (ans === "B") scores[questions[i].valB]++;
      }
    });

    // Tie-breaker logic (Standard MBTI bias usually favors I, N, F, P if equal, but here we just use >=)
    const type = [
      scores.E >= scores.I ? "E" : "I",
      scores.S >= scores.N ? "S" : "N",
      scores.T >= scores.F ? "T" : "F",
      scores.J >= scores.P ? "J" : "P",
    ].join("");

    // Calculate Percentages
    const calcPct = (a, b) => {
      const total = a + b;
      return total === 0 ? 50 : Math.round((a / total) * 100);
    };

    const stats = {
      EI: calcPct(scores.E, scores.I),
      SN: calcPct(scores.S, scores.N),
      TF: calcPct(scores.T, scores.F),
      JP: calcPct(scores.J, scores.P),
    };

    this.showLoading(type, stats);
  },

  showLoading(type, stats) {
    this.hideAllViews();
    document.getElementById("loading-view").classList.remove("hidden");

    // Artificial delay for UX
    setTimeout(() => {
      this.showResult(type, stats);
    }, 2000);
  },

  showResult(type, stats) {
    document.getElementById("loading-view").classList.add("hidden");
    document.getElementById("result-view").classList.remove("hidden");
    window.scrollTo(0, 0);

    const data = personalityDetails[type];
    if (!data) return alert("Error calculating type: " + type);

    // Populate Result Data
    document.getElementById("result-code").innerText = type;
    document.getElementById("result-emoji").innerText = data.emoji;
    document.getElementById("result-title").innerText = data.title;

    // Set Group Badge with color
    let badgeClass = "bg-slate-100 text-slate-600";
    if (data.color === "purple")
      badgeClass = "bg-purple-100 text-purple-700 border-purple-200";
    if (data.color === "green")
      badgeClass = "bg-emerald-100 text-emerald-700 border-emerald-200";
    if (data.color === "blue")
      badgeClass = "bg-blue-100 text-blue-700 border-blue-200";
    if (data.color === "yellow")
      badgeClass = "bg-amber-100 text-amber-700 border-amber-200";

    const badgeEl = document.getElementById("result-group-badge");
    badgeEl.parentElement.className = `inline-flex items-center gap-2 px-5 py-2 rounded-full backdrop-blur-sm text-xs font-bold tracking-widest mb-6 uppercase border ${badgeClass} shadow-sm`;
    badgeEl.innerText = `Kelompok ${data.group}`;

    document.getElementById(
      "work-style-hero"
    ).innerText = `"${data.workStyle}"`;
    document.getElementById("result-summary").innerText = data.summary; // Populate new Summary field
    document.getElementById("result-long-desc").innerText = data.longDesc;
    document.getElementById("rel-desc").innerText = data.relDesc;

    // Header Gradient Line
    const headerBg = document.getElementById("result-header-bg");
    if (data.color === "purple")
      headerBg.className =
        "absolute top-0 right-0 w-full h-4 opacity-90 bg-gradient-to-r from-purple-500 via-indigo-500 to-purple-500 blur-sm";
    if (data.color === "green")
      headerBg.className =
        "absolute top-0 right-0 w-full h-4 opacity-90 bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 blur-sm";
    if (data.color === "blue")
      headerBg.className =
        "absolute top-0 right-0 w-full h-4 opacity-90 bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-500 blur-sm";
    if (data.color === "yellow")
      headerBg.className =
        "absolute top-0 right-0 w-full h-4 opacity-90 bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-500 blur-sm";

    // Render Charts
    // 1. Dimensions
    document.getElementById("dimension-stats-container").innerHTML =
      this.renderDualBar(
        "Extrovert (E)",
        "Introvert (I)",
        stats.EI,
        "bg-blue-500",
        "bg-slate-300"
      ) +
      this.renderDualBar(
        "Sensing (S)",
        "Intuition (N)",
        stats.SN,
        "bg-yellow-500",
        "bg-slate-300"
      ) +
      this.renderDualBar(
        "Thinking (T)",
        "Feeling (F)",
        stats.TF,
        "bg-green-500",
        "bg-slate-300"
      ) +
      this.renderDualBar(
        "Judging (J)",
        "Perceiving (P)",
        stats.JP,
        "bg-purple-500",
        "bg-slate-300"
      );

    // 2. Trait Generation
    const traits = this.getAlgorithmicTraits(type);

    // Career
    document.getElementById("career-traits-container").innerHTML =
      this.renderSingleBar(
        "Perfeksionisme",
        traits.perfeksionisme,
        "bg-blue-500"
      ) +
      this.renderSingleBar("Ambisi", traits.ambisi, "bg-blue-500") +
      this.renderSingleBar("Kepemimpinan", traits.memimpin, "bg-blue-500");

    // Growth
    document.getElementById("growth-traits-container").innerHTML =
      this.renderSingleBar(
        "Ketahanan Mental",
        traits.ketahanan,
        "bg-green-400"
      ) + this.renderSingleBar("Percaya Diri", traits.pd, "bg-green-400");

    // Relations
    document.getElementById("rel-traits-container").innerHTML =
      `<div>${this.renderSingleBar(
        "Empati (EQ)",
        traits.eq,
        "bg-pink-500"
      )}</div>` +
      `<div>${this.renderSingleBar(
        "Kesetiaan",
        traits.kesetiaan,
        "bg-pink-500"
      )}</div>`;

    // Lists
    const renderList = (id, items, icon) => {
      document.getElementById(id).innerHTML = items
        .map(
          (i) =>
            `<li class="flex items-start gap-2.5"><span class="text-lg mt-0.5">${icon}</span> <span class="leading-relaxed">${i}</span></li>`
        )
        .join("");
    };

    document.getElementById("career-ideas").innerHTML = data.careers
      .map(
        (c) =>
          `<span class="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 text-sm font-bold border border-blue-100 shadow-sm hover:shadow-md hover:bg-blue-100 transition-all cursor-default">${c}</span>`
      )
      .join("");

    renderList("career-strengths", data.growthStrengths, "✅");
    renderList("energy-givers", data.energyGivers, "⚡");
    renderList("energy-drainers", data.energyDrainers, "💤");
    renderList("growth-weaknesses", data.growthWeaknesses, "🚧");

    // Trigger Animation
    setTimeout(() => {
      document.querySelectorAll(".trait-bar-fill").forEach((el) => {
        el.style.width = el.getAttribute("data-width");
      });
    }, 300);
  },

  // --- LIBRARY LOGIC ---
  renderLibrary() {
    const container = document.getElementById("library-container");
    let html = "";

    // Define Groups and their details
    const groups = [
      {
        id: "Analis",
        color: "purple",
        desc: "Pemikir strategis yang rasional dan intelektual.",
        gradient: "from-purple-500 to-indigo-600",
        text: "text-purple-300",
      },
      {
        id: "Diplomat",
        color: "green",
        desc: "Empatis, idealis, dan komunikator yang hangat.",
        gradient: "from-emerald-400 to-teal-600",
        text: "text-emerald-300",
      },
      {
        id: "Pengawal",
        color: "blue",
        desc: "Pekerja keras, teratur, dan penjaga kestabilan.",
        gradient: "from-cyan-500 to-blue-600",
        text: "text-cyan-300",
      },
      {
        id: "Penjelajah",
        color: "yellow",
        desc: "Spontan, kreatif, dan ahli dalam situasi praktis.",
        gradient: "from-amber-400 to-orange-500",
        text: "text-amber-300",
      },
    ];

    // Card Style Mapping
    const colors = {
      purple: "from-purple-500 to-indigo-600",
      green: "from-emerald-400 to-teal-600",
      blue: "from-cyan-400 to-blue-600",
      yellow: "from-amber-300 to-orange-500",
    };

    groups.forEach((group) => {
      // Filter types belonging to this group
      const groupTypes = Object.keys(personalityDetails).filter(
        (key) => personalityDetails[key].group === group.id
      );

      // Section Header
      html += `
            <div class="animate-fade-in-up">
                <div class="flex items-center gap-5 mb-8 pl-2">
                    <div class="h-12 w-2.5 rounded-full bg-gradient-to-b ${group.gradient} shadow-[0_0_15px_rgba(255,255,255,0.3)]"></div>
                    <div>
                        <h3 class="text-3xl font-bold text-white tracking-wide drop-shadow-sm">${group.id}</h3>
                        <p class="text-slate-400 text-sm font-medium mt-1">${group.desc}</p>
                    </div>
                </div>
                
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            `;

      // Render Cards for this group
      groupTypes.forEach((key) => {
        const item = personalityDetails[key];
        const gradient = colors[item.color];

        html += `
                <div onclick="app.openTypeDetail('${key}')" class="library-card cursor-pointer bg-white rounded-3xl overflow-hidden shadow-xl border border-white/20 relative group h-full flex flex-col">
                    <div class="h-2.5 bg-gradient-to-r ${gradient}"></div>
                    <div class="p-7 flex-grow flex flex-col">
                        <div class="flex justify-between items-start mb-6">
                            <h3 class="text-3xl font-black text-slate-800 tracking-tight">${key}</h3>
                            <span class="text-4xl filter drop-shadow-md group-hover:scale-110 transition-transform duration-300">${
                              item.emoji
                            }</span>
                        </div>
                        <h4 class="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">${
                          item.title
                        }</h4>
                        <div class="text-sm text-slate-500 line-clamp-3 mb-6 leading-relaxed flex-grow">
                            ${item.longDesc.substring(0, 100)}...
                        </div>
                        <div class="inline-flex items-center text-xs font-bold text-slate-400 group-hover:text-primary-600 transition-colors mt-auto">
                            Lihat Detail <i class="ph-bold ph-arrow-right ml-1 group-hover:translate-x-1 transition-transform"></i>
                        </div>
                    </div>
                </div>
                `;
      });

      html += `
                </div>
            </div>
            `;
    });

    container.innerHTML = html;
  },

  openTypeDetail(type) {
    const data = personalityDetails[type];
    if (!data) return;

    // Generate content reuse parts of render logic but simpler for modal
    const traits = this.getAlgorithmicTraits(type);

    // Color logic for modal
    let accentColor = "text-slate-900";
    let barColor = "bg-slate-600";
    let bgSoft = "bg-slate-50";

    if (data.color === "purple") {
      accentColor = "text-purple-600";
      barColor = "bg-purple-500";
      bgSoft = "bg-purple-50";
    }
    if (data.color === "green") {
      accentColor = "text-emerald-600";
      barColor = "bg-emerald-500";
      bgSoft = "bg-emerald-50";
    }
    if (data.color === "blue") {
      accentColor = "text-blue-600";
      barColor = "bg-blue-500";
      bgSoft = "bg-blue-50";
    }
    if (data.color === "yellow") {
      accentColor = "text-amber-600";
      barColor = "bg-amber-500";
      bgSoft = "bg-amber-50";
    }

    const contentHTML = `
            <div class="bg-white px-4 pb-6 pt-8 sm:p-10 sm:pb-8 rounded-t-[2.5rem] sm:rounded-[2.5rem]">
              <div class="sm:flex sm:items-start mb-8">
                <div class="mx-auto flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl ${bgSoft} sm:mx-0 sm:h-24 sm:w-24 text-5xl shadow-inner border border-slate-100">
                  ${data.emoji}
                </div>
                <div class="mt-4 text-center sm:ml-8 sm:mt-1 sm:text-left w-full">
                  <div class="flex flex-col sm:flex-row justify-between items-center">
                      <div>
                        <span class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 block">Kelompok ${
                          data.group
                        }</span>
                        <h3 class="text-4xl font-black leading-none text-slate-900 tracking-tight" id="modal-title">${type} - ${
      data.title
    }</h3>
                      </div>
                  </div>
                  <div class="mt-4">
                    <p class="text-sm font-bold ${accentColor} bg-white inline-block px-4 py-1.5 rounded-full border border-slate-100 shadow-sm">"${
      data.workStyle
    }"</p>
                  </div>
                </div>
              </div>

              <div class="prose prose-lg max-w-none text-slate-600 bg-slate-50/50 p-8 rounded-3xl border border-slate-100 mb-8 text-justify leading-relaxed">
                <div class="mb-6 pb-6 border-b border-slate-200">
                    <h4 class="font-bold text-slate-800 mb-3 text-lg flex items-center gap-2"><i class="ph-fill ph-sparkle text-amber-400"></i> Intisari</h4>
                    <p class="italic text-slate-600 font-medium">${
                      data.summary
                    }</p>
                </div>
                <p>${data.longDesc}</p>
                <p class="mt-4 font-medium italic text-slate-500 border-l-4 border-slate-300 pl-4 py-1">${
                  data.relDesc
                }</p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div class="border border-slate-200 rounded-3xl p-6 md:p-8 hover:border-slate-300 transition-colors bg-white hover:shadow-lg duration-300">
                      <h4 class="font-bold text-slate-800 mb-6 flex items-center gap-3"><i class="ph-fill ph-briefcase text-lg text-slate-400"></i> Karier & Profesi</h4>
                      <div class="flex flex-wrap gap-2 mb-6">
                          ${data.careers
                            .map(
                              (c) =>
                                `<span class="text-xs font-bold bg-slate-50 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">${c}</span>`
                            )
                            .join("")}
                      </div>
                      <div class="space-y-4">
                          ${this.renderSingleBar(
                            "Ambisi",
                            traits.ambisi,
                            barColor,
                            "h-2.5"
                          )}
                          ${this.renderSingleBar(
                            "Kepemimpinan",
                            traits.memimpin,
                            barColor,
                            "h-2.5"
                          )}
                      </div>
                  </div>
                  
                  <div class="border border-slate-200 rounded-3xl p-6 md:p-8 hover:border-slate-300 transition-colors bg-white hover:shadow-lg duration-300">
                      <h4 class="font-bold text-slate-800 mb-6 flex items-center gap-3"><i class="ph-fill ph-lightning text-lg text-slate-400"></i> Potensi Diri</h4>
                      <div class="grid grid-cols-2 gap-6">
                          <div>
                              <span class="text-xs font-bold text-emerald-600 uppercase block mb-3 tracking-wide">Kekuatan</span>
                              <ul class="text-xs text-slate-600 space-y-2 font-medium">
                                  ${data.growthStrengths
                                    .map((s) => `<li>• ${s}</li>`)
                                    .join("")}
                              </ul>
                          </div>
                          <div>
                              <span class="text-xs font-bold text-rose-500 uppercase block mb-3 tracking-wide">Ruang Evolusi</span>
                              <ul class="text-xs text-slate-600 space-y-2 font-medium">
                                  ${data.growthWeaknesses
                                    .map((s) => `<li>• ${s}</li>`)
                                    .join("")}
                              </ul>
                          </div>
                      </div>
                  </div>
              </div>
              
              <div class="mt-8 sm:mt-8 sm:grid sm:grid-flow-row-dense sm:grid-cols-1 sm:gap-3">
                <button type="button" onclick="app.closeLibraryModal()" class="inline-flex w-full justify-center rounded-2xl bg-slate-900 px-4 py-4 text-sm font-bold text-white shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:-translate-y-0.5 transition-all">Tutup Detail</button>
              </div>
            </div>
        `;

    document.getElementById("modal-content-inject").innerHTML = contentHTML;

    // Show modal with animation
    const modal = document.getElementById("library-modal");
    const backdrop = document.getElementById("modal-backdrop");
    const panel = document.getElementById("modal-panel");

    modal.classList.remove("hidden");
    // Trigger reflow
    void modal.offsetWidth;

    backdrop.classList.remove("opacity-0");
    panel.classList.remove(
      "opacity-0",
      "translate-y-8",
      "sm:translate-y-0",
      "sm:scale-95"
    );

    // Animate bars in modal
    setTimeout(() => {
      document
        .querySelectorAll("#library-modal .trait-bar-fill")
        .forEach((el) => {
          el.style.width = el.getAttribute("data-width");
        });
    }, 100);
  },

  closeLibraryModal() {
    const modal = document.getElementById("library-modal");
    const backdrop = document.getElementById("modal-backdrop");
    const panel = document.getElementById("modal-panel");

    backdrop.classList.add("opacity-0");
    panel.classList.add(
      "opacity-0",
      "translate-y-8",
      "sm:translate-y-0",
      "sm:scale-95"
    );

    setTimeout(() => {
      modal.classList.add("hidden");
    }, 300); // Match transition duration
  },

  // --- HELPER RENDERERS ---
  renderDualBar(leftL, rightL, pct, colL, colR) {
    return `
        <div class="mb-5">
            <div class="flex justify-between text-xs font-bold mb-2.5 uppercase text-slate-500 tracking-wider">
                <span>${leftL} ${pct}%</span>
                <span>${rightL} ${100 - pct}%</span>
            </div>
            <div class="flex h-5 w-full rounded-full overflow-hidden bg-slate-200/60 shadow-inner p-1 border border-white/50">
                <div class="h-full rounded-l-full ${colL} shadow-sm transition-all duration-1000" style="width: ${pct}%"></div>
                <div class="h-full rounded-r-full ${colR} opacity-60 transition-all duration-1000" style="width: ${
      100 - pct
    }%"></div>
            </div>
        </div>`;
  },

  renderSingleBar(label, val, color, heightClass = "h-3.5") {
    return `
        <div class="mb-5 group w-full">
            <div class="flex justify-between text-xs font-bold mb-2.5 uppercase tracking-wider text-slate-500 group-hover:text-slate-700 transition-colors">
                <span>${label}</span>
                <span>${val}%</span>
            </div>
            <div class="bg-slate-200/60 rounded-full ${heightClass} overflow-hidden shadow-inner p-0.5 border border-white/50">
                <div class="trait-bar-fill h-full rounded-full ${color} shadow-sm relative overflow-hidden" style="width: 0%" data-width="${val}%">
                    <div class="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2.5s_infinite]"></div>
                </div>
            </div>
        </div>`;
  },

  getAlgorithmicTraits(type) {
    // Algoritma simulasi untuk nilai trait berdasarkan MBTI
    let t = {
      perfeksionisme: 50,
      ambisi: 50,
      memimpin: 40,
      ketahanan: 50,
      pd: 50,
      eq: 50,
      kesetiaan: 60,
    };

    if (type.includes("J")) {
      t.perfeksionisme += 30;
      t.memimpin += 10;
      t.kesetiaan += 10;
    }
    if (type.includes("P")) {
      t.perfeksionisme -= 20;
      t.ketahanan += 10;
    }
    if (type.includes("E")) {
      t.memimpin += 30;
      t.pd += 20;
      t.ambisi += 10;
    }
    if (type.includes("I")) {
      t.memimpin -= 10;
      t.ketahanan += 15;
    }
    if (type.includes("T")) {
      t.eq -= 20;
      t.ambisi += 20;
      t.ketahanan += 10;
    }
    if (type.includes("F")) {
      t.eq += 30;
      t.ambisi -= 10;
      t.kesetiaan += 10;
    }
    if (type.includes("N")) {
      t.pd += 10;
    }

    for (let key in t) {
      if (t[key] > 98) t[key] = 98;
      if (t[key] < 10) t[key] = 10;
    }
    return t;
  },

  reset() {
    localStorage.removeItem("careerCompassStatePro");
    this.state = { idx: 0, answers: [] };

    this.hideAllViews();
    document.getElementById("landing-view").classList.remove("hidden");

    document.getElementById("progress-bar").style.width = "0%";
    document.getElementById("start-text").innerText = "Mulai Analisis";
    window.scrollTo(0, 0);
  },
};
