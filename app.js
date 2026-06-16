/* ==========================================================================
   DataSense AI - Core Controller & Navigation Script
   ========================================================================== */

// --- GLOBAL STATE ---
window.AppState = {
  // Gamification Stats
  xp: 0,
  level: 1,
  streak: 1,
  streakLastActive: null,
  modelsTrained: 0,
  quizzesCompleted: 0,
  chatsSent: 0,
  
  // Curriculum Roadmap
  unlockedNode: 0, // index of currently unlocked stage (0 to 4)
  completedNodes: [], // indexes of completed stages

  // Badges Status
  badges: {
    helloWorld: false,  // first chat message
    modelMaker: false,  // first model trained
    quizMaster: false,  // score 100% on a quiz
    codeCadet: false    // answer 3 in-chat challenges correctly
  },
  challengeAnswersCount: 0,

  // Settings
  geminiApiKey: ''
};

// --- QUOTES LIST ---
const DATA_SCIENCE_QUOTES = [
  { text: "Without data, you're just another person with an opinion.", author: "W. Edwards Deming" },
  { text: "The goal is to turn data into information, and information into insight.", author: "Carly Fiorina" },
  { text: "Data are just summaries of thousands of stories - tell a few of those stories to help make the data meaningful.", author: "Chip Heath" },
  { text: "Torture the data, and it will confess to anything.", author: "Ronald Coase" },
  { text: "We are surrounded by data, but starved for insights.", author: "Jay Baer" },
  { text: "Consumer data will be the biggest differentiator in the next two to three years. Whoever unlocks the data first wins.", author: "John Giannandrea" },
  { text: "Information is the oil of the 21st century, and analytics is the combustion engine.", author: "Peter Sondergaard" }
];

// --- APP INITIALIZER ---
document.addEventListener("DOMContentLoaded", () => {
  loadStateFromLocalStorage();
  initNavigation();
  initThemeAndHeader();
  initDashboard();
  initSettingsModal();
  
  // Trigger initial UI updates
  updateGamificationUI();
  updateDashboardUI();
});

// --- NAVIGATION & ROUTING ---
function initNavigation() {
  const navItems = document.querySelectorAll(".nav-item");
  const mobileToggle = document.getElementById("mobile-sidebar-toggle");
  const sidebar = document.getElementById("app-sidebar");

  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const tab = item.getAttribute("data-tab");
      switchTab(tab);
      
      // Close mobile sidebar on navigation
      sidebar.classList.remove("mobile-open");
    });
  });

  // Mobile drawer toggle
  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      sidebar.classList.toggle("mobile-open");
    });

    document.addEventListener("click", (e) => {
      if (!sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
        sidebar.classList.remove("mobile-open");
      }
    });
  }
}

function switchTab(tabId) {
  // Update nav buttons
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach(item => {
    if (item.getAttribute("data-tab") === tabId) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });

  // Update view panels with animations
  const panels = document.querySelectorAll(".view-panel");
  panels.forEach(panel => {
    if (panel.id === `view-${tabId}`) {
      panel.classList.add("active");
    } else {
      panel.classList.remove("active");
    }
  });

  // Update header text
  const titleMap = {
    dashboard: "Dashboard Overview",
    playground: "Interactive Model Playground",
    chatbot: "AI Data Science Mentor",
    roadmap: "Learning Path Curriculum"
  };
  
  const titleHeader = document.getElementById("current-page-title");
  if (titleHeader) {
    titleHeader.textContent = titleMap[tabId] || "Dashboard";
  }

  // Trigger contextual view load actions
  if (tabId === "playground") {
    if (window.initPlaygroundChart) window.initPlaygroundChart();
  } else if (tabId === "roadmap") {
    if (window.renderRoadmap) window.renderRoadmap();
  }
}

// --- GAMIFICATION MOTOR ---
function addXP(amount) {
  window.AppState.xp += amount;
  let levelUp = false;
  
  // Basic level up math (100 XP per level)
  const xpNeeded = window.AppState.level * 100;
  if (window.AppState.xp >= xpNeeded) {
    window.AppState.xp -= xpNeeded;
    window.AppState.level += 1;
    levelUp = true;
  }

  saveStateToLocalStorage();
  updateGamificationUI();
  updateDashboardUI();

  // Trigger notification
  showToast(`+${amount} XP Gained!`, "xp");

  if (levelUp) {
    setTimeout(() => {
      showToast(`Level Up! You are now Level ${window.AppState.level}! 🎉`, "success");
      triggerConfetti();
    }, 600);
  }
}

