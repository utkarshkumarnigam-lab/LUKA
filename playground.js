/* ==========================================================================
   DataSense AI - Data Playground & ML Model Trainer Module
   ========================================================================== */

// --- DATASETS MOCK DATA GENERATORS ---
function generateHousingData() {
  const points = [];
  // Price = 9 * Rooms - 25 + noise
  for (let i = 0; i < 40; i++) {
    const rooms = 4.5 + Math.random() * 3.5; // 4.5 to 8 rooms
    const basePrice = 9 * rooms - 25;
    const noise = (Math.random() - 0.5) * 8; // add noise
    const price = Math.max(5, basePrice + noise);
    points.push({ x: parseFloat(rooms.toFixed(2)), y: parseFloat(price.toFixed(2)) });
  }
  return points;
}

function generatePenguinData() {
  const points = [];
  // Class 0: Adelie (Shorter bills, lighter weight)
  for (let i = 0; i < 20; i++) {
    const bill = 33 + Math.random() * 8; // 33 to 41 mm
    const mass = 2800 + Math.random() * 1000; // 2800 to 3800 g
    points.push({ x: parseFloat(bill.toFixed(1)), y: parseFloat(mass.toFixed(0)), label: 0 });
  }
  // Class 1: Gentoo (Longer bills, heavier weight)
  for (let i = 0; i < 20; i++) {
    const bill = 43 + Math.random() * 9; // 43 to 52 mm
    const mass = 4500 + Math.random() * 1200; // 4500 to 5700 g
    points.push({ x: parseFloat(bill.toFixed(1)), y: parseFloat(mass.toFixed(0)), label: 1 });
  }
  return points;
}

// --- GLOBAL PLAYGROUND VARS ---
let activeDatasetName = "housing";
let activeData = [];
let chartInstance = null;
let trainingTimer = null;
let currentWeights = { b0: 0, b1: 0, b2: 0, b3: 0, b4: 0 }; // coefficients

// --- INITIALIZE VIEWS ---
document.addEventListener("DOMContentLoaded", () => {
  const datasetSelect = document.getElementById("dataset-select");
  const trainBtn = document.getElementById("train-model-btn");
  const resetBtn = document.getElementById("reset-playground-btn");
  const csvInput = document.getElementById("csv-file-input");

  // Slider controls listeners
  setupSliderListener("poly-degree", "poly-degree-val", (v) => `${v} (Degree)`);
  setupSliderListener("learning-rate", "learning-rate-val", (v) => v);
  setupSliderListener("epochs", "epochs-val", (v) => v);
  setupSliderListener("train-split", "train-split-val", (v) => `${v}% Train`);

  if (datasetSelect) {
    datasetSelect.addEventListener("change", (e) => {
      activeDatasetName = e.target.value;
      
      const customUpload = document.getElementById("custom-upload-container");
      if (activeDatasetName === "custom") {
        customUpload.classList.remove("hidden");
      } else {
        customUpload.classList.add("hidden");
        loadBuiltinDataset(activeDatasetName);
      }
    });
  }

  if (csvInput) {
    csvInput.addEventListener("change", handleCSVUpload);
  }

  if (trainBtn) {
    trainBtn.addEventListener("click", runModelTraining);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", resetModelPlayground);
  }

  // Load housing by default
  loadBuiltinDataset("housing");
});

function setupSliderListener(sliderId, labelId, formatFn) {
  const slider = document.getElementById(sliderId);
  const label = document.getElementById(labelId);
  if (slider && label) {
    slider.addEventListener("input", (e) => {
      label.textContent = formatFn(e.target.value);
    });
  }
}

// --- DATASET BINDER ---
function loadBuiltinDataset(name) {
  const isHousing = name === "housing";
  
  // Toggle degree visibility
  const degreeGroup = document.querySelector(".regression-only");
  if (degreeGroup) {
    if (isHousing) {
      degreeGroup.classList.remove("hidden");
    } else {
      degreeGroup.classList.add("hidden");
    }
  }

  // Set chart title
  const chartTitle = document.getElementById("chart-title");
  if (chartTitle) {
    chartTitle.textContent = isHousing 
      ? "Boston Housing: Price vs Average Rooms" 
      : "Palmer Penguins: Body Mass vs Bill Length";
  }

  // Load points
  activeData = isHousing ? generateHousingData() : generatePenguinData();
  
  // Render table & chart
  updatePreviewTable(isHousing);
  updateStatsSummary();
  initPlaygroundChart();
}

