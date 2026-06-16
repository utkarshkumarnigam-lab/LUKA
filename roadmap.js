/* ==========================================================================
   DataSense AI - Gamified Curriculum & Quiz Module
   ========================================================================== */

// --- ROADMAP & QUIZ CONFIGURATIONS ---
const CURRICULUM_STAGES = [
  {
    title: "1. Foundations & Python Setup",
    desc: "Master environment configurations, basic Python syntax, and tabular data operations in Pandas & Numpy.",
    skills: ["Python Lists", "Pandas DataFrame", "Numpy Arrays", "Data Slicing"],
    questions: [
      {
        q: "What python library is primarily used for loading, manipulating, and analyzing structured tabular datasets?",
        options: ["Matplotlib", "Scikit-Learn", "Pandas", "TensorFlow"],
        correct: 2,
        explain: "Pandas provides data structures like DataFrames, which are perfect for tabular data analysis."
      },
      {
        q: "What is the standard python syntax to add a new element to the end of an existing list called `my_list`?",
        options: ["my_list.add(item)", "my_list.push(item)", "my_list.append(item)", "my_list.insert(item)"],
        correct: 2,
        explain: "The `.append()` method is built into Python lists to insert an element at the end."
      },
      {
        q: "What type of data object is returned by Python for the expression `type(3.14)`?",
        options: ["int", "float", "str", "boolean"],
        correct: 1,
        explain: "Decimal numbers in Python are represented by the floating-point classification (`float`)."
      }
    ]
  },
  {
    title: "2. Statistics & Probability",
    desc: "Develop core mathematical frameworks: distributions, central limits, Bayes' theorem, and hypothesis testing.",
    skills: ["Mean/Median/Mode", "Central Limit Theorem", "P-Value", "Normal Distribution"],
    questions: [
      {
        q: "What is the mathematical sum of probabilities for all mutually exclusive events in a complete sample space?",
        options: ["0.0", "0.5", "1.0", "Infinite"],
        correct: 2,
        explain: "The probabilities of all possible events in a sample space always sum up to exactly 1.0 (or 100%)."
      },
      {
        q: "In a strongly right-skewed distribution, which measure of central tendency is typically the largest?",
        options: ["Mode", "Median", "Mean", "Standard Deviation"],
        correct: 2,
        explain: "Extreme values (outliers) drag the Mean towards the tail, making it larger than both the Median and Mode."
      },
      {
        q: "What theorem states that the distribution of sample means will approach a normal curve as sample size increases, regardless of population shape?",
        options: ["Bayes' Theorem", "Law of Large Numbers", "Central Limit Theorem", "Chebyshev's Inequality"],
        correct: 2,
        explain: "The Central Limit Theorem (CLT) guarantees normality for sample means if N is sufficiently large (typically N >= 30)."
      }
    ]
  },
  {
    title: "3. Supervised Machine Learning",
    desc: "Build predicting regression fits and classification boundaries using classifiers, regression models, and forests.",
    skills: ["Linear Regression", "Decision Trees", "Regularization", "Scikit-Learn"],
    questions: [
      {
        q: "Which algorithm partitions the feature space recursively by minimizing indicators like Gini Impurity or Entropy?",
        options: ["Support Vector Machines", "K-Means", "Decision Trees", "Linear Regression"],
        correct: 2,
        explain: "Decision Trees split datasets at nodes by evaluating impurity reductions until leaf conditions are met."
      },
      {
        q: "What does the 'kernel trick' allow Support Vector Machines (SVM) to achieve?",
        options: ["Reduce dimensionality", "Map features to higher dimensions to resolve non-linear splits", "Scale numeric input features", "Regularize parameters"],
        correct: 1,
        explain: "Kernels project data into a higher-dimensional space where complex non-linear data becomes linearly separable."
      },
      {
        q: "Which evaluation metric is standard for assessing the performance of linear regression models?",
        options: ["R-squared (Coefficient of Determination)", "Accuracy Score", "Cross-entropy loss", "Precision"],
        correct: 0,
        explain: "R-squared measures the proportion of variance in the dependent variable explained by the independent variables."
      }
    ]
  },
  {
    title: "4. Unsupervised & Clustering",
    desc: "Discover hidden patterns in unstructured data. Implement clustering groupings and dimensionality reductions.",
    skills: ["K-Means Clustering", "Principal Components", "DBSCAN", "Clustering Metrics"],
    questions: [
      {
        q: "In the K-Means clustering algorithm, what parameter explicitly dictates the number of clusters to form?",
        options: ["eps", "k", "max_iter", "min_samples"],
        correct: 1,
        explain: "The variable 'k' stands for the number of cluster centroids the model fits."
      },
      {
        q: "In Principal Component Analysis (PCA), what are the newly generated orthogonal feature projections called?",
        options: ["Latent centroids", "Eigenvalues", "Principal Components", "Support Vectors"],
        correct: 2,
        explain: "PCA projects high-dimensional data onto orthogonal axes called Principal Components, sorted by variance."
      },
      {
        q: "Which density-based clustering algorithm groups points based on eps thresholds and min_samples requirements?",
        options: ["K-Means", "DBSCAN", "Hierarchical Clustering", "Random Forest"],
        correct: 1,
        explain: "DBSCAN classifies points as core, border, or noise based on neighborhood densities, resolving complex shapes."
      }
    ]
  },
  {
    title: "5. Deep Learning Foundations",
    desc: "Explore neural layers, activation functions, backpropagations, and convolutional networks.",
    skills: ["Neural Layers", "Backpropagation", "ReLU Activation", "Convolutional Layers"],
    questions: [
      {
        q: "What mathematical activation function introduces non-linearity by mapping all negative weights to zero?",
        options: ["Sigmoid", "Tanh", "ReLU (Rectified Linear Unit)", "Softmax"],
        correct: 2,
        explain: "ReLU returns f(x) = max(0, x), which yields computational efficiency and avoids vanishing gradients."
      },
      {
        q: "Which optimization algorithm propagates errors backward through network layers to calculate gradients?",
        options: ["Forward propagation", "Backpropagation", "Kernel SVM", "PCA"],
        correct: 1,
        explain: "Backpropagation uses the calculus chain rule to compute loss gradients with respect to weights, updating parameters."
      },
      {
        q: "Which neural network layer architecture is specialized for spatial scanning patterns in images?",
        options: ["Dense Connected Layer", "Convolutional Layer", "Recurrent LSTM Layer", "Embedding Layer"],
        correct: 1,
        explain: "Convolutional layers (CNNs) use kernel filters to extract spatial, local features from grid inputs (images)."
      }
    ]
  }
];

