(function(){
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  const main = $("#main");
  const sidebar = $("#sidebar");
  const menuBtn = $("#menuBtn");
  const coinsValueEl = $("#coinsValue");
  const levelValueEl = $("#levelValue");
  const trackValueEl = $("#trackValue");
  const profileBtn = $("#profileBtn");
  const profileMenu = $("#profileMenu");
  const profileNameEl = $("#profileName");
  const avatarEl = $(".avatar");

  const modalOverlay = $("#modalOverlay");
  const modalTitle = $("#modalTitle");
  const modalBody = $("#modalBody");
  const modalFoot = $("#modalFoot");
  const modalClose = $("#modalClose");
  const toast = $("#toast");

  const DATA = window.FINLIST_DATA || {};

  // ----------------------------
  // State (localStorage)
  // ----------------------------
  const STORAGE_KEY = "finlist_demo_state_v2";
  const firstModuleId = DATA.learningModules?.[0]?.id || "";
  const firstSectionId = DATA.learningModules?.[0]?.sections?.[0]?.id || "";

  const defaultState = {
    user: { name: DATA.user?.name || "Learner", track: DATA.user?.track || "Full Stack" },
    coins: 0,
    level: 0,
    levelMode: "auto",
    manualLevel: null,

    progress: {
      currentModuleId: firstModuleId,
      currentSectionId: firstSectionId,
      completedSections: {},
      sectionTasks: {},
      completedModules: {},
      quizAttempts: {},
      quizLastScore: {},
      visitedSections: {},
    },

    market: { redeemed: {} },

    freelance: {
      takenJobs: {},
      completedJobs: {},
    },

    rewards: {},
    activity: [],
  };

  function escapeHTML(str){
    return String(str)
      .replaceAll("&","&amp;")
      .replaceAll("<","&lt;")
      .replaceAll(">","&gt;")
      .replaceAll('"',"&quot;")
      .replaceAll("'","&#039;");
  }

  function mergeDeep(target, source){
    for(const k in source){
      if(source[k] && typeof source[k] === "object" && !Array.isArray(source[k])){
        target[k] = mergeDeep(target[k] || {}, source[k]);
      }else{
        target[k] = source[k];
      }
    }
    return target;
  }

  function loadState(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return mergeDeep(structuredClone(defaultState), parsed);
    }catch(e){
      return structuredClone(defaultState);
    }
  }

  function saveState({ recompute = false } = {}){
    if(recompute) recomputeLevel();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    renderTopStats();
  }

  let state = loadState();

  function normalizeState(){
    const modules = DATA.learningModules || [];
    if(!modules.length) return;
    if(!getModuleById(state.progress.currentModuleId)){
      state.progress.currentModuleId = modules[0].id;
    }
    const currentModule = getModuleById(state.progress.currentModuleId);
    if(currentModule && !isModuleUnlocked(currentModule.id)){
      state.progress.currentModuleId = modules[0].id;
    }
    const safeModule = getModuleById(state.progress.currentModuleId) || modules[0];
    if(safeModule && !safeModule.sections.find(s => s.id === state.progress.currentSectionId)){
      state.progress.currentSectionId = safeModule.sections[0]?.id || "";
    }
  }

  function clamp(val, min, max){
    return Math.max(min, Math.min(max, val));
  }

  function recomputeLevel(){
    if(state.levelMode === "manual" && state.manualLevel !== null){
      state.level = clamp(Number(state.manualLevel) || 0, 0, 100);
      return state.level;
    }
    const modules = DATA.learningModules || [];
    const totalSections = modules.reduce((sum, m) => sum + (m.sections?.length || 0), 0);
    const completedSections = Object.keys(state.progress.completedSections || {}).length;
    const completedModules = Object.keys(state.progress.completedModules || {}).length;
    const sectionScore = totalSections ? (completedSections / totalSections) * 70 : 0;
    const moduleScore = modules.length ? (completedModules / modules.length) * 30 : 0;
    state.level = clamp(Math.round(sectionScore + moduleScore), 0, 100);
    return state.level;
  }

  function setManualLevel(value){
    state.levelMode = "manual";
    state.manualLevel = clamp(Number(value) || 0, 0, 100);
    saveState({ recompute: true });
  }

  function clearManualLevel(){
    state.levelMode = "auto";
    state.manualLevel = null;
    saveState({ recompute: true });
  }

  function logActivity(text){
    if(!text) return;
    state.activity.unshift({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      text,
      ts: Date.now(),
    });
    state.activity = state.activity.slice(0, 50);
  }

  function awardCoinsOnce(eventId, amount, reason, activityText){
    if(state.rewards[eventId]) return false;
    state.rewards[eventId] = true;
    state.coins += amount;
    if(activityText) logActivity(activityText);
    showToast(`+${amount} coins — ${reason}`);
    return true;
  }

  // ----------------------------
  // UI helpers
  // ----------------------------
  function renderTopStats(){
    coinsValueEl.textContent = String(state.coins);
    levelValueEl.textContent = String(state.level);
    trackValueEl.textContent = state.user.track;
    profileNameEl.textContent = state.user.name;
    if(avatarEl) avatarEl.textContent = (state.user.name || "L").trim().charAt(0).toUpperCase();
  }

  function showToast(msg){
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(()=> toast.classList.add("hidden"), 2400);
  }

  function openModal({ title, bodyHTML, footHTML }){
    modalTitle.textContent = title || "Details";
    modalBody.innerHTML = bodyHTML || "";
    modalFoot.innerHTML = footHTML || "";
    modalOverlay.classList.remove("hidden");
  }

  function closeModal(){
    modalOverlay.classList.add("hidden");
    modalBody.innerHTML = "";
    modalFoot.innerHTML = "";
  }

  // ----------------------------
  // Navbar interactions
  // ----------------------------
  menuBtn.addEventListener("click", ()=>{
    if(window.matchMedia("(max-width: 640px)").matches){
      sidebar.classList.toggle("open");
    }else{
      sidebar.classList.toggle("collapsed");
    }
  });

  document.addEventListener("click", (e)=>{
    const isProfile = e.target.closest(".profile");
    if(!isProfile){
      $(".profile")?.classList.remove("open");
      profileBtn.setAttribute("aria-expanded","false");
    }
  });

  profileBtn.addEventListener("click", ()=>{
    const wrap = $(".profile");
    wrap.classList.toggle("open");
    profileBtn.setAttribute("aria-expanded", wrap.classList.contains("open") ? "true" : "false");
  });

  profileMenu.addEventListener("click", (e)=>{
    const btn = e.target.closest("button[data-action]");
    if(!btn) return;
    const act = btn.dataset.action;
    if(act === "myAccount"){
      location.hash = "#/profile";
    }else if(act === "myLevel"){
      showToast(`Your level: ${state.level}%`);
    }else if(act === "myCoins"){
      showToast(`Your coins: ${state.coins}`);
    }
    $(".profile")?.classList.remove("open");
  });

  modalClose.addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (e)=>{
    if(e.target === modalOverlay) closeModal();
  });

  // ----------------------------
  // Routing
  // ----------------------------
  function getRoute(){
    const hash = location.hash || "#/dashboard";
    const parts = hash.replace("#/", "").split("/");
    return parts[0] || "learning";
  }

  function setActiveSideLink(route){
    $$(".side-link").forEach(a=>{
      a.classList.toggle("active", a.dataset.route === route);
    });
  }

  window.addEventListener("hashchange", renderRoute);

  function renderRoute(){
    const route = getRoute();
    setActiveSideLink(route);

    if(window.matchMedia("(max-width: 640px)").matches){
      sidebar.classList.remove("open");
    }

    recomputeLevel();

    switch(route){
      case "dashboard": renderDashboard(); break;
      case "learning": renderLearning(); break;
      case "courses": renderCourses(); break;
      case "quizzes": renderQuizzes(); break;
      case "progress": renderProgress(); break;
      case "settings": renderSettings(); break;
      case "market": renderMarket(); break;
      case "freelance": renderFreelance(); break;
      case "profile": renderProfile(); break;
      default: renderLearning();
    }
  }

  // ----------------------------
  // Data helpers
  // ----------------------------
  function getModuleById(id){
    return (DATA.learningModules || []).find(m => m.id === id);
  }

  function getModuleIndex(id){
    return (DATA.learningModules || []).findIndex(m => m.id === id);
  }

  function isModuleUnlocked(id){
    const idx = getModuleIndex(id);
    if(idx <= 0) return true;
    const prev = DATA.learningModules[idx - 1];
    return !!state.progress.completedModules[prev.id];
  }

  function getCurrentModule(){
    let mod = getModuleById(state.progress.currentModuleId);
    if(!mod) mod = DATA.learningModules?.[0];
    if(mod && !isModuleUnlocked(mod.id)) mod = DATA.learningModules?.[0];
    return mod;
  }

  function getCurrentSection(){
    const mod = getCurrentModule();
    if(!mod) return null;
    let sec = mod.sections.find(s => s.id === state.progress.currentSectionId);
    if(!sec) sec = mod.sections[0];
    return sec;
  }

  function ensureSectionTasks(section){
    const existing = state.progress.sectionTasks[section.id];
    const tasks = section.tasks || [];
    if(!Array.isArray(existing) || existing.length !== tasks.length){
      state.progress.sectionTasks[section.id] = tasks.map((_, i) => Boolean(existing?.[i]));
      return state.progress.sectionTasks[section.id];
    }
    return existing;
  }

  function getModuleProgress(module){
    const total = module.sections.length;
    const completed = module.sections.filter(s => state.progress.completedSections[s.id]).length;
    const percent = total ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  }

  function setCurrentModule(id){
    const module = getModuleById(id);
    if(!module) return;
    if(!isModuleUnlocked(id)){
      showToast("This module is locked. Complete the previous module first.");
      return;
    }
    state.progress.currentModuleId = id;
    state.progress.currentSectionId = module.sections[0]?.id || "";
    saveState();
    renderLearning();
  }

  function setCurrentSection(sectionId){
    state.progress.currentSectionId = sectionId;
    saveState();
    renderLearning();
  }

  function markSectionComplete(section){
    if(!state.progress.completedSections[section.id]){
      state.progress.completedSections[section.id] = true;
      logActivity(`Completed section: ${section.title}`);
    }
  }

  function markModuleCompleted(module){
    if(!state.progress.completedModules[module.id]){
      state.progress.completedModules[module.id] = true;
      logActivity(`Completed module: ${module.title}`);
      awardCoinsOnce(`moduleComplete:${module.id}`, 5, "Module completed", "");
    }
  }

  function formatTime(ts){
    return new Date(ts).toLocaleString([], { month:"short", day:"numeric", hour:"2-digit", minute:"2-digit" });
  }

  // ----------------------------
  // Pages
  // ----------------------------
  function pageHeadHTML(title, subtitle, withSearch=false, searchPlaceholder="Type to search..."){
    const search = withSearch ? `
      <div class="search">
        <span class="muted">Search</span>
        <input id="searchInput" placeholder="${escapeHTML(searchPlaceholder)}" />
        <span class="kbd">Enter</span>
      </div>
    ` : "";

    return `
      <div class="page-head">
        <div>
          <div class="welcome">${title}</div>
          <div class="subtle">${subtitle}</div>
        </div>
        ${search}
      </div>
    `;
  }

  function renderDashboard(){
    const modules = DATA.learningModules || [];
    const totalSections = modules.reduce((sum, m) => sum + (m.sections?.length || 0), 0);
    const completedSections = Object.keys(state.progress.completedSections || {}).length;
    const completedModules = Object.keys(state.progress.completedModules || {}).length;
    const activity = state.activity.slice(0, 5);
    const overallPercent = totalSections ? Math.round((completedSections / totalSections) * 100) : 0;
    const freelanceUnlocked = state.level >= 60;
    const currentModule = getCurrentModule();
    const currentSection = getCurrentSection();
    const remainingToFreelance = Math.max(0, 60 - state.level);

    main.innerHTML = `
      ${pageHeadHTML(`Welcome back, ${escapeHTML(state.user.name)} 👋`, "Continue learning, earn rewards, and build your freelance portfolio.", false)}

      <div class="grid">
        <div class="card">
          <div class="card-title">Current Level</div>
          <div class="dash-value">${state.level}%</div>
          <div class="card-meta">
            <span class="badge teal">${overallPercent}% learning progress</span>
            <span class="muted">Keep building your skills</span>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Coins Earned</div>
          <div class="dash-value">${state.coins}</div>
          <div class="card-meta">
            <span class="badge lime">Reward balance</span>
            <span class="muted">Use coins in the market</span>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Learning Completed</div>
          <div class="dash-value">${completedSections}/${totalSections}</div>
          <div class="card-meta">
            <span class="badge green">${completedModules} modules completed</span>
            <span class="muted">Sections finished</span>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Freelance Access</div>
          <div class="dash-value">${freelanceUnlocked ? "Open" : "Locked"}</div>
          <div class="card-meta">
            <span class="badge ${freelanceUnlocked ? "green" : "teal"}">${freelanceUnlocked ? "Ready for jobs" : `${remainingToFreelance}% to unlock`}</span>
            <span class="muted">Unlocks at level 60%</span>
          </div>
        </div>
      </div>

      <div class="grid">
        <div class="card">
          <div class="card-title">Your Learning Journey</div>
          <div class="muted">Progress across all available modules.</div>
          <div class="hr"></div>
          <div class="stat-list">
            ${modules.map(module => {
              const progress = getModuleProgress(module);
              const done = !!state.progress.completedModules[module.id];
              return `
                <div style="padding:5px 0 11px">
                  <div class="stat-row" style="padding:0 0 8px;border:0">
                    <span>${escapeHTML(module.title)}</span>
                    <span class="badge ${done ? "green" : "teal"}">${done ? "Completed" : `${progress.percent}%`}</span>
                  </div>
                  <div class="progress-bar"><div style="width:${progress.percent}%"></div></div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-title">Continue Where You Stopped</div>
          <div class="muted">Your next recommended learning action.</div>
          <div class="hr"></div>
          <div class="section-title" style="font-size:20px">${escapeHTML(currentModule?.title || "Start learning")}</div>
          <div class="muted" style="margin-top:6px">${escapeHTML(currentSection?.title || "Choose your first section")}</div>
          <div class="hr"></div>
          <div class="stat-list">
            <div class="stat-row"><span>Track</span><span class="badge teal">${escapeHTML(state.user.track)}</span></div>
            <div class="stat-row"><span>Quiz reward</span><span class="badge lime">+5 coins</span></div>
            <div class="stat-row"><span>Module reward</span><span class="badge green">+5 coins</span></div>
          </div>
          <div class="row" style="margin-top:16px">
            <span class="muted">Learn consistently to unlock jobs.</span>
            <button class="btn" id="continueLearningBtn">Continue Learning</button>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Recent Activity</div>
          <div class="muted">Your latest progress and rewards.</div>
          <div class="hr"></div>
          <div class="activity-list">
            ${activity.length ? activity.map(item => `
              <div class="activity-item">
                <span>${escapeHTML(item.text)}</span>
                <span class="muted">${formatTime(item.ts)}</span>
              </div>
            `).join("") : `
              <div class="muted">No activity yet. Start your first learning section.</div>
            `}
          </div>
        </div>
      </div>
    `;

    $("#continueLearningBtn")?.addEventListener("click", () => {
      location.hash = "#/learning";
    });
  }

  function renderLearning(){
    const modules = DATA.learningModules || [];
    if(!modules.length){
      main.innerHTML = pageHeadHTML("Learning", "No modules available.", false);
      return;
    }

    const module = getCurrentModule();
    const section = getCurrentSection();
    if(!module || !section) return;

    const tasksState = ensureSectionTasks(section);
    const moduleProgress = getModuleProgress(module);
    const quizUnlocked = moduleProgress.completed === moduleProgress.total;
    const moduleCompleted = !!state.progress.completedModules[module.id];
    const visited = !!state.progress.visitedSections[section.id];
    const sectionCompleted = !!state.progress.completedSections[section.id];
    const attempts = state.progress.quizAttempts[module.id] || 0;
    const lastScore = state.progress.quizLastScore[module.id];

    main.innerHTML = `
      ${pageHeadHTML("Learning", "Work through sections and unlock the module quiz.", false)}

      <div class="learning-grid">
        <div class="card learning-nav">
          <div class="card-title">Modules</div>
          <div class="module-list">
            ${modules.map((m)=>{
              const unlocked = isModuleUnlocked(m.id);
              const done = !!state.progress.completedModules[m.id];
              const active = m.id === module.id;
              return `
                <button class="module-btn ${active ? "active" : ""} ${!unlocked ? "locked" : ""}" data-module="${m.id}" ${!unlocked ? "disabled" : ""}>
                  <span>${m.title}</span>
                  <span class="badge ${done ? "green" : unlocked ? "teal" : ""}">${done ? "Completed" : unlocked ? "Unlocked" : "Locked"}</span>
                </button>
              `;
            }).join("")}
          </div>
          <div class="hr"></div>
          <div class="card-title">Sections</div>
          <div class="section-list">
            ${module.sections.map((s)=>{
              const done = !!state.progress.completedSections[s.id];
              const active = s.id === section.id;
              return `
                <button class="section-btn ${active ? "active" : ""}" data-section="${s.id}">
                  <span>${s.title}</span>
                  <span class="badge ${done ? "green" : ""}">${done ? "Done" : "Pending"}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>

        <div class="learning-main">
          <div class="card">
            <div class="section-head">
              <div>
                <div class="card-title">${module.title}</div>
                <div class="muted">${module.subtitle}</div>
              </div>
              <div class="section-progress">
                <div class="progress-bar"><div style="width:${moduleProgress.percent}%"></div></div>
                <div class="muted">${moduleProgress.completed}/${moduleProgress.total} sections complete</div>
              </div>
            </div>
            <div class="hr"></div>
            <div class="section-title">${section.title}</div>
            <div class="doc-text">
              ${section.doc.map(p => `<p>${escapeHTML(p)}</p>`).join("")}
            </div>
            <div class="video">
              <iframe
                src="${section.videoUrl}"
                title="${escapeHTML(section.title)}"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              ></iframe>
            </div>
            <div class="task-list">
              ${section.tasks.map((t, i) => `
                <label class="task-item">
                  <input type="checkbox" class="task-checkbox" data-section="${section.id}" data-task="${i}" ${tasksState[i] ? "checked" : ""} />
                  <span>${escapeHTML(t)}</span>
                </label>
              `).join("")}
            </div>
            <div class="row" style="margin-top:6px">
              <button class="btn secondary" id="markVisitedBtn" ${visited ? "disabled" : ""}>
                ${visited ? "Visited ✓" : "Mark as Watched (+5 coins)"}
              </button>
              <button class="btn" id="markCompleteBtn" ${sectionCompleted ? "disabled" : ""}>
                ${sectionCompleted ? "Section Completed" : "Mark Section Complete"}
              </button>
            </div>
          </div>

          <div class="card">
            <div class="card-title">${module.quiz.title}</div>
            <div class="card-meta">
              <span class="badge teal">Pass score: ${module.quiz.passScore}%</span>
              <span class="muted">Attempts: ${attempts}</span>
              <span class="muted">${lastScore !== undefined ? `Last score: ${lastScore}%` : "No attempts yet"}</span>
            </div>
            <div class="hr"></div>
            ${quizUnlocked ? `
              <div id="quizRoot-${module.id}">
                ${quizHTML(module)}
              </div>
              <div class="row" style="margin-top:12px">
                <span class="muted">${moduleCompleted ? "Module already completed. Retake to practice." : "Complete the quiz to unlock the next module."}</span>
                <button class="btn" id="submitQuizBtn">Submit Quiz</button>
              </div>
            ` : `
              <div class="muted">
                Complete all sections in this module to unlock the quiz.
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    $$(".module-btn").forEach(btn => {
      btn.addEventListener("click", ()=> setCurrentModule(btn.dataset.module));
    });

    $$(".section-btn").forEach(btn => {
      btn.addEventListener("click", ()=> setCurrentSection(btn.dataset.section));
    });

    $$(".task-checkbox").forEach(input => {
      input.addEventListener("change", ()=>{
        const sectionId = input.dataset.section;
        const taskIndex = Number(input.dataset.task);
        const sectionData = module.sections.find(s => s.id === sectionId);
        if(!sectionData) return;
        const tasks = ensureSectionTasks(sectionData);
        tasks[taskIndex] = input.checked;
        state.progress.sectionTasks[sectionId] = tasks;
        if(tasks.every(Boolean)){
          markSectionComplete(sectionData);
        }
        saveState({ recompute: true });
        renderLearning();
      });
    });

    $("#markVisitedBtn")?.addEventListener("click", ()=>{
      if(state.progress.visitedSections[section.id]) return;
      state.progress.visitedSections[section.id] = true;
      awardCoinsOnce(`sectionVisit:${section.id}`, 5, "Section watched", `Watched section: ${section.title}`);
      saveState({ recompute: true });
      renderLearning();
    });

    $("#markCompleteBtn")?.addEventListener("click", ()=>{
      if(state.progress.completedSections[section.id]) return;
      const tasks = ensureSectionTasks(section);
      for(let i=0; i<tasks.length; i+=1){ tasks[i] = true; }
      state.progress.sectionTasks[section.id] = tasks;
      markSectionComplete(section);
      saveState({ recompute: true });
      renderLearning();
    });

    $("#submitQuizBtn")?.addEventListener("click", ()=>{
      const score = gradeQuiz(module, document);
      state.progress.quizAttempts[module.id] = (state.progress.quizAttempts[module.id] || 0) + 1;
      state.progress.quizLastScore[module.id] = score;

      if(score >= module.quiz.passScore){
        awardCoinsOnce(`quizPass:${module.id}`, 5, "Quiz passed", `Passed quiz: ${module.title}`);
        markModuleCompleted(module);
        showToast(`Quiz passed ✅ (${score}%) — next module unlocked`);
      }else{
        showToast(`Quiz failed ❌ (${score}%) — review the sections and retry.`);
      }

      saveState({ recompute: true });
      renderLearning();
    });
  }

  function quizHTML(module){
    return `
      <div class="quiz">
        ${module.quiz.questions.map((q,i)=>{
          const name = `q-${module.id}-${i}`;
          return `
            <div class="q">
              <div class="q-title">${i+1}) ${escapeHTML(q.text)}</div>
              <div class="options">
                ${q.options.map((o,oi)=>`
                  <label class="opt">
                    <input type="radio" name="${name}" value="${oi}" />
                    <span>${escapeHTML(o.t)}</span>
                  </label>
                `).join("")}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function gradeQuiz(module, root){
    let correct = 0;
    module.quiz.questions.forEach((q,i)=>{
      const name = `q-${module.id}-${i}`;
      const picked = root.querySelector(`input[name="${name}"]:checked`);
      if(!picked) return;
      const idx = Number(picked.value);
      if(q.options[idx] && q.options[idx].correct) correct++;
    });
    return Math.round((correct / module.quiz.questions.length) * 100);
  }

  function renderCourses(){
    main.innerHTML = `
      ${pageHeadHTML("Courses", "Browse available tracks and learning paths.", true, "Search tracks...")}
      <div class="grid" id="tracksGrid"></div>
    `;

    const searchInput = $("#searchInput");
    const renderTracksGrid = (query="") => {
      const grid = $("#tracksGrid");
      const q = (query || "").trim().toLowerCase();
      const list = (DATA.tracks || []).filter(t => t.title.toLowerCase().includes(q));

      grid.innerHTML = list.map(trackCardHTML).join("");

      $$("#tracksGrid .btn[data-track]").forEach(btn=>{
        btn.addEventListener("click", ()=>{
          const id = btn.dataset.track;
          const tr = DATA.tracks.find(x => x.id === id);
          if(!tr) return;
          openModal({
            title: tr.title,
            bodyHTML: `
              <div class="card" style="padding:0;border:0;background:transparent;box-shadow:none">
                <div class="card-img"><span>${tr.tag}</span></div>
                <div style="padding:14px">
                  <div class="card-meta">
                    <span>⭐ ${tr.rating}</span>
                    <span>👥 ${tr.enrolled} enrolled</span>
                  </div>
                  <div class="hr"></div>
                  <div class="muted">Explore this track inside Learning to see modules and sections.</div>
                </div>
              </div>
            `,
            footHTML: `<button class="btn secondary" id="closeBtn">Close</button>`
          });
          $("#closeBtn").addEventListener("click", closeModal);
        });
      });
    };

    renderTracksGrid();

    searchInput.addEventListener("keydown", (e)=>{
      if(e.key === "Enter") renderTracksGrid(searchInput.value);
    });
    searchInput.addEventListener("input", ()=>{
      renderTracksGrid(searchInput.value);
    });
  }

  function trackCardHTML(t){
    const badgeClass =
      t.tag === "Popular" ? "lime" :
      t.tag === "Core" ? "teal" :
      t.tag === "Backend" ? "green" : "teal";

    return `
      <div class="card">
        <div class="card-top">
          <span class="badge ${badgeClass}">${t.tag}</span>
          <span class="badge">⭐ ${t.rating}</span>
          <span class="badge">👥 ${t.enrolled}</span>
        </div>

        <div class="card-title">${t.title}</div>
        <div class="card-meta">
          <span>Learning track</span>
          <span>•</span>
          <span>Review ${t.rating}</span>
          <span>•</span>
          <span>${t.enrolled} enrolled</span>
        </div>

        <div class="card-img"><span>${t.title.split(" ")[0]}</span></div>

        <div class="row">
          <button class="btn small secondary" data-track="${t.id}">Details</button>
          <button class="btn small" data-cta="start">Start</button>
        </div>
      </div>
    `;
  }

  function renderQuizzes(){
    const modules = DATA.learningModules || [];
    main.innerHTML = `
      ${pageHeadHTML("Quizzes", "Module quizzes unlock after completing sections.", false)}
      <div class="grid" id="quizGrid"></div>
    `;

    const grid = $("#quizGrid");
    grid.innerHTML = modules.map(m => {
      const progress = getModuleProgress(m);
      const unlocked = progress.completed === progress.total;
      const completed = !!state.progress.completedModules[m.id];
      const attempts = state.progress.quizAttempts[m.id] || 0;
      const lastScore = state.progress.quizLastScore[m.id];
      return `
        <div class="card">
          <div class="row">
            <div>
              <div class="card-title">${m.quiz.title}</div>
              <div class="muted">Pass score: ${m.quiz.passScore}% • Attempts: ${attempts}${lastScore !== undefined ? ` • Last: ${lastScore}%` : ""}</div>
            </div>
            <button class="btn ${!unlocked ? "secondary" : ""}" data-quiz="${m.id}" ${!unlocked ? "disabled" : ""}>
              ${unlocked ? (completed ? "Retake" : "Start Quiz") : "Locked"}
            </button>
          </div>
          <div class="hr"></div>
          <div class="muted">Complete all sections in ${m.title} to unlock this quiz.</div>
        </div>
      `;
    }).join("");

    $$("#quizGrid button[data-quiz]").forEach(btn => {
      btn.addEventListener("click", ()=>{
        const module = getModuleById(btn.dataset.quiz);
        if(!module) return;
        openQuizModal(module);
      });
    });
  }

  function openQuizModal(module){
    openModal({
      title: module.quiz.title,
      bodyHTML: `<div id="quizRoot-${module.id}">${quizHTML(module)}</div>`,
      footHTML: `
        <button class="btn secondary" id="cancelQuiz">Cancel</button>
        <button class="btn" id="submitQuizModal">Submit</button>
      `,
    });

    $("#cancelQuiz").addEventListener("click", closeModal);
    $("#submitQuizModal").addEventListener("click", ()=>{
      const score = gradeQuiz(module, modalBody);
      state.progress.quizAttempts[module.id] = (state.progress.quizAttempts[module.id] || 0) + 1;
      state.progress.quizLastScore[module.id] = score;

      if(score >= module.quiz.passScore){
        awardCoinsOnce(`quizPass:${module.id}`, 5, "Quiz passed", `Passed quiz: ${module.title}`);
        markModuleCompleted(module);
        showToast(`Quiz passed ✅ (${score}%)`);
      }else{
        showToast(`Quiz failed ❌ (${score}%) — review sections and retry.`);
      }

      saveState({ recompute: true });
      closeModal();
      renderQuizzes();
    });
  }

  function renderProgress(){
    const modules = DATA.learningModules || [];
    const totalSections = modules.reduce((sum, m) => sum + (m.sections?.length || 0), 0);
    const completedSections = Object.keys(state.progress.completedSections || {}).length;
    const completedModules = Object.keys(state.progress.completedModules || {}).length;
    const overallPercent = totalSections ? Math.round((completedSections / totalSections) * 100) : 0;

    main.innerHTML = `
      ${pageHeadHTML("Progress", "Track your learning milestones and rewards.", false)}

      <div class="grid">
        <div class="card">
          <div class="card-title">Overall Progress</div>
          <div class="card-meta">
            <span class="badge teal">${completedSections}/${totalSections} sections</span>
            <span class="badge lime">${completedModules}/${modules.length} modules</span>
          </div>
          <div class="hr"></div>
          <div class="progress-bar"><div style="width:${overallPercent}%"></div></div>
          <div class="muted" style="margin-top:10px">Level is computed from sections + modules.</div>
        </div>

        <div class="card">
          <div class="card-title">Your Level</div>
          <div class="dash-value">${state.level}%</div>
          <div class="card-meta">
            <span class="badge lime">${state.coins} coins</span>
            <span class="muted">${state.levelMode === "manual" ? "Manual override active" : "Auto progress"}</span>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Module Status</div>
          <div class="hr"></div>
          <div class="stat-list">
            ${modules.map(m => {
              const done = !!state.progress.completedModules[m.id];
              return `<div class="stat-row"><span>${m.title}</span><span class="badge ${done ? "green" : ""}">${done ? "Completed" : "In progress"}</span></div>`;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderSettings(){
    main.innerHTML = `
      ${pageHeadHTML("Settings", "Prototype-only settings for demo control.", false)}
      <div class="card">
        <div class="card-title">Profile Settings</div>
        <div class="muted">Update your name for personalization.</div>
        <div class="hr"></div>
        <div class="row">
          <input id="nameInput" class="input-like" value="${escapeHTML(state.user.name)}" placeholder="Type your name..." />
          <button class="btn" id="saveName">Save</button>
        </div>

        <div class="hr"></div>

        <div class="row">
          <button class="btn secondary" id="resetLevel" ${state.levelMode === "manual" ? "" : "disabled"}>Use Progress Level</button>
          <span class="muted">Switch back to automatic level calculation.</span>
        </div>

        <div class="hr"></div>

        <div class="row">
          <button class="btn danger" id="wipeAll">Reset All Demo Data</button>
          <span class="muted">Clears localStorage state</span>
        </div>
      </div>
    `;

    $("#saveName").addEventListener("click", ()=>{
      const v = ($("#nameInput").value || "").trim();
      if(!v) return showToast("Please enter a name");
      state.user.name = v;
      logActivity(`Updated profile name to ${v}`);
      saveState();
      showToast("Name updated");
      renderRoute();
    });

    $("#resetLevel").addEventListener("click", ()=>{
      clearManualLevel();
      showToast("Level reset to progress mode");
      renderSettings();
    });

    $("#wipeAll").addEventListener("click", ()=>{
      localStorage.removeItem(STORAGE_KEY);
      state = loadState();
      saveState({ recompute: true });
      showToast("Demo reset done");
      renderRoute();
    });
  }

  function renderMarket(){
    const offers = DATA.marketOffers || [];
    const categories = ["All", ...Array.from(new Set(offers.map(o => o.category)))];

    main.innerHTML = `
      ${pageHeadHTML("Learn2Earn Market", "Turn your learning coins into useful partner rewards.", false)}

      <div class="card">
        <div class="row wrap">
          <div>
            <div class="card-title">Your Coins</div>
            <div class="muted">Redeem offers that match your balance.</div>
          </div>
          <div class="badge lime">${state.coins} coins</div>
        </div>
        <div class="hr"></div>
        <div class="market-controls">
          <select id="marketCategory" class="select">
            ${categories.map(c => `<option value="${c}">${c}</option>`).join("")}
          </select>
          <input id="marketSearch" class="input-like" placeholder="Search partners or offers..." />
        </div>
      </div>

      <div class="grid" id="offersGrid"></div>
    `;

    const categorySelect = $("#marketCategory");
    const searchInput = $("#marketSearch");

    function renderOffers(){
      const cat = categorySelect.value;
      const q = (searchInput.value || "").trim().toLowerCase();

      const filtered = offers.filter(o => {
        const matchCategory = cat === "All" || o.category === cat;
        const matchQuery = o.name.toLowerCase().includes(q) || o.description.toLowerCase().includes(q);
        return matchCategory && matchQuery;
      });

      const grid = $("#offersGrid");
      grid.innerHTML = filtered.map(o => {
        const redeemed = !!state.market.redeemed[o.id];
        const affordable = state.coins >= o.coinCost;
        return `
          <div class="card">
            <div class="card-title">${o.name}</div>
            <div class="card-meta">
              <span class="badge">${o.category}</span>
              <span class="badge teal">${o.discount}% OFF</span>
              <span class="badge lime">${o.coinCost} coins</span>
            </div>
            <div class="muted">${o.description}</div>
            <div class="hr"></div>
            <div class="row">
              <span class="badge ${redeemed ? "green" : affordable ? "teal" : ""}">
                ${redeemed ? "Redeemed" : affordable ? "Affordable" : "Need more coins"}
              </span>
              <button class="btn small ${redeemed ? "secondary" : ""}" data-offer="${o.id}" ${redeemed ? "disabled" : ""}>
                ${redeemed ? "Used" : "Redeem"}
              </button>
            </div>
          </div>
        `;
      }).join("");

      $$("#offersGrid button[data-offer]").forEach(btn => {
        btn.addEventListener("click", ()=>{
          const id = btn.dataset.offer;
          const offer = offers.find(x => x.id === id);
          if(!offer) return;

          if(state.coins < offer.coinCost){
            showToast(`Not enough coins. Need ${offer.coinCost} coins.`);
            return;
          }

          if(state.market.redeemed[id]) return;

          state.coins -= offer.coinCost;
          state.market.redeemed[id] = true;
          logActivity(`Redeemed offer: ${offer.name}`);
          saveState({ recompute: true });
          showToast(`Redeemed: ${offer.name} (${offer.discount}% off)`);
          renderMarket();
        });
      });
    }

    categorySelect.addEventListener("change", renderOffers);
    searchInput.addEventListener("input", renderOffers);
    renderOffers();
  }

  function renderFreelance(){
    const level = state.level;
    const visible = level >= 60;

    main.innerHTML = `
      ${pageHeadHTML("Learn2Earn Freelance", "Build experience with real-world demo jobs after reaching level 60%.", false)}

      <div class="grid">
        <div class="card">
          <div class="card-title">Your Track</div>
          <div class="card-meta">
            <span class="badge teal">${state.user.track}</span>
            <span class="badge lime">Level ${level}%</span>
          </div>
          <div class="hr"></div>
          <div class="progress-bar"><div style="width:${level}%"></div></div>
          <div class="muted" style="margin-top:10px">Unlock jobs at 60%+.</div>
          <div class="row" style="margin-top:12px">
            <button class="btn" id="goLearning">Go Learning</button>
            <button class="btn secondary" id="simulateLevel">Set Level 70% (demo)</button>
          </div>
          <div class="row" style="margin-top:10px">
            <button class="btn secondary" id="resetLevelFreelance" ${state.levelMode === "manual" ? "" : "disabled"}>Use Progress Level</button>
            <span class="muted">Remove demo override.</span>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Freelance Jobs</div>
          <div class="muted">${visible ? "Pick a job to earn coins." : "Locked — reach 60% to see jobs."}</div>
          <div class="hr"></div>
          <div id="jobsArea"></div>
        </div>
      </div>
    `;

    $("#goLearning").addEventListener("click", ()=> location.hash = "#/learning");
    $("#simulateLevel").addEventListener("click", ()=>{
      setManualLevel(70);
      showToast("Demo: Level set to 70% (Freelance unlocked)");
      renderFreelance();
    });
    $("#resetLevelFreelance").addEventListener("click", ()=>{
      clearManualLevel();
      showToast("Level reset to progress mode");
      renderFreelance();
    });

    const jobsArea = $("#jobsArea");
    if(!visible){
      jobsArea.innerHTML = `
        <div class="muted">
          Complete learning sections and pass quizzes to raise your level.
        </div>
      `;
      return;
    }

    jobsArea.innerHTML = (DATA.freelanceJobs || []).map(job => {
      const taken = !!state.freelance.takenJobs[job.id];
      const done = !!state.freelance.completedJobs[job.id];
      const status = done ? "Completed" : taken ? "Taken" : "Open";
      return `
        <div class="q" style="margin-bottom:10px">
          <div class="row">
            <div>
              <div class="card-title">${job.title}</div>
              <div class="card-meta">
                <span>${job.budget}</span>
                <span>•</span>
                <span>${job.skills.join(", ")}</span>
              </div>
            </div>
            <span class="badge ${done ? "green" : taken ? "teal" : "lime"}">${status}</span>
          </div>
          <div class="muted">${job.description}</div>
          <div class="row" style="margin-top:10px">
            <button class="btn small" data-take="${job.id}" ${taken || done ? "disabled" : ""}>Take Job (+5 coins)</button>
            <button class="btn small secondary" data-complete="${job.id}" ${!taken || done ? "disabled" : ""}>Complete Job (+10 coins)</button>
          </div>
        </div>
      `;
    }).join("");

    $$("#jobsArea button[data-take]").forEach(btn => {
      btn.addEventListener("click", ()=>{
        const id = btn.dataset.take;
        if(state.freelance.takenJobs[id]) return;
        state.freelance.takenJobs[id] = true;
        const job = DATA.freelanceJobs.find(j => j.id === id);
        awardCoinsOnce(`jobTake:${id}`, 5, "Job taken", `Took freelance job: ${job?.title || id}`);
        saveState({ recompute: true });
        renderFreelance();
      });
    });

    $$("#jobsArea button[data-complete]").forEach(btn => {
      btn.addEventListener("click", ()=>{
        const id = btn.dataset.complete;
        if(state.freelance.completedJobs[id]) return;
        state.freelance.completedJobs[id] = true;
        const job = DATA.freelanceJobs.find(j => j.id === id);
        awardCoinsOnce(`jobComplete:${id}`, 10, "Job completed", `Completed freelance job: ${job?.title || id}`);
        saveState({ recompute: true });
        renderFreelance();
      });
    });
  }

  function renderProfile(){
    const completedModules = (DATA.learningModules || []).filter(m => state.progress.completedModules[m.id]);
    const takenJobs = (DATA.freelanceJobs || []).filter(j => state.freelance.takenJobs[j.id]);
    const completedJobs = (DATA.freelanceJobs || []).filter(j => state.freelance.completedJobs[j.id]);
    const activity = state.activity.slice(0, 5);

    main.innerHTML = `
      ${pageHeadHTML("Profile", "Account overview and recent activity.", false)}

      <div class="profile-grid">
        <div class="card">
          <div class="card-title">My Account</div>
          <div class="muted">Update your name and track info.</div>
          <div class="hr"></div>
          <div class="form-row">
            <label class="muted">Name</label>
            <input id="profileNameInput" class="input-like" value="${escapeHTML(state.user.name)}" />
          </div>
          <div class="form-row">
            <label class="muted">Track</label>
            <div class="badge teal">${state.user.track}</div>
          </div>
          <div class="row" style="margin-top:10px">
            <button class="btn" id="saveProfile">Save Profile</button>
            <span class="muted">Changes are stored locally.</span>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Progress Snapshot</div>
          <div class="card-meta">
            <span class="badge lime">Level ${state.level}%</span>
            <span class="badge teal">${state.coins} coins</span>
          </div>
          <div class="hr"></div>
          <div class="stat-list">
            <div class="stat-row"><span>Completed modules</span><span class="badge green">${completedModules.length}</span></div>
            <div class="stat-row"><span>Jobs taken</span><span class="badge teal">${takenJobs.length}</span></div>
            <div class="stat-row"><span>Jobs completed</span><span class="badge lime">${completedJobs.length}</span></div>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Completed Modules</div>
          <div class="hr"></div>
          ${completedModules.length ? `
            <div class="pill-list">
              ${completedModules.map(m => `<span class="badge green">${m.title}</span>`).join("")}
            </div>
          ` : `<div class="muted">No modules completed yet.</div>`}
        </div>

        <div class="card">
          <div class="card-title">Freelance Activity</div>
          <div class="hr"></div>
          <div class="stat-list">
            ${takenJobs.length ? takenJobs.map(j => `<div class="stat-row"><span>${j.title}</span><span class="badge teal">Taken</span></div>`).join("") : `<div class="muted">No jobs taken yet.</div>`}
            ${completedJobs.length ? completedJobs.map(j => `<div class="stat-row"><span>${j.title}</span><span class="badge green">Completed</span></div>`).join("") : ""}
          </div>
        </div>

        <div class="card">
          <div class="card-title">Recent Activity</div>
          <div class="hr"></div>
          <div class="activity-list">
            ${activity.length ? activity.map(item => `
              <div class="activity-item">
                <span>${escapeHTML(item.text)}</span>
                <span class="muted">${formatTime(item.ts)}</span>
              </div>
            `).join("") : `<div class="muted">No recent activity yet.</div>`}
          </div>
        </div>
      </div>
    `;

    $("#saveProfile").addEventListener("click", ()=>{
      const v = ($("#profileNameInput").value || "").trim();
      if(!v) return showToast("Please enter a name");
      state.user.name = v;
      logActivity(`Updated profile name to ${v}`);
      saveState();
      showToast("Profile updated");
      renderProfile();
    });
  }

  // ----------------------------
  // Chatbot context
  // ----------------------------
  window.getLearn2EarnChatContext = () => {
    recomputeLevel();
    const currentModule = getCurrentModule();
    const currentSection = getCurrentSection();
    const offers = (DATA.marketOffers || []).map(o => ({
      id: o.id,
      name: o.name,
      category: o.category,
      discount: o.discount,
      coinCost: o.coinCost,
      description: o.description,
      redeemed: !!state.market.redeemed[o.id],
      affordable: state.coins >= o.coinCost,
    }));

    const jobs = (DATA.freelanceJobs || []).map(j => ({
      id: j.id,
      title: j.title,
      status: state.freelance.completedJobs[j.id] ? "completed" : state.freelance.takenJobs[j.id] ? "taken" : "open",
    }));

    return {
      user: {
        name: state.user.name,
        track: state.user.track,
      },
      level: state.level,
      coins: state.coins,
      completedModules: Object.keys(state.progress.completedModules || {}),
      currentModule: currentModule ? { id: currentModule.id, title: currentModule.title } : null,
      currentSection: currentSection ? { id: currentSection.id, title: currentSection.title } : null,
      freelance: { jobs },
      market: { offers },
    };
  };

  // Backward compatibility for the previous chatbot function name.
  window.getFinlistChatContext = window.getLearn2EarnChatContext;

  // ----------------------------
  // Init
  // ----------------------------
  (function themeToggleInit(){
    const btn = document.querySelector(".change-color");
    if (!btn) return;

    const labelEl = btn.querySelector(".label");

    function setButtonText(){
      const isLight = document.body.classList.contains("light");
      const next = isLight ? "Dark" : "Light";
      if (labelEl) labelEl.textContent = next;
      else btn.textContent = next;
    }

    function applyTheme(theme){
      if (theme === "light") document.body.classList.add("light");
      else document.body.classList.remove("light");

      localStorage.setItem("learn2earn_theme", theme);
      setButtonText();
    }

    const saved = localStorage.getItem("learn2earn_theme");
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
    } else {
      applyTheme("light");
    }

    btn.addEventListener("click", ()=>{
      const isLight = document.body.classList.contains("light");
      applyTheme(isLight ? "dark" : "light");
    });
  })();

  normalizeState();
  saveState({ recompute: true });
  renderRoute();
})();
