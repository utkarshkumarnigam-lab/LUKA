/* ==========================================================================
   DataSense AI - Gamified Chatbot & Mentor Module
   ========================================================================== */

// --- MOCK CHALLENGES DATA ---
const CHAT_CHALLENGES = [
  {
    id: 1,
    question: "Complete this python line to import Pandas: \n`import _______ as pd`",
    answer: "pandas",
    explanation: "Correct! We use `import pandas as pd` to load the pandas library under the common alias 'pd'."
  },
  {
    id: 2,
    question: "What scikit-learn method is used to fit a model to training data? \n`model._____(X_train, y_train)`",
    answer: "fit",
    explanation: "Correct! The `.fit()` method executes the learning algorithm and trains the coefficients on the data."
  },
  {
    id: 3,
    question: "Which statistical metric is highly robust to outliers in a dataset: 'mean' or 'median'?",
    answer: "median",
    explanation: "Correct! The median represents the middle value, making it unaffected by extreme values, unlike the mean."
  },
  {
    id: 4,
    question: "In Machine Learning classification models, what standard metric measures correct predictions over total predictions? (e.g. R2, MSE, Accuracy)",
    answer: "accuracy",
    explanation: "Correct! Accuracy calculates the proportion of correct classifications out of total samples."
  },
  {
    id: 5,
    question: "What Pandas DataFrame method calculates summary stats (mean, std, min, max, etc.) for numeric columns?",
    answer: "describe",
    explanation: "Correct! The `.describe()` method outputs key central tendency and distribution metrics."
  }
];

// --- QA DICTIONARY FOR LOCAL ENGINE ---
const LOCAL_BOT_RESPONSES = {
  regression: `
### Linear Regression in Data Science
Linear regression models the relationship between a dependent variable ($Y$) and one or more independent variables ($X$) by fitting a linear equation:
$$Y = \\beta_0 + \\beta_1 X + \\epsilon$$

#### Python Example:
\`\`\`python
from sklearn.linear_model import LinearRegression

# 1. Instantiate the estimator
model = LinearRegression()

# 2. Fit to coordinates
model.fit(X_train, y_train)

# 3. Predict values
predictions = model.predict(X_test)
print(f"Slope (beta_1): {model.coef_[0]}")
\`\`\`
  `,
  overfitting: `
### What is Overfitting?
Overfitting occurs when a machine learning model learns the training data **too well**, capturing noise and details that do not generalize to new, unseen data.

#### Key Symptoms:
*   **High training performance** (low loss / high accuracy)
*   **Low testing/validation performance**

#### How to prevent:
1.  **Cross-Validation:** Split data into folds to validate across multiple sections.
2.  **Regularization:** Apply penalties (L1 Lasso, L2 Ridge) to keep coefficients small.
3.  **Pruning:** Cut back tree depths in Decision Tree structures.
  `,
  forest: `
### Random Forest Classifiers
A Random Forest is an **ensemble** learning method that builds multiple decision trees during training and merges their predictions (voting for classification, averaging for regression).

#### Why use it?
*   Reduces variance and prevents overfitting of individual decision trees.
*   Handles large datasets with high dimensionality very effectively.

#### Python Code:
\`\`\`python
from sklearn.ensemble import RandomForestClassifier

# Setup forest with 100 estimators
forest = RandomForestClassifier(n_estimators=100, max_depth=5)
forest.fit(X_train, y_train)

accuracy = forest.score(X_test, y_test)
print(f"Random Forest Accuracy: {accuracy * 100:.2f}%")
\`\`\`
  `,
  missing: `
### Handling Missing Values in Datasets
Missing data is a common real-world problem. You can handle them in two major ways:
1.  **Deletion:** Remove rows or columns with null cells. (Risky if data is not missing completely at random).
2.  **Imputation:** Substitute missing values with statistical measures.

#### Python Imputation Snippet:
\`\`\`python
import pandas as pd
from sklearn.impute import SimpleImputer

# Load dataset
df = pd.read_csv("dataset.csv")

# Impute with Median value
imputer = SimpleImputer(strategy="median")
df['age'] = imputer.fit_transform(df[['age']])
\`\`\`
  `,
  gradient: `
### Gradient Descent Optimizer
Gradient Descent is an optimization algorithm used to minimize the cost function of a model. It iteratively updates parameters (weights) in the direction of steepest descent.

*   **Learning Rate (eta):** Controls the step size.
    *   *Too small:* Training is extremely slow.
    *   *Too large:* May overshoot the minimum and fail to converge.
  `
};