// --- QUIZ GAME ENGINE STATE ---
let activeQuizNodeIndex = -1;
let currentQuestionIndex = 0;
let userAnswersSelected = []; // array of option indices selected by user
let quizErrorsCount = 0;

// --- INITIALIZER ---
document.addEventListener("DOMContentLoaded", () => {
  const closeBtn = document.getElementById("close-quiz-modal");
  const nextBtn = document.getElementById("quiz-next-btn");

  if (closeBtn) {
    closeBtn.addEventListener("click", () => window.closeModal("quiz-modal"));
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", handleNextQuizQuestion);
  }

  // Draw timeline initially
  renderRoadmap();
});

// --- ROADMAP TIMELINE RENDERER ---
function renderRoadmap() {
  const container = document.getElementById("roadmap-timeline-container");
  if (!container) return;

  container.innerHTML = "";

  CURRICULUM_STAGES.forEach((stage, idx) => {
    const isCompleted = window.AppState.completedNodes.includes(idx);
    const isActive = window.AppState.unlockedNode === idx && !isCompleted;
    const isLocked = idx > window.AppState.unlockedNode && !isCompleted;

    let nodeClass = "roadmap-node locked";
    let iconHTML = `<i class="fa-solid fa-lock"></i>`;
    let btnHTML = `<button class="btn btn-outline" disabled><i class="fa-solid fa-ban"></i> Locked</button>`;

    if (isCompleted) {
      nodeClass = "roadmap-node completed";
      iconHTML = `<i class="fa-solid fa-check"></i>`;
      btnHTML = `<button class="btn btn-secondary" onclick="launchQuiz(${idx})"><i class="fa-solid fa-arrows-rotate"></i> Retake quiz</button>`;
    } else if (isActive) {
      nodeClass = "roadmap-node active";
      iconHTML = `<i class="fa-solid fa-graduation-cap"></i>`;
      btnHTML = `<button class="btn btn-primary" onclick="launchQuiz(${idx})"><i class="fa-solid fa-circle-question"></i> Take quiz</button>`;
    }

    const node = document.createElement("div");
    node.className = nodeClass;
    node.innerHTML = `
      <div class="node-icon-wrapper">
        <div class="node-marker">${iconHTML}</div>
      </div>
      <div class="node-card">
        <h3>${stage.title}</h3>
        <p>${stage.desc}</p>
        <div class="node-skills-list">
          ${stage.skills.map(s => `<span class="skill-tag">${s}</span>`).join("")}
        </div>
        ${btnHTML}
      </div>
    `;

    container.appendChild(node);
  });
}

// --- QUIZ LAUNCHER ---
function launchQuiz(stageIdx) {
  activeQuizNodeIndex = stageIdx;
  currentQuestionIndex = 0;
  userAnswersSelected = [];
  quizErrorsCount = 0;

  const stage = CURRICULUM_STAGES[stageIdx];
  
  // Set modal headers
  const title = document.getElementById("quiz-modal-title");
  if (title) title.textContent = `Quiz: ${stage.title.split(".")[1]}`;

  const totalNum = document.getElementById("quiz-total-questions-num");
  if (totalNum) totalNum.textContent = stage.questions.length;

  // Render question card
  renderQuestion(0);
  
  window.openModal("quiz-modal");
}

