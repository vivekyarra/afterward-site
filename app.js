(function () {
  var FLAG_KEY = "install-cta-top";
  var posthog = window.posthog;
  if (!posthog || typeof posthog.capture !== "function") return;

  var heroTest = document.getElementById("hero-cta");
  var heroControl = document.getElementById("hero-cta-control");
  var started = false;

  // Returns "control", "test", or undefined while the experiment is off.
  function variant() {
    var value = window.posthog.getFeatureFlag(FLAG_KEY);
    return value === "control" || value === "test" ? value : undefined;
  }

  // The page view is sent only after the flag is known, so every visitor is
  // counted in the group whose page they actually saw.
  window.posthog.onFeatureFlags(function () {
    var isTest = variant() === "test";
    heroTest.classList.toggle("hidden", !isTest);
    heroControl.classList.toggle("hidden", isTest);
    if (started) return;
    started = true;
    window.posthog.capture("$pageview");
    // Guardrail: share of visitors who stay at least 10 seconds.
    setTimeout(function () {
      window.posthog.capture("visitor_engaged_10s");
    }, 10000);
  });

  // Both versions link to the same install guide, so a click means the same
  // thing in both groups.
  document.querySelectorAll("[data-cta-placement]").forEach(function (el) {
    el.addEventListener("click", function () {
      window.posthog.capture("install_cta_clicked", {
        placement: el.getAttribute("data-cta-placement"),
      });
    });
  });
})();