function updatePreviewTable(isRegression) {
  const table = document.getElementById("dataset-preview-table");
  if (!table) return;

  const thead = table.querySelector("thead");
  const tbody = table.querySelector("tbody");

  if (isRegression) {
    thead.innerHTML = `
      <tr>
        <th>Record ID</th>
        <th>Avg Rooms (RM)</th>
        <th>House Value ($k)</th>
      </tr>
    `;
    tbody.innerHTML = activeData.slice(0, 5).map((p, idx) => `
      <tr>
        <td>#${idx + 1}</td>
        <td>${p.x} RM</td>
        <td>$${p.y}k</td>
      </tr>
    `).join("");
  } else {
    thead.innerHTML = `
      <tr>
        <th>Record ID</th>
        <th>Bill Length (mm)</th>
        <th>Body Mass (g)</th>
        <th>Species Class</th>
      </tr>
    `;
    tbody.innerHTML = activeData.slice(0, 5).map((p, idx) => `
      <tr>
        <td>#${idx + 1}</td>
        <td>${p.x} mm</td>
        <td>${p.y} g</td>
        <td><span class="level-badge" style="background: ${p.label === 1 ? 'var(--accent-purple)' : 'var(--accent-cyan)'}; font-size: 0.7rem; padding: 3px 6px;">
          ${p.label === 1 ? 'Gentoo' : 'Adelie'}
        </span></td>
      </tr>
    `).join("");
  }
}

function updateStatsSummary() {
  const box = document.getElementById("summary-stats-box");
  if (!box) return;

  const xVals = activeData.map(p => p.x);
  const yVals = activeData.map(p => p.y);

  const meanX = xVals.reduce((a,b)=>a+b,0) / xVals.length;
  const meanY = yVals.reduce((a,b)=>a+b,0) / yVals.length;
  
  const minX = Math.min(...xVals);
  const maxX = Math.max(...xVals);
  const minY = Math.min(...yVals);
  const maxY = Math.max(...yVals);

  box.innerHTML = `
    <div class="summary-stat-cell">
      <span>Independent Feature (X) Range</span>
      <span>${minX.toFixed(1)} to ${maxX.toFixed(1)} (Mean: ${meanX.toFixed(1)})</span>
    </div>
    <div class="summary-stat-cell">
      <span>Dependent Metric (Y) Range</span>
      <span>${minY.toFixed(0)} to ${maxY.toFixed(0)} (Mean: ${meanY.toFixed(0)})</span>
    </div>
    <div class="summary-stat-cell">
      <span>Total Samples (N)</span>
      <span>${activeData.length} instances</span>
    </div>
  `;
}

// --- CUSTOM CSV UPLOADER ---
function handleCSVUpload(e) {
  const file = e.target.files[0];
  const label = document.getElementById("uploaded-file-name");
  if (!file) return;

  if (label) label.textContent = file.name;

  const reader = new FileReader();
  reader.onload = function(evt) {
    const text = evt.target.result;
    parseCSVText(text);
  };
  reader.readAsText(file);
}

function parseCSVText(text) {
  const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length < 2) {
    window.showToast("CSV file needs a header and at least 2 rows of data.", "error");
    return;
  }

  const header = lines[0].split(",").map(h => h.trim());
  
  // Find two numeric columns to plot
  let xColIdx = 0;
  let yColIdx = 1;
  
  const tempPoints = [];
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(",");
    const xVal = parseFloat(row[xColIdx]);
    const yVal = parseFloat(row[yColIdx]);
    
    if (!isNaN(xVal) && !isNaN(yVal)) {
      tempPoints.push({ x: xVal, y: yVal });
    }
  }

  if (tempPoints.length < 5) {
    window.showToast("Could not parse enough numeric points. Make sure columns 1 & 2 are numeric.", "error");
    return;
  }

  // Load custom data
  activeData = tempPoints;
  
  // Set headers
  const chartTitle = document.getElementById("chart-title");
  if (chartTitle) {
    chartTitle.textContent = `Custom Dataset: ${header[xColIdx]} vs ${header[yColIdx]}`;
  }

  updatePreviewTable(true);
  updateStatsSummary();
  initPlaygroundChart();
  window.showToast("Custom CSV parsed successfully!", "success");
}

