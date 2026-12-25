(function () {
  "use strict";
  var themeStorageKey = "tjpbstudy-theme-v2";
  var planStorageKey = "tjpbstudy-plan-25d-v1";
  var metaStorageKey = "tjpbstudy-metas-v1";

  function readJson(key, fallback) {
    try { var value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch (error) { return fallback; }
  }
  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (error) { return false; }
  }

  var initialTheme = "dark";
  try {
    var savedTheme = localStorage.getItem(themeStorageKey);
    if (savedTheme === "light" || savedTheme === "dark") initialTheme = savedTheme;
  } catch (error) { /* The dark default works without storage. */ }
  document.documentElement.setAttribute("data-theme", initialTheme);

  window.syncThemeToggle = function () {
    var button = document.getElementById("btn-theme-toggle");
    if (!button) return;
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    button.setAttribute("aria-pressed", String(isDark));
    button.setAttribute("aria-label", isDark ? "Ativar tema claro" : "Ativar tema escuro");
    button.textContent = isDark ? "Tema claro" : "Tema noturno";
  };
  window.toggleTheme = function () {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    var nextTheme = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    try { localStorage.setItem(themeStorageKey, nextTheme); } catch (error) { /* Storage optional. */ }
    window.syncThemeToggle();
    if (typeof window.renderEditalChart === "function") window.renderEditalChart();
  };

  function initMetaCalculator() {
    var panel = document.getElementById("metas-calculator");
    if (!panel) return;
    var general = document.getElementById("meta-general");
    var specific = document.getElementById("meta-ti");
    var essay = document.getElementById("meta-disc");
    var modality = document.getElementById("meta-modality");
    if (!general || !specific || !essay || !modality) return;
    var saved = readJson(metaStorageKey, {});
    if (saved.general !== undefined) general.value = saved.general;
    if (saved.specific !== undefined) specific.value = saved.specific;
    if (saved.essay !== undefined) essay.value = saved.essay;
    if (saved.modality === "ampla" || saved.modality === "reservadas") modality.value = saved.modality;

    function calculate(save) {
      var generalScore = Math.max(0, Math.min(20, Number(general.value) || 0));
      var specificScore = Math.max(0, Math.min(40, Number(specific.value) || 0));
      var essayScore = Math.max(0, Math.min(40, Number(essay.value) || 0));
      var reserved = modality.value === "reservadas";
      var objective = generalScore + specificScore;
      var objectiveMinimum = reserved ? 29 : 36;
      var objectiveMinimumLabel = reserved ? "28,8 pontos teóricos; 29 acertos na prática" : "36/60 pontos";
      var essayMinimum = reserved ? 19.2 : 24;
      var essayMinimumLabel = reserved ? "19,2" : "24";
      var total = objective + essayScore;
      document.getElementById("meta-general-value").textContent = generalScore + " / 20";
      document.getElementById("meta-ti-value").textContent = specificScore + " / 40";
      document.getElementById("meta-disc-value").textContent = essayScore + " / 40";
      document.getElementById("meta-obj-total").textContent = objective + " / 60";
      document.getElementById("meta-disc-total").textContent = essayScore + " / 40";
      document.getElementById("meta-final-total").textContent = total + " / 100";
      var objectiveStatus = document.getElementById("meta-obj-status");
      var essayStatus = document.getElementById("meta-disc-status");
      objectiveStatus.textContent = objective >= objectiveMinimum
        ? "Piso da objetiva atingido (" + objectiveMinimumLabel + ")"
        : "Abaixo do piso da objetiva (" + objectiveMinimumLabel + ")";
      objectiveStatus.className = objective >= objectiveMinimum ? "tag tag-green" : "tag tag-red";
      essayStatus.textContent = essayScore >= essayMinimum
        ? "Piso da discursiva atingido (" + essayMinimumLabel + "/40)"
        : "Abaixo do piso da discursiva (" + essayMinimumLabel + "/40)";
      essayStatus.className = essayScore >= essayMinimum ? "tag tag-green" : "tag tag-red";
      document.getElementById("meta-advice").textContent = objective >= objectiveMinimum && essayScore >= essayMinimum
        ? "Os pisos das duas etapas foram atingidos na projeção. A classificação depende da soma, das regras do edital e dos demais critérios aplicáveis."
        : "Use a projeção para planejar revisões. A nota mínima da discursiva continua valendo também para as vagas reservadas.";
      if (save) writeJson(metaStorageKey, {
        general: generalScore, specific: specificScore, essay: essayScore, modality: modality.value
      });
    }
    [general, specific, essay, modality].forEach(function (input) {
      input.addEventListener("input", function () { calculate(true); });
      input.addEventListener("change", function () { calculate(true); });
    });
    var goalButton = document.getElementById("apply-personal-goal");
    if (goalButton) goalButton.addEventListener("click", function () {
      general.value = 16; specific.value = 34; essay.value = 40; calculate(true);
    });
    calculate(false);
  }

  function initPlanChecklist() {
    var checks = Array.prototype.slice.call(document.querySelectorAll("[data-plan-key]"));
    if (!checks.length) return;
    var state = readJson(planStorageKey, {});
    var progress = document.getElementById("plan-progress");
    function updateProgress(save) {
      var done = 0;
      var nextState = {};
      checks.forEach(function (check) {
        var key = check.getAttribute("data-plan-key");
        nextState[key] = check.checked;
        if (check.checked) done += 1;
      });
      if (progress) progress.textContent = done + " de " + checks.length + " dias marcados";
      if (save) writeJson(planStorageKey, nextState);
    }
    checks.forEach(function (check) {
      check.checked = state[check.getAttribute("data-plan-key")] === true;
      check.addEventListener("change", function () { updateProgress(true); });
    });
    var clearButton = document.getElementById("clear-plan-progress");
    if (clearButton) clearButton.addEventListener("click", function () {
      checks.forEach(function (check) { check.checked = false; });
      updateProgress(true);
    });
    updateProgress(false);
  }

  document.addEventListener("DOMContentLoaded", function () {
    window.syncThemeToggle();
    var themeButton = document.getElementById("btn-theme-toggle");
    if (themeButton) themeButton.addEventListener("click", window.toggleTheme);
    initMetaCalculator();
    initPlanChecklist();
  });
})();