function updateGamificationUI() {
  // Update badge and progress indicators
  const badge = document.getElementById("user-level-badge");
  const xpNumbers = document.getElementById("xp-numbers");
  const xpFill = document.getElementById("xp-fill");
  const streakCount = document.getElementById("streak-count");
  
  const xpNeeded = window.AppState.level * 100;

  if (badge) badge.textContent = `LVL ${window.AppState.level}`;
  if (xpNumbers) xpNumbers.textContent = `${window.AppState.xp} / ${xpNeeded} XP`;
  
  if (xpFill) {
    const percentage = (window.AppState.xp / xpNeeded) * 100;
    xpFill.style.width = `${percentage}%`;
  }

  if (streakCount) streakCount.textContent = window.AppState.streak;

  // Sync active badges view (in AI Chat Sidebar)
  updateBadgeStatusUI();
}

function unlockBadge(badgeKey, badgeName) {
  if (window.AppState.badges[badgeKey]) return; // already unlocked
  
  window.AppState.badges[badgeKey] = true;
  saveStateToLocalStorage();
  updateBadgeStatusUI();
  
  showToast(`Achievement Unlocked: ${badgeName}! 🏆`, "success");
  addXP(100); // 100 XP award for achievements
}

function updateBadgeStatusUI() {
  const container = document.getElementById("unlocked-badges-container");
  if (!container) return;

  const badgeConfig = {
    helloWorld: { name: "Hello World", icon: "fa-seedling", title: "Initiate your first query with AI Mentor" },
    modelMaker: { name: "Model Maker", icon: "fa-microchip", title: "Train a model in the Playground" },
    quizMaster: { name: "Quiz Master", icon: "fa-crown", title: "Earn a perfect score on any Quiz" },
    codeCadet: { name: "Code Cadet", icon: "fa-code", title: "Answer 3 challenges correctly" }
  };

  container.innerHTML = "";
  Object.keys(badgeConfig).forEach(key => {
    const isUnlocked = window.AppState.badges[key];
    const cfg = badgeConfig[key];
    
    const badgeDiv = document.createElement("div");
    badgeDiv.className = `badge-item ${isUnlocked ? 'unlocked' : 'locked'}`;
    badgeDiv.title = cfg.title;
    
    badgeDiv.innerHTML = `
      <i class="fa-solid ${cfg.icon}"></i>
      <span>${cfg.name}</span>
    `;
    container.appendChild(badgeDiv);
  });
}

// --- LOCAL STORAGE HANDLING ---
function saveStateToLocalStorage() {
  localStorage.setItem("datasense_state", JSON.stringify(window.AppState));
}

function loadStateFromLocalStorage() {
  const stored = localStorage.getItem("datasense_state");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      window.AppState = { ...window.AppState, ...parsed };
    } catch (e) {
      console.error("Error reading application state from localStorage:", e);
    }
  }

  // Sync API Key state
  const savedKey = localStorage.getItem("datasense_gemini_api_key");
  if (savedKey) {
    window.AppState.geminiApiKey = savedKey;
  }
  updateApiStatusUI();
  checkStreak();
}

function checkStreak() {
  const today = new Date().toDateString();
  const lastActive = window.AppState.streakLastActive;

  if (lastActive) {
    const lastDate = new Date(lastActive);
    const timeDiff = new Date(today) - lastDate;
    const dayDiff = timeDiff / (1000 * 60 * 60 * 24);

    if (dayDiff > 1 && dayDiff < 2) {
      // Incremented streak
      window.AppState.streak += 1;
      window.AppState.streakLastActive = today;
      saveStateToLocalStorage();
    } else if (dayDiff >= 2) {
      // Streak lost
      window.AppState.streak = 1;
      window.AppState.streakLastActive = today;
      saveStateToLocalStorage();
    }
  } else {
    // First setup
    window.AppState.streakLastActive = today;
    window.AppState.streak = 1;
    saveStateToLocalStorage();
  }
}