// --- CHART RENDERING SYSTEM ---
function initPlaygroundChart() {
  const canvas = document.getElementById("playground-canvas");
  if (!canvas) return;

  if (chartInstance) {
    chartInstance.destroy();
  }

  const isHousing = (activeDatasetName === "housing" || activeDatasetName === "custom");
  const ctx = canvas.getContext("2d");

  // Chart layout config
  let datasets = [];

  if (isHousing) {
    // Regression plot: blue points + cyan regression line
    datasets = [
      {
        label: "Data Instances",
        data: activeData,
        backgroundColor: "rgba(0, 242, 254, 0.45)",
        borderColor: "var(--accent-cyan)",
        borderWidth: 1.5,
        pointRadius: 6,
        pointHoverRadius: 8,
        type: 'scatter'
      },
      {
        label: "Fitted Model Hypotheses",
        data: [], // populated during training
        type: 'line',
        borderColor: "var(--accent-purple)",
        borderWidth: 4,
        fill: false,
        pointRadius: 0,
        showLine: true
      }
    ];
  } else {
    // Classification plot: Adelie points + Gentoo points + purple classification split boundary
    const Adelie = activeData.filter(p => p.label === 0);
    const Gentoo = activeData.filter(p => p.label === 1);

    datasets = [
      {
        label: "Species Adelie (Class 0)",
        data: Adelie,
        backgroundColor: "rgba(0, 242, 254, 0.5)",
        borderColor: "var(--accent-cyan)",
        borderWidth: 1.5,
        pointRadius: 6,
        type: 'scatter'
      },
      {
        label: "Species Gentoo (Class 1)",
        data: Gentoo,
        backgroundColor: "rgba(157, 78, 221, 0.5)",
        borderColor: "var(--accent-purple)",
        borderWidth: 1.5,
        pointRadius: 6,
        type: 'scatter'
      },
      {
        label: "Decision Boundary Split",
        data: [], // decision line
        type: 'line',
        borderColor: "hsl(145, 80%, 48%)",
        borderWidth: 3,
        borderDash: [6, 6],
        fill: false,
        pointRadius: 0,
        showLine: true
      }
    ];
  }

  chartInstance = new Chart(ctx, {
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: "hsl(215, 20%, 65%)",
            font: { family: "Outfit", size: 12 }
          }
        }
      },
      scales: {
        x: {
          type: "linear",
          position: "bottom",
          grid: { color: "rgba(255, 255, 255, 0.05)" },
          ticks: { color: "hsl(215, 20%, 65%)" }
        },
        y: {
          grid: { color: "rgba(255, 255, 255, 0.05)" },
          ticks: { color: "hsl(215, 20%, 65%)" }
        }
      }
    }
  });
}

