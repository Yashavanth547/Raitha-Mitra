(() => {
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  const dropzoneEmpty = document.getElementById("dropzone-empty");
  const previewWrap = document.getElementById("preview-wrap");
  const previewImg = document.getElementById("preview-img");
  const previewName = document.getElementById("preview-name");
  const clearBtn = document.getElementById("clear-btn");
  const analyzeBtn = document.getElementById("analyze-btn");

  const cropCards = document.querySelectorAll(".crop-card");
  let selectedCrop = "all";
  let selectedFile = null;

  const stateIdle = document.getElementById("state-idle");
  const stateLoading = document.getElementById("state-loading");
  const stateError = document.getElementById("state-error");
  const stateResult = document.getElementById("state-result");

  function showState(target) {
    [stateIdle, stateLoading, stateError, stateResult].forEach((el) => el.classList.add("hidden"));
    target.classList.remove("hidden");
  }

  cropCards.forEach((card) => {
    card.addEventListener("click", () => {
      cropCards.forEach((c) => {
        c.classList.remove("selected");
        c.setAttribute("aria-pressed", "false");
      });
      card.classList.add("selected");
      card.setAttribute("aria-pressed", "true");
      selectedCrop = card.dataset.cropId || "all";
    });
  });

  function setFile(file) {
    if (!file) return;
    selectedFile = file;
    const reader = new FileReader();
    reader.onload = (ev) => {
      previewImg.src = ev.target.result;
      previewName.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
      dropzoneEmpty.classList.add("hidden");
      previewWrap.classList.remove("hidden");
      analyzeBtn.disabled = false;
    };
    reader.readAsDataURL(file);
  }

  function resetUpload() {
    selectedFile = null;
    fileInput.value = "";
    previewImg.removeAttribute("src");
    previewWrap.classList.add("hidden");
    dropzoneEmpty.classList.remove("hidden");
    analyzeBtn.disabled = true;
    showState(stateIdle);
  }

  dropzone.addEventListener("click", (e) => {
    if (e.target === clearBtn) return;
    fileInput.click();
  });

  dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", () => {
    if (fileInput.files && fileInput.files[0]) {
      setFile(fileInput.files[0]);
    }
  });

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("dragover");
  });

  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  });

  clearBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    resetUpload();
  });

  function populateList(el, items) {
    el.innerHTML = "";
    items.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      el.appendChild(li);
    });
  }

  analyzeBtn.addEventListener("click", async () => {
    if (!selectedFile) return;

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = window.RAITHA_I18N.analyzing;
    showState(stateLoading);

    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("crop", selectedCrop);

    try {
      const response = await fetch("/predict", {
        method: "POST",
        body: formData,
      });
      const payload = await response.json();

      if (!response.ok) {
        document.getElementById("error-status").textContent = `HTTP ${response.status}`;
        document.getElementById("error-message").textContent = payload.error || "Prediction failed.";
        const details = [];
        if (payload.gatekeeper_leaf_score !== undefined) {
          details.push(`${window.RAITHA_I18N.gatekeeperScore}: ${(payload.gatekeeper_leaf_score * 100).toFixed(1)}%`);
        }
        if (payload.detected_category) {
          details.push(`${window.RAITHA_I18N.detectedOther}: ${payload.detected_category}`);
        }
        document.getElementById("error-detail").textContent = details.join(" · ");
        showState(stateError);
        return;
      }

      const pred = payload.prediction;
      const severityText = pred.is_healthy
        ? window.RAITHA_I18N.healthyLabel
        : `${window.RAITHA_I18N.severityPrefix}: ${pred.severity}`;

      document.getElementById("result-meta").textContent = `${pred.crop} · ${severityText} · ${window.RAITHA_I18N.gatekeeperScore} ${(payload.gatekeeper_leaf_score * 100).toFixed(0)}%`;
      document.getElementById("result-disease").textContent = pred.disease_name;
      document.getElementById("result-pathogen").textContent = pred.pathogen;
      document.getElementById("result-confidence").textContent = `${(pred.confidence * 100).toFixed(1)}%`;
      document.getElementById("result-summary").textContent = pred.summary;

      populateList(document.getElementById("result-symptoms"), pred.symptoms);
      populateList(document.getElementById("result-treatments"), pred.organic_treatments);
      populateList(document.getElementById("result-prevention"), pred.prevention);

      const altContainer = document.getElementById("result-alternatives");
      altContainer.innerHTML = "";
      payload.alternatives.forEach((alt) => {
        const pct = (alt.confidence * 100).toFixed(1);
        const row = document.createElement("div");
        row.className = "prob-row";
        row.innerHTML = `
          <div class="prob-head">
            <span>${alt.disease_name}</span>
            <span class="tabular">${pct}%</span>
          </div>
          <div class="prob-track">
            <div class="prob-fill" style="width: ${pct}%"></div>
          </div>
        `;
        altContainer.appendChild(row);
      });

      showState(stateResult);
    } catch (err) {
      document.getElementById("error-status").textContent = "NETWORK";
      document.getElementById("error-message").textContent = err.message || "Request failed.";
      document.getElementById("error-detail").textContent = "";
      showState(stateError);
    } finally {
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = window.RAITHA_I18N.analyze;
    }
  });
})();
