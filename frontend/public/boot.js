// Runs before the first paint, so the page never flashes in the wrong theme or direction.
(function () {
  var root = document.documentElement;
  var read = function (key) {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  var theme = read("m3ak.theme");
  if (theme === "dark" || (theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)) root.classList.add("dark");
  var inPath = /^\/(ar|fr|en)(?=\/|$)/.exec(location.pathname);
  var lang = inPath ? inPath[1] : read("m3ak.language");
  if (lang === "fr" || lang === "ar") root.lang = lang;
  if (lang === "ar") root.dir = "rtl";
  // Left by M3ak 1.x: a local copy of the profile, medical details included.
  try { localStorage.removeItem("m3ak.session"); } catch { /* storage blocked */ }
})();