// --- MODEL TRAINING SIMULATOR (STEP-BY-STEP GRADIENT DESCENT) ---
function runModelTraining() {
  const trainBtn = document.getElementById("train-model-btn");
  const resetBtn = document.getElementById("reset-playground-btn");
  if (!trainBtn) return;

  // Get parameter settings
  const learningRate = parseFloat(document.getElementById("learning-rate").value);
  const totalEpochs = parseInt(document.getElementById("epochs").value);
  const trainSplit = parseInt(document.getElementById("train-split").value) / 100;
  
  let polyDegree = 1;
  const polyEl = document.getElementById("poly-degree");
  if (polyEl) polyDegree = parseInt(polyEl.value);

  // Disable button while training runs
  trainBtn.disabled = true;
  if (resetBtn) resetBtn.disabled = false;

  // Split datasets
  const n = activeData.length;
  const nTrain = Math.floor(n * trainSplit);
  
  // Shuffle points
  const shuffled = [...activeData].sort(() => Math.random() - 0.5);
  const trainSet = shuffled.slice(0, nTrain);
  const testSet = shuffled.slice(nTrain);

  const isRegression = (activeDatasetName === "housing" || activeDatasetName === "custom");

  // Initial weights setup
  currentWeights = { b0: 0.1, b1: 0.1, b2: 0.01, b3: 0.001, b4: 0.0001 };
  
  // In classification, fit parameters: w0 + w1 * X + w2 * Y = 0 => Y = -(w0 + w1*X) / w2
  // We can treat it as predicting label (Adelie=0, Gentoo=1) using X (bill length) and Y (body mass)
  // Standardize X, Y values to ensure gradient descent stability
  const xMean = mean(trainSet.map(p => p.x));
  const xStd = std(trainSet.map(p => p.x));
  const yMean = mean(trainSet.map(p => p.y));
  const yStd = std(trainSet.map(p => p.y));

  let epoch = 0;

  // Animation cycle loop
  function step() {
    if (epoch >= totalEpochs) {
      trainBtn.disabled = false;
      
      // Unlock Model Maker Achievement
      window.unlockBadge("modelMaker", "Model Maker");
      
      // Update global user metrics
      window.AppState.modelsTrained += 1;
      window.addXP(40); // 40 XP awarded for training a model!
      return;
    }

    epoch++;

    if (isRegression) {
      // Linear/Polynomial regression step
      trainRegressionStep(trainSet, learningRate, polyDegree);
      
      // Evaluate metrics
      const r2Val = calculateR2(testSet, polyDegree);
      const lossVal = calculateLossMSE(trainSet, polyDegree);
      
      // Render predictions on chart
      renderFitLine(polyDegree);

      // Print metrics
      document.getElementById("metric-epoch").textContent = `${epoch} / ${totalEpochs}`;
      document.getElementById("metric-loss").textContent = lossVal.toFixed(2);
      document.getElementById("metric-score-label").textContent = "R² Test Score:";
      document.getElementById("metric-score").textContent = r2Val.toFixed(3);
    } else {
      // Classification (Logistic Regression) step
      trainClassificationStep(trainSet, learningRate, xMean, xStd, yMean, yStd);
      
      // Evaluate metrics
      const acc = calculateClassificationAccuracy(testSet, xMean, xStd, yMean, yStd);
      const lossVal = calculateEntropyLoss(trainSet, xMean, xStd, yMean, yStd);
      
      // Draw border separator
      renderDecisionBoundary(xMean, xStd, yMean, yStd);

      document.getElementById("metric-epoch").textContent = `${epoch} / ${totalEpochs}`;
      document.getElementById("metric-loss").textContent = lossVal.toFixed(3);
      document.getElementById("metric-score-label").textContent = "Accuracy Score:";
      document.getElementById("metric-score").textContent = `${(acc * 100).toFixed(1)}%`;
    }

    // Update filling line
    const progressPercent = (epoch / totalEpochs) * 100;
    document.getElementById("training-progress-fill").style.width = `${progressPercent}%`;

    trainingTimer = requestAnimationFrame(step);
  }

  // Cancel any active animation
  if (trainingTimer) cancelAnimationFrame(trainingTimer);
  trainingTimer = requestAnimationFrame(step);
}

// --- REGRESSION GRADIENT ENGINE ---
function trainRegressionStep(trainData, lr, degree) {
  // Batch gradient descent steps
  let db0 = 0;
  let db1 = 0;
  let db2 = 0;
  let db3 = 0;
  let db4 = 0;
  
  const m = trainData.length;

  for (let i = 0; i < m; i++) {
    const x = trainData[i].x;
    const y = trainData[i].y;
    
    // Prediction hypothesis
    let pred = currentWeights.b0 + currentWeights.b1 * x;
    if (degree >= 2) pred += currentWeights.b2 * Math.pow(x, 2);
    if (degree >= 3) pred += currentWeights.b3 * Math.pow(x, 3);
    if (degree >= 4) pred += currentWeights.b4 * Math.pow(x, 4);

    const diff = pred - y;
    
    db0 += diff;
    db1 += diff * x;
    if (degree >= 2) db2 += diff * Math.pow(x, 2);
    if (degree >= 3) db3 += diff * Math.pow(x, 3);
    if (degree >= 4) db4 += diff * Math.pow(x, 4);
  }

  // Adjust coefficients
  currentWeights.b0 -= (lr / m) * db0;
  currentWeights.b1 -= (lr * 0.01 / m) * db1; // scaled scaling rate to stabilize calculations
  if (degree >= 2) currentWeights.b2 -= (lr * 0.0001 / m) * db2;
  if (degree >= 3) currentWeights.b3 -= (lr * 0.000001 / m) * db3;
  if (degree >= 4) currentWeights.b4 -= (lr * 0.00000001 / m) * db4;
}

