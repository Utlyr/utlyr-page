/* 阅读辅助：阅读时长与进度条（兼容 Material 的即时导航） */
(function () {
  "use strict";

  if (window.__utlyrReading) return;
  window.__utlyrReading = true;

  var bar = null;
  var fill = null;

  function ensureBar() {
    if (bar) return;
    bar = document.createElement("div");
    bar.className = "read-progress";
    bar.setAttribute("aria-hidden", "true");

    fill = document.createElement("span");
    fill.className = "read-progress__fill";
    bar.appendChild(fill);
    document.body.appendChild(bar);
  }

  function updateProgress() {
    ensureBar();

    var content = document.querySelector(".md-content__inner");
    var isHome = document.querySelector(".home");
    if (!content || isHome) {
      bar.classList.remove("is-active");
      return;
    }

    var max =
      document.documentElement.scrollHeight - window.innerHeight;

    if (max <= 0) {
      bar.classList.remove("is-active");
      return;
    }

    var ratio = Math.min(1, Math.max(0, window.scrollY / max));
    fill.style.transform = "scaleX(" + ratio + ")";
    bar.classList.toggle("is-active", ratio > 0.005 && ratio < 0.995);
  }

  var ticking = false;
  window.addEventListener(
    "scroll",
    function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        updateProgress();
        ticking = false;
      });
    },
    { passive: true }
  );

  window.addEventListener("resize", updateProgress, { passive: true });

  function addReadingTime() {
    var content = document.querySelector(".md-content__inner");
    if (!content || content.querySelector(".home")) return;

    var h1 = content.querySelector("h1");
    if (!h1) return;

    var next = h1.nextElementSibling;
    if (next && next.classList.contains("article-meta")) return;

    var text = content.innerText || "";
    var cjk = (text.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length;
    var latin = (
      text
        .replace(/[\u3400-\u9fff\uf900-\ufaff]/g, " ")
        .match(/[A-Za-z0-9]+/g) || []
    ).length;

    var minutes = Math.max(1, Math.ceil(cjk / 420 + latin / 220));

    var meta = document.createElement("div");
    meta.className = "article-meta";
    meta.innerHTML =
      '<span class="article-meta__time">阅读约 ' +
      minutes +
      " 分钟</span><span>·</span><span>学习笔记</span>";

    h1.insertAdjacentElement("afterend", meta);
  }

  function init() {
    addReadingTime();
    updateProgress();
  }

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