// --- TOAST NOTIFICATIONS ---
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  const iconMap = {
    success: "fa-circle-check",
    info: "fa-circle-info",
    xp: "fa-circle-up",
    error: "fa-triangle-exclamation"
  };

  toast.innerHTML = `
    <i class="fa-solid ${iconMap[type] || 'fa-bell'} toast-icon"></i>
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);
  
  // Remove toast after animation duration
  setTimeout(() => {
    toast.remove();
  }, 4000);
}

// --- THEME & API CONFIG ---
function initThemeAndHeader() {
  const apiIndicator = document.getElementById("api-status-indicator");
  if (apiIndicator) {
    apiIndicator.addEventListener("click", () => {
      openModal("settings-modal");
    });
  }
}

function updateApiStatusUI() {
  const apiText = document.getElementById("api-status-text");
  const apiIndicator = document.getElementById("api-status-indicator");
  
  if (!apiText || !apiIndicator) return;

  if (window.AppState.geminiApiKey) {
    apiText.textContent = "Gemini AI Live";
    apiIndicator.className = "api-pill connected";
  } else {
    apiText.textContent = "Local Engine";
    apiIndicator.className = "api-pill local";
  }
}

// --- SETTINGS MODAL DIALOG ---
function initSettingsModal() {
  const modal = document.getElementById("settings-modal");
  const openBtn = document.getElementById("open-settings-btn");
  const closeBtn = document.getElementById("close-settings-modal");
  const saveBtn = document.getElementById("save-api-key-btn");
  const clearBtn = document.getElementById("clear-api-key-btn");
  const apiKeyInput = document.getElementById("gemini-api-key");
  const statusMsg = document.getElementById("api-key-status-msg");

  if (openBtn) {
    openBtn.addEventListener("click", () => {
      if (apiKeyInput) apiKeyInput.value = window.AppState.geminiApiKey || '';
      if (statusMsg) {
        statusMsg.style.display = 'none';
        statusMsg.className = 'api-key-status';
      }
      openModal("settings-modal");
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", () => closeModal("settings-modal"));
  }

  if (saveBtn && apiKeyInput) {
    saveBtn.addEventListener("click", () => {
      const key = apiKeyInput.value.trim();
      if (!key) {
        statusMsg.textContent = "Please enter a valid key.";
        statusMsg.className = "api-key-status error";
        return;
      }
      
      // Save details
      window.AppState.geminiApiKey = key;
      localStorage.setItem("datasense_gemini_api_key", key);
      saveStateToLocalStorage();
      updateApiStatusUI();
      
      statusMsg.textContent = "Gemini API Configuration Saved Successfully!";
      statusMsg.className = "api-key-status success";

      showToast("API Key updated!", "success");

      setTimeout(() => {
        closeModal("settings-modal");
      }, 1000);
    });
  }

  if (clearBtn && apiKeyInput) {
    clearBtn.addEventListener("click", () => {
      window.AppState.geminiApiKey = '';
      localStorage.removeItem("datasense_gemini_api_key");
      saveStateToLocalStorage();
      updateApiStatusUI();
      
      apiKeyInput.value = '';
      statusMsg.textContent = "API Configurations Cleared.";
      statusMsg.className = "api-key-status success";
      showToast("API configuration cleared.", "info");
    });
  }

  // Close when clicking modal backdrop overlay
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal("settings-modal");
    });
  }
}

// --- MODAL TRIGGERS ---
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("hidden");
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add("hidden");
}

// --- DASHBOARD LAYOUT MANAGEMENT ---
function initDashboard() {
  // Inspirational quotes
  const quoteBtn = document.getElementById("new-quote-btn");
  if (quoteBtn) {
    quoteBtn.addEventListener("click", generateNewQuote);
  }
  generateNewQuote();

  // Basic Calculator
  const calcBtn = document.getElementById("calc-btn");
  if (calcBtn) {
    calcBtn.addEventListener("click", runQuickCalculator);
  }
}

function updateDashboardUI() {
  const quizzesNode = document.getElementById("stats-quizzes-completed");
  const modelsNode = document.getElementById("stats-models-trained");
  const chatsNode = document.getElementById("stats-chats-sent");
  
  if (quizzesNode) quizzesNode.textContent = window.AppState.quizzesCompleted;
  if (modelsNode) modelsNode.textContent = window.AppState.modelsTrained;
  if (chatsNode) chatsNode.textContent = window.AppState.chatsSent;

  // Update syllabus checklist completed state
  const totalSteps = 5;
  const completedCount = window.AppState.completedNodes.length;
  
  const percentageNode = document.getElementById("overall-progress-percentage");
  const fillNode = document.getElementById("curriculum-progress-fill");
  
  if (percentageNode && fillNode) {
    const percentage = Math.round((completedCount / totalSteps) * 100);
    percentageNode.textContent = `${percentage}%`;
    fillNode.style.width = `${percentage}%`;
  }

  // Sync bullet styles in dashboard list
  for (let i = 0; i < totalSteps; i++) {
    const stepEl = document.getElementById(`dash-step-${i}`);
    if (stepEl) {
      const isCompleted = window.AppState.completedNodes.includes(i);
      const isActive = window.AppState.unlockedNode === i && !isCompleted;
      
      stepEl.className = "step-item";
      if (isCompleted) {
        stepEl.classList.add("completed");
        stepEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${stepEl.innerText.slice(2)}</span>`;
      } else if (isActive) {
        stepEl.classList.add("active-step");
        stepEl.innerHTML = `<i class="fa-regular fa-compass"></i> <span>${stepEl.innerText.slice(2)} (In Progress)</span>`;
      } else {
        stepEl.innerHTML = `<i class="fa-regular fa-circle"></i> <span>${stepEl.innerText.slice(2)}</span>`;
      }
    }
  }
}