function renderFitLine(degree) {
  if (!chartInstance) return;

  const minX = Math.min(...activeData.map(p => p.x));
  const maxX = Math.max(...activeData.map(p => p.x));
  
  const linePoints = [];
  const steps = 30;
  
  for (let i = 0; i <= steps; i++) {
    const x = minX + (i / steps) * (maxX - minX);
    let y = currentWeights.b0 + currentWeights.b1 * x;
    if (degree >= 2) y += currentWeights.b2 * Math.pow(x, 2);
    if (degree >= 3) y += currentWeights.b3 * Math.pow(x, 3);
    if (degree >= 4) y += currentWeights.b4 * Math.pow(x, 4);

    linePoints.push({ x: parseFloat(x.toFixed(2)), y: parseFloat(y.toFixed(2)) });
  }

  chartInstance.data.datasets[1].data = linePoints;
  chartInstance.update('none'); // quiet update
}

// --- CLASSIFICATION LOGISTIC ENGINE ---
function trainClassificationStep(trainData, lr, mx, sx, my, sy) {
  let dw0 = 0; // bias
  let dw1 = 0; // weight x (Bill length)
  let dw2 = 0; // weight y (Body mass)

  const m = trainData.length;

  for (let i = 0; i < m; i++) {
    // Standardize input features to prevent gradient overflow/underflow
    const x = (trainData[i].x - mx) / sx;
    const y = (trainData[i].y - my) / sy;
    const label = trainData[i].label;

    // Logistic function sigmoid(w0 + w1*X + w2*Y)
    const z = currentWeights.b0 + currentWeights.b1 * x + currentWeights.b2 * y;
    const h = 1 / (1 + Math.exp(-z));

    const diff = h - label;

    dw0 += diff;
    dw1 += diff * x;
    dw2 += diff * y;
  }

  // Update logistics parameters
  currentWeights.b0 -= (lr / m) * dw0;
  currentWeights.b1 -= (lr / m) * dw1;
  currentWeights.b2 -= (lr / m) * dw2;
}

function renderDecisionBoundary(mx, sx, my, sy) {
  if (!chartInstance) return;

  const minX = Math.min(...activeData.map(p => p.x)) - 1;
  const maxX = Math.max(...activeData.map(p => p.x)) + 1;

  // Boundary is where: w0 + w1*X_norm + w2*Y_norm = 0
  // => Y_norm = -(w0 + w1*X_norm) / w2
  // => ((Y - my) / sy) = -(w0 + w1 * ((X - mx) / sx)) / w2
  // => Y = my + sy * (-(w0 + w1 * ((X - mx) / sx)) / w2)
  const linePoints = [];
  const w0 = currentWeights.b0;
  const w1 = currentWeights.b1;
  const w2 = currentWeights.b2;

  if (Math.abs(w2) > 0.0001) {
    const yVal = (x) => {
      const xNorm = (x - mx) / sx;
      const yNorm = -(w0 + w1 * xNorm) / w2;
      return my + yNorm * sy;
    };

    linePoints.push({ x: minX, y: yVal(minX) });
    linePoints.push({ x: maxX, y: yVal(maxX) });
  }

  // Classification split line is dataset index [2]
  chartInstance.data.datasets[2].data = linePoints;
  chartInstance.update('none');
}