// --- CHAT INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const clearBtn = document.getElementById("chat-clear-btn");
  
  // Gamified sidebar quest solver
  const questSubmit = document.getElementById("quest-submit-btn");
  if (questSubmit) {
    questSubmit.addEventListener("click", checkSidebarQuest);
  }

  if (form && input) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      
      handleUserMsg(text);
      input.value = "";
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", clearChat);
  }
});

// --- CHAT ENGINE HANDLER ---
let activeChallenge = null;

function handleUserMsg(userText) {
  appendMessage(userText, "user");
  window.AppState.chatsSent += 1;
  
  // Hello World Achievement trigger
  if (window.AppState.chatsSent === 1) {
    window.unlockBadge("helloWorld", "Hello World");
  }
  
  // Increment general XP for asking questions
  window.addXP(5);

  // Show typing state
  toggleTypingIndicator(true);

  // Parse for inline answers to active challenge
  if (activeChallenge) {
    const cleanAnswer = userText.toLowerCase().trim();
    if (cleanAnswer === activeChallenge.answer.toLowerCase()) {
      setTimeout(() => {
        toggleTypingIndicator(false);
        appendMessage(`🎉 **CORRECT!** \n\n${activeChallenge.explanation}\n\n🏆 You earned **+20 XP**!`, "bot");
        window.addXP(20);
        window.AppState.challengeAnswersCount += 1;
        
        if (window.AppState.challengeAnswersCount >= 3) {
          window.unlockBadge("codeCadet", "Code Cadet");
        }
        
        activeChallenge = null;
      }, 1000);
      return;
    } else if (userText.startsWith("/") || cleanAnswer === "skip") {
      activeChallenge = null; // reset if user explicitly launches command or skips
    } else {
      setTimeout(() => {
        toggleTypingIndicator(false);
        appendMessage(`❌ **Incorrect.** That was not the right parameter/answer for this challenge. \n\n*Type \`skip\` to cancel the challenge, or try again!*`, "bot");
      }, 1000);
      return;
    }
  }

  // Parse command keywords
  if (userText.startsWith("/")) {
    setTimeout(() => {
      toggleTypingIndicator(false);
      interpretCommand(userText);
    }, 1000);
    return;
  }

  // Live API vs Local rules branching
  if (window.AppState.geminiApiKey) {
    fetchGeminiResponse(userText);
  } else {
    setTimeout(() => {
      toggleTypingIndicator(false);
      fetchLocalResponse(userText);
    }, 1200);
  }
}

// --- LOCAL DICTIONARY RETRIEVER ---
function fetchLocalResponse(query) {
  const q = query.toLowerCase();
  let reply = "";

  if (q.includes("linear") || q.includes("regression")) {
    reply = LOCAL_BOT_RESPONSES.regression;
  } else if (q.includes("overfit") || q.includes("underfit") || q.includes("complexity")) {
    reply = LOCAL_BOT_RESPONSES.overfitting;
  } else if (q.includes("random forest") || q.includes("decision tree") || q.includes("forest")) {
    reply = LOCAL_BOT_RESPONSES.forest;
  } else if (q.includes("missing") || q.includes("impute") || q.includes("nan") || q.includes("null")) {
    reply = LOCAL_BOT_RESPONSES.missing;
  } else if (q.includes("gradient descent") || q.includes("optimizer") || q.includes("learning rate")) {
    reply = LOCAL_BOT_RESPONSES.gradient;
  } else {
    reply = `
### Greetings from Local DataSense AI
I parsed your query, but since I am running on the **Local Rule Engine**, my built-in articles are limited to specific data science foundations.

Try asking about:
- **Linear Regression**
- **Overfitting & Generalization**
- **Random Forest Models**
- **Handling Missing Values**
- **Gradient Descent optimization**

*For unrestricted learning, configure a Google Gemini API Key in the settings panel (sidebar footer).*
    `;
  }

  appendMessage(reply, "bot");
}

