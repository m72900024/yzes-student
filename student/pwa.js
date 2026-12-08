(() => {
  "use strict";
  const status = document.querySelector("#connection-status");
  const updateConnection = () => { status.hidden = navigator.onLine; };
  updateConnection();
  window.addEventListener("online", updateConnection);
  window.addEventListener("offline", updateConnection);
  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" })
        .then(() => navigator.serviceWorker.ready)
        .then(() => console.info("Student PWA: offline shell ready"))
        .catch(() => console.warn("Student PWA offline cache unavailable; online portal remains usable"));
    });
  }
})();