// --- EVALUATION METRICS HELPERS ---
function calculateLossMSE(dataset, degree) {
  let totalError = 0;
  const m = dataset.length;

  for (let i = 0; i < m; i++) {
    const x = dataset[i].x;
    const y = dataset[i].y;
    let pred = currentWeights.b0 + currentWeights.b1 * x;
    if (degree >= 2) pred += currentWeights.b2 * Math.pow(x, 2);
    if (degree >= 3) pred += currentWeights.b3 * Math.pow(x, 3);
    if (degree >= 4) pred += currentWeights.b4 * Math.pow(x, 4);

    totalError += Math.pow(pred - y, 2);
  }
  return totalError / m;
}

function calculateR2(testSet, degree) {
  const yValues = testSet.map(p => p.y);
  const yMean = yValues.reduce((a, b) => a + b, 0) / testSet.length;
  
  let totalSumOfSquares = 0;
  let residualSumOfSquares = 0;

  for (let i = 0; i < testSet.length; i++) {
    const x = testSet[i].x;
    const y = testSet[i].y;
    
    let pred = currentWeights.b0 + currentWeights.b1 * x;
    if (degree >= 2) pred += currentWeights.b2 * Math.pow(x, 2);
    if (degree >= 3) pred += currentWeights.b3 * Math.pow(x, 3);
    if (degree >= 4) pred += currentWeights.b4 * Math.pow(x, 4);

    totalSumOfSquares += Math.pow(y - yMean, 2);
    residualSumOfSquares += Math.pow(y - pred, 2);
  }

  if (totalSumOfSquares === 0) return 0;
  return 1 - (residualSumOfSquares / totalSumOfSquares);
}

function calculateEntropyLoss(dataset, mx, sx, my, sy) {
  let totalLoss = 0;
  const m = dataset.length;

  for (let i = 0; i < m; i++) {
    const x = (dataset[i].x - mx) / sx;
    const y = (dataset[i].y - my) / sy;
    const label = dataset[i].label;

    const z = currentWeights.b0 + currentWeights.b1 * x + currentWeights.b2 * y;
    const h = 1 / (1 + Math.exp(-z));
    
    // binary cross entropy
    const epsilon = 1e-15; // prevent log(0)
    const pred = Math.max(epsilon, Math.min(1 - epsilon, h));
    
    totalLoss += -(label * Math.log(pred) + (1 - label) * Math.log(1 - pred));
  }
  return totalLoss / m;
}

function calculateClassificationAccuracy(testSet, mx, sx, my, sy) {
  let correct = 0;
  const m = testSet.length;

  for (let i = 0; i < m; i++) {
    const x = (testSet[i].x - mx) / sx;
    const y = (testSet[i].y - my) / sy;
    const label = testSet[i].label;

    const z = currentWeights.b0 + currentWeights.b1 * x + currentWeights.b2 * y;
    const h = 1 / (1 + Math.exp(-z));

    const predictionClass = h >= 0.5 ? 1 : 0;
    if (predictionClass === label) {
      correct++;
    }
  }
  return m === 0 ? 0 : correct / m;
}

// --- BASIC MATH ASSISTANTS ---
function mean(arr) { return arr.reduce((a,b)=>a+b,0) / arr.length; }
function std(arr) {
  const m = mean(arr);
  return Math.sqrt(arr.reduce((v,x) => v + Math.pow(x-m,2),0) / arr.length);
}

// --- RESET SYSTEM PANEL ---
function resetModelPlayground() {
  if (trainingTimer) cancelAnimationFrame(trainingTimer);
  
  const trainBtn = document.getElementById("train-model-btn");
  const resetBtn = document.getElementById("reset-playground-btn");

  if (trainBtn) trainBtn.disabled = false;
  if (resetBtn) resetBtn.disabled = true;

  // Clear metric numbers
  document.getElementById("metric-epoch").textContent = "0 / 0";
  document.getElementById("metric-loss").textContent = "-";
  document.getElementById("metric-score").textContent = "-";
  document.getElementById("training-progress-fill").style.width = "0%";

  loadBuiltinDataset(activeDatasetName);
  window.showToast("Model Playground Reset Successful.", "info");
}

// Make globally accessible
window.initPlaygroundChart = initPlaygroundChart;
