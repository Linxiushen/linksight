(function () {
  "use strict";

  if (!location.search) return;

  function preserveLink(link) {
    const raw = link.getAttribute("href") || "";
    if (!raw || raw.startsWith("#") || /^[a-z]+:/i.test(raw) || raw.startsWith("//")) return;
    const target = new URL(raw, location.href);
    if (target.origin !== location.origin || target.search) return;
    target.search = location.search;
    link.href = target.href;
  }

  function preserveRuntimeQuery(root) {
    const links = root.querySelectorAll ? Array.from(root.querySelectorAll("a[href]")) : [];
    if (root.matches?.("a[href]")) links.unshift(root);
    links.forEach(preserveLink);
  }

  function start() {
    preserveRuntimeQuery(document);
    ["pointerdown", "mousedown", "click", "auxclick", "contextmenu"].forEach((eventName) => {
      document.addEventListener(eventName, (event) => {
        const link = event.target.closest?.("a[href]");
        if (link) preserveLink(link);
      }, true);
    });
    if (typeof MutationObserver !== "undefined") {
      new MutationObserver((records) => {
        records.forEach((record) => record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) preserveRuntimeQuery(node);
        }));
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