// --- GEMINI API CALLER ---
async function fetchGeminiResponse(promptText) {
  const apiKey = window.AppState.geminiApiKey;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  // Design a detailed system prompt template to guide the response behavior
  const systemContext = `
  You are 'DataSense AI Mentor', an advanced, gamified Data Science tutor.
  Guidelines:
  1. Act as a supportive, encouraging coding coach.
  2. Keep code blocks strictly in Python. Use scikit-learn, pandas, or numpy.
  3. Format your answers in markdown. Highlight important formulas or functions.
  4. The user is in a gamified web app. Address them and acknowledge their learning streak of ${window.AppState.streak} days.
  5. Keep answers concise, clear, and extremely engaging. Use bullet points where appropriate.
  6. At the very end of your response, append a single short interactive question/fill-in-the-blank (e.g. "Quick Challenge: What parameter in RandomForest defines tree counts?") so they can respond in the next chat message to verify their learning. Mention they will earn +15 XP for a correct answer.
  `;

  const payload = {
    contents: [
      {
        parts: [
          { text: `${systemContext}\n\nUser Question: ${promptText}` }
        ]
      }
    ]
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    toggleTypingIndicator(false);

    if (!res.ok) {
      const errData = await res.json();
      appendMessage(`⚠️ **API Server Error:** \n\`${errData.error?.message || 'Unauthorized Key'}\` \n\nPlease verify your Gemini API key in settings. Falling back to local responder.`, "bot");
      return;
    }

    const data = await res.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (resultText) {
      appendMessage(resultText, "bot");
    } else {
      appendMessage("I received an empty response from Gemini. Please try rephrasing your question.", "bot");
    }
  } catch (err) {
    toggleTypingIndicator(false);
    console.error("Gemini API Connection Failed:", err);
    appendMessage("⚠️ **Connection Failed:** Unable to reach Gemini servers. Please check your network connection.", "bot");
  }
}

// --- COMMAND INTERPRETER ---
function interpretCommand(cmdText) {
  const parts = cmdText.split(" ");
  const baseCmd = parts[0].toLowerCase();

  switch (baseCmd) {
    case "/challenge":
    case "/quest":
      triggerChallengeCommand();
      break;

    case "/status":
      appendMessage(`
### 📊 User Profile Status
- **Current Level:** ${window.AppState.level}
- **Current XP:** ${window.AppState.xp} / ${window.AppState.level * 100} XP
- **Consecutive Active Streak:** ${window.AppState.streak} Days 🔥
- **Models Fitted:** ${window.AppState.modelsTrained} 🛠️
- **Completed Quizzes:** ${window.AppState.quizzesCompleted} 🎓
      `, "bot");
      break;

    case "/help":
      appendMessage(`
### 🤖 DataSense AI Helper
Welcome to the help center. Here are some commands and topics you can try:

- \`/challenge\` - Prompt a quick Python/Stats code puzzle to earn +20 XP.
- \`/status\` - Review your stats, level, streak, and accomplishments.
- \`/help\` - Print this helpful dialog guide.

#### Conceptual Topics:
- Ask: *"What is overfitting?"*
- Ask: *"Show me code for Linear Regression in python."*
- Ask: *"How do we impute missing dataset values?"*
      `, "bot");
      break;

    default:
      appendMessage(`⚠️ Unknown command: \`${baseCmd}\`. Type \`/help\` for a list of valid commands.`, "bot");
      break;
  }
}

