# DataSense AI — Interactive Data Science Hub

> A professional, gamified Data Science learning platform with an AI-powered mentor, interactive model training playground, and structured curriculum.

**Live Demo:** [https://utkarshkumarnigam-lab.github.io/LUKA/](https://utkarshkumarnigam-lab.github.io/LUKA/)

---

## Overview

**DataSense AI** is a fully client-side, single-page web application designed to make learning Data Science practical and interactive. It combines structured curriculum modules, a live machine learning model trainer, and an AI chatbot mentor — all running directly in the browser with zero backend dependencies.

The platform is built for learners who want to move beyond passive reading and into hands-on experimentation: adjust hyperparameters, train models, watch loss curves update live, and quiz yourself across five structured modules.

---

## Features

### Dashboard
- Summary cards tracking completed quizzes, models trained, and AI chat sessions
- Curriculum progress indicator across all five learning modules
- Stat Calculator — enter any set of numbers, get Mean, Median, and Standard Deviation instantly
- Rotating quotes from prominent figures in data science and statistics

### Data Playground
- **Built-in Datasets:** Boston Housing (regression) and Palmer Penguins (classification)
- **Custom CSV Upload:** Upload any CSV file and the playground maps the first two numeric columns for training
- **Live Model Training:** Implements gradient descent step-by-step using `requestAnimationFrame` — watch the regression line or classification boundary fit the data in real-time
- **Configurable Hyperparameters:** Adjust learning rate, epochs, train/test split, and polynomial degree via interactive sliders
- **Live Metrics:** Epoch counter, MSE/Cross-Entropy loss, and R-squared or Accuracy score update frame-by-frame during training

### AI Chat Mentor
- **Local Rule Engine:** Built-in knowledge base covering core topics (Linear Regression, Overfitting, Random Forest, Missing Values, Gradient Descent) — no API key required
- **Google Gemini Integration:** Paste a Gemini API key in Settings to unlock full conversational AI, configured as a data science coach
- **Slash Commands:**
  - `/challenge` — serves a random Python syntax or statistics fill-in-the-blank puzzle
  - `/status` — displays your current XP level, streak, and training stats
  - `/help` — lists all available commands and topic suggestions
- **Markdown and Code Rendering:** Responses are parsed via Marked.js and syntax-highlighted via Prism.js
- **Gamified Progression:** Earn XP from asking questions, solving challenges, and training models; level up as you accumulate XP

### Learning Path
- Five sequential curriculum stages: Foundations and Python, Statistics and Probability, Supervised ML, Unsupervised and Clustering, Deep Learning Foundations
- Each stage includes a 3-question multiple-choice quiz with instant feedback and detailed explanations
- Completing a quiz unlocks the next stage and awards XP
- Dashboard checklist and progress bar reflect curriculum completion in real-time

### Gamification System
- **XP and Levels:** Every interaction (questions, challenges, model training, quiz completion) awards XP; reaching the threshold advances your level
- **Daily Streak:** Active days are tracked and displayed in the header
- **Achievements:** Four unlockable badges — Hello World, Model Maker, Quiz Master, Code Cadet
- **Level-up Confetti:** Particle animation fires on each level up

---

## Tech Stack

| Layer | Technology |
|---|---|
| Structure | HTML5 |
| Styling | Vanilla CSS3 (Custom Design System) |
| Logic | Vanilla JavaScript (ES6+) |
| Charts | [Chart.js](https://www.chartjs.org/) |
| Markdown | [Marked.js](https://marked.js.org/) |
| Syntax Highlighting | [Prism.js](https://prismjs.com/) |
| Icons | [Font Awesome 6](https://fontawesome.com/) |
| Fonts | [Google Fonts — Outfit and JetBrains Mono](https://fonts.google.com/) |
| AI API | [Google Gemini API](https://aistudio.google.com/) (optional) |

All libraries are loaded via CDN. There is no build step, no bundler, and no server required.

---

## Running Locally

Clone the repository and serve it with any static file server.

```bash
git clone https://github.com/utkarshkumarnigam-lab/LUKA.git
cd LUKA
```

**Using Node.js:**
```bash
npx http-server -p 8000
```

**Using Python:**
```bash
python -m http.server 8000
```

**Using the included PowerShell script (Windows, no dependencies):**
```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```

Then open [http://localhost:8000/](http://localhost:8000/) in your browser.

> Press `Ctrl + C` in the terminal to stop the server.

---

## Enabling Gemini AI

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/)
2. Click **API Settings** in the sidebar of the application
3. Paste your key and click Save

The key is stored in your browser's `localStorage` and is never transmitted to any server other than the official Google Gemini endpoint. The application functions fully without a key using the built-in local engine.

---

## Project Structure

```
LUKA/
├── index.html        # Page structure, layout sections, and modal templates
├── style.css         # Design system — variables, layout, components, animations
├── app.js            # Core controller — routing, state, XP engine, storage
├── chatbot.js        # Chat logic — commands, Gemini API, local rule engine
├── playground.js     # Dataset loading, CSV parsing, model training simulator
├── roadmap.js        # Curriculum renderer and quiz modal engine
└── serve.ps1         # Native PowerShell static file server (no dependencies)
```

---

## License

MIT License. Free to use, modify, and distribute.