function renderQuestion(qIdx) {
  const stage = CURRICULUM_STAGES[activeQuizNodeIndex];
  const question = stage.questions[qIdx];

  // Update question counters
  const curNum = document.getElementById("quiz-current-question-num");
  if (curNum) curNum.textContent = qIdx + 1;

  const progressFill = document.getElementById("quiz-progress-fill");
  if (progressFill) {
    const pct = ((qIdx + 1) / stage.questions.length) * 100;
    progressFill.style.width = `${pct}%`;
  }

  // Display question text
  const qText = document.getElementById("quiz-question-text");
  if (qText) qText.textContent = question.q;

  // Reset feedbacks and next button
  const feedbackBox = document.getElementById("quiz-feedback-box");
  if (feedbackBox) feedbackBox.classList.add("hidden");

  const nextBtn = document.getElementById("quiz-next-btn");
  if (nextBtn) {
    nextBtn.disabled = true;
    nextBtn.textContent = qIdx === stage.questions.length - 1 ? "Complete Quiz" : "Next Question";
  }

  // Render options lists
  const optionsContainer = document.getElementById("quiz-options-container");
  if (optionsContainer) {
    optionsContainer.innerHTML = "";
    
    question.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.className = "quiz-option";
      btn.textContent = opt;
      
      btn.addEventListener("click", () => evaluateOptionSelection(idx, btn));
      optionsContainer.appendChild(btn);
    });
  }
}

// --- EVALUATE MULTIPLE CHOICE OPTIONS ---
function evaluateOptionSelection(optIdx, btnEl) {
  const stage = CURRICULUM_STAGES[activeQuizNodeIndex];
  const question = stage.questions[currentQuestionIndex];
  const isCorrect = (optIdx === question.correct);

  // Disable further clicks on option buttons in this question card
  const allOptions = document.querySelectorAll(".quiz-option");
  allOptions.forEach(btn => btn.style.pointerEvents = "none");

  // Highlight selection states
  if (isCorrect) {
    btnEl.classList.add("correct");
  } else {
    btnEl.classList.add("incorrect");
    quizErrorsCount++;
    
    // Highlight the correct option in green
    allOptions[question.correct].classList.add("correct");
  }

  // Display explanation box
  const feedbackBox = document.getElementById("quiz-feedback-box");
  const feedbackTitle = document.getElementById("quiz-feedback-title");
  const feedbackText = document.getElementById("quiz-feedback-text");

  if (feedbackBox && feedbackTitle && feedbackText) {
    feedbackTitle.textContent = isCorrect ? "Correct answer!" : "Incorrect answer";
    feedbackText.textContent = question.explain;
    
    feedbackBox.className = isCorrect ? "quiz-feedback-box" : "quiz-feedback-box incorrect-box";
    feedbackBox.classList.remove("hidden");
  }

  // Enable Next button
  const nextBtn = document.getElementById("quiz-next-btn");
  if (nextBtn) nextBtn.disabled = false;
}

// --- NAVIGATION IN QUIZ ---
function handleNextQuizQuestion() {
  const stage = CURRICULUM_STAGES[activeQuizNodeIndex];
  
  if (currentQuestionIndex < stage.questions.length - 1) {
    currentQuestionIndex++;
    renderQuestion(currentQuestionIndex);
  } else {
    // End of quiz reached
    completeActiveQuiz();
  }
}

function completeActiveQuiz() {
  window.closeModal("quiz-modal");

  const stage = CURRICULUM_STAGES[activeQuizNodeIndex];
  const score = stage.questions.length - quizErrorsCount;

  // Complete node state updates
  if (!window.AppState.completedNodes.includes(activeQuizNodeIndex)) {
    window.AppState.completedNodes.push(activeQuizNodeIndex);
    
    // Unlock next stage if index matches active pointer
    if (window.AppState.unlockedNode === activeQuizNodeIndex && window.AppState.unlockedNode < 4) {
      window.AppState.unlockedNode = activeQuizNodeIndex + 1;
    }
  }

  // Increment completed counters
  window.AppState.quizzesCompleted += 1;
  
  // Award quiz XP (+50 XP)
  window.addXP(50);

  // Achievement unlock logic
  if (quizErrorsCount === 0) {
    window.unlockBadge("quizMaster", "Quiz Master");
  }

  // Save changes
  window.AppState.quizzesCompleted = window.AppState.quizzesCompleted;
  
  // Save application state
  if (window.AppState) {
    localStorage.setItem("datasense_state", JSON.stringify(window.AppState));
  }

  // Re-render UI overlays
  renderRoadmap();
  
  // Update dashboard checklists
  if (window.updateDashboardUI) window.updateDashboardUI();
  
  window.showToast(`Quiz completed! Score: ${score}/${stage.questions.length} correct answers.`, "success");
}

// Make globally accessible
window.renderRoadmap = renderRoadmap;
window.launchQuiz = launchQuiz;
