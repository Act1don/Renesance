/**
 * Smooth navigation: same-site links and GET forms swap only <main>, so the
 * player bar (and the playing audio) is never reloaded.
 */
(() => {
  "use strict";

  const PASS_THROUGH = /^\/(admin|logout|media|static)\//;
  const scriptKey = (root) =>
    [...root.querySelectorAll("script[src]")].map((s) => s.getAttribute("src")).join("|");

  async function go(url, push = true) {
    try {
      const response = await fetch(url, { headers: { "X-Requested-With": "fetch" } });
      const type = response.headers.get("content-type") || "";
      if (!response.ok || !type.includes("text/html")) throw new Error("not a page");

      const doc = new DOMParser().parseFromString(await response.text(), "text/html");
      const next = doc.querySelector(".main-content");
      // A page that needs different scripts (e.g. the upload page) gets a full load.
      if (!next || scriptKey(doc) !== scriptKey(document)) throw new Error("full load");

      document.title = doc.title;
      document.querySelector(".main-content").replaceWith(next);
      if (push) {
        history.pushState({}, "", response.url);
        scrollTo(0, 0);
      }
      const search = document.querySelector(".top-search input");
      if (search) search.value = new URL(location.href).searchParams.get("q") || "";
      document.dispatchEvent(new Event("resonance:navigated"));
    } catch (error) {
      location.href = url;
    }
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || link.target || link.hasAttribute("download")) return;
    if (PASS_THROUGH.test(url.pathname) || (url.hash && url.pathname === location.pathname)) return;
    event.preventDefault();
    go(url.href);
  });

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if ((form.method || "get").toLowerCase() !== "get" || form.hidden) return;
    const url = new URL(form.action || location.href, location.href);
    if (url.origin !== location.origin) return;
    url.search = new URLSearchParams(new FormData(form)).toString();
    event.preventDefault();
    go(url.href);
  });

  addEventListener("popstate", () => go(location.href, false));
})();