function generateNewQuote() {
  const quoteEl = document.getElementById("daily-quote");
  const authorEl = document.getElementById("daily-quote-author");
  if (!quoteEl || !authorEl) return;

  const idx = Math.floor(Math.random() * DATA_SCIENCE_QUOTES.length);
  quoteEl.textContent = `"${DATA_SCIENCE_QUOTES[idx].text}"`;
  authorEl.textContent = `— ${DATA_SCIENCE_QUOTES[idx].author}`;
}

function runQuickCalculator() {
  const inputEl = document.getElementById("calc-input");
  const meanEl = document.getElementById("calc-mean");
  const medianEl = document.getElementById("calc-median");
  const stdEl = document.getElementById("calc-std");

  if (!inputEl || !meanEl || !medianEl || !stdEl) return;

  const valString = inputEl.value;
  const numbers = valString.split(",")
    .map(x => parseFloat(x.trim()))
    .filter(x => !isNaN(x));

  if (numbers.length === 0) {
    showToast("Invalid number values. Separate by commas.", "error");
    return;
  }

  // 1. Mean
  const sum = numbers.reduce((a, b) => a + b, 0);
  const mean = sum / numbers.length;

  // 2. Median
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 !== 0 
    ? sorted[mid] 
    : (sorted[mid - 1] + sorted[mid]) / 2;

  // 3. Standard Deviation
  const variance = numbers.reduce((sq, val) => sq + Math.pow(val - mean, 2), 0) / numbers.length;
  const stdDev = Math.sqrt(variance);

  // Print results
  meanEl.textContent = mean.toFixed(2);
  medianEl.textContent = median.toFixed(2);
  stdEl.textContent = stdDev.toFixed(2);
  
  // Award 5 XP for calculating stats
  addXP(5);
}

// --- CELEBRATION CONFETTI SIMULATION ---
function triggerConfetti() {
  // Simple pure JS particle explosion on level up
  const container = document.body;
  const particleCount = 60;
  
  for (let i = 0; i < particleCount; i++) {
    const p = document.createElement("div");
    p.style.position = "fixed";
    p.style.width = `${Math.random() * 8 + 6}px`;
    p.style.height = `${Math.random() * 8 + 6}px`;
    p.style.backgroundColor = `hsl(${Math.random() * 360}, 90%, 60%)`;
    p.style.left = "50vw";
    p.style.top = "50vh";
    p.style.borderRadius = "50%";
    p.style.zIndex = "3000";
    p.style.pointerEvents = "none";
    
    // Physics properties
    const angle = Math.random() * Math.PI * 2;
    const velocity = Math.random() * 10 + 6;
    let vx = Math.cos(angle) * velocity;
    let vy = Math.sin(angle) * velocity - 5; // offset upward
    let x = 50; // percentage
    let y = 50; // percentage
    
    container.appendChild(p);

    let frames = 0;
    const animate = () => {
      vy += 0.35; // gravity
      vx *= 0.98; // friction
      
      const px = parseFloat(p.style.left) + vx * 0.4;
      const py = parseFloat(p.style.top) + vy * 0.4;
      
      p.style.left = `${px}vw`;
      p.style.top = `${py}vh`;
      
      // fade out
      frames++;
      if (frames > 100) {
        p.remove();
      } else {
        p.style.opacity = (1 - frames / 100).toString();
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }
}

// Make globally accessible
window.switchTab = switchTab;
window.addXP = addXP;
window.showToast = showToast;
window.unlockBadge = unlockBadge;
window.openModal = openModal;
window.closeModal = closeModal;