function triggerChallengeCommand() {
  const randomIdx = Math.floor(Math.random() * CHAT_CHALLENGES.length);
  const challenge = CHAT_CHALLENGES[randomIdx];
  activeChallenge = challenge;

  appendMessage(`
### 🧠 Interactive Challenge!
Test your data science skills. Answer directly in the chat input below:

${challenge.question}

*Type your response in the box. Type \`skip\` to cancel.*
  `, "bot");
}

function triggerCommand(cmdString) {
  handleUserMsg(cmdString);
}

// --- UI CHAT UTILITIES ---
function appendMessage(text, senderClass) {
  const container = document.getElementById("chat-messages-container");
  if (!container) return;

  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${senderClass}`;

  // Time stamp formatting
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Use Marked.js to parse markdown content
  let htmlContent = text;
  if (window.marked && typeof window.marked.parse === "function") {
    try {
      htmlContent = window.marked.parse(text);
    } catch (e) {
      console.error("Marked library failed to parse:", e);
    }
  }

  bubble.innerHTML = `
    <div class="bubble-content">${htmlContent}</div>
    <span class="bubble-time">${time}</span>
  `;

  container.appendChild(bubble);
  
  // Highlight code block scripts inside bubble
  if (window.Prism && typeof window.Prism.highlightAllUnder === "function") {
    window.Prism.highlightAllUnder(bubble);
  }

  // Scroll to bottom
  container.scrollTop = container.scrollHeight;
}

function toggleTypingIndicator(show) {
  const indicator = document.getElementById("chat-typing-indicator");
  const container = document.getElementById("chat-messages-container");
  
  if (!indicator || !container) return;

  if (show) {
    indicator.classList.remove("hidden");
    container.scrollTop = container.scrollHeight;
  } else {
    indicator.classList.add("hidden");
  }
}

function clearChat() {
  const container = document.getElementById("chat-messages-container");
  if (container) {
    container.innerHTML = `
      <div class="chat-bubble bot">
        <div class="bubble-content">
          <p>Hello! I am your <strong>DataSense AI Mentor</strong>. I'm here to help you learn Data Science, statistics, and machine learning.</p>
          <p>You can ask me questions, request python snippets, or try out some coding challenges!</p>
          <p><em>Tip: Type <code>/challenge</code> to request an interactive coding challenge and earn XP!</em></p>
        </div>
        <span class="bubble-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    `;
  }
  showToast("Chat Cleared", "info");
}

function sendQuickMessage(msg) {
  handleUserMsg(msg);
}

// --- SIDEBAR QUEST CHALLENGE PANEL ---
function checkSidebarQuest() {
  const inputEl = document.getElementById("quest-answer-input");
  const feedbackEl = document.getElementById("quest-feedback");
  if (!inputEl || !feedbackEl) return;

  const text = inputEl.value.trim().toLowerCase();
  
  if (text.includes("continuous")) {
    feedbackEl.textContent = "Correct! Continuous is numeric data measured on a scale (like degrees). +20 XP!";
    feedbackEl.className = "quest-feedback correct";
    feedbackEl.classList.remove("hidden");
    
    window.addXP(20);
    inputEl.value = "";
    
    // Disable challenge card after completion
    document.getElementById("chat-quest-card").style.opacity = "0.5";
    document.getElementById("chat-quest-card").style.pointerEvents = "none";
  } else {
    feedbackEl.textContent = "Incorrect. Think: Can temperature have decimal values?";
    feedbackEl.className = "quest-feedback incorrect";
    feedbackEl.classList.remove("hidden");
  }
}

// Make globally accessible
window.triggerCommand = triggerCommand;
window.sendQuickMessage = sendQuickMessage;
