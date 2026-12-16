(function () {
  var FLAG_KEY = "install-cta-top";
  var heroTest = document.getElementById("hero-cta");
  var heroControl = document.getElementById("hero-cta-control");

  function applyVariant(variant) {
    var isTest = variant === "test";
    if (heroTest) {
      heroTest.classList.toggle("hidden", !isTest);
    }
    if (heroControl) {
      heroControl.classList.toggle("hidden", isTest);
    }
  }

  function currentVariant() {
    if (window.posthog && typeof window.posthog.getFeatureFlag === "function") {
      return window.posthog.getFeatureFlag(FLAG_KEY) || "control";
    }
    return "control";
  }

  if (window.posthog && typeof window.posthog.onFeatureFlags === "function") {
    window.posthog.onFeatureFlags(function () {
      applyVariant(currentVariant());
    });
  }

  document.querySelectorAll("[data-cta-placement]").forEach(function (el) {
    el.addEventListener("click", function () {
      var placement = el.getAttribute("data-cta-placement") || "unknown";
      if (window.posthog && typeof window.posthog.capture === "function") {
        window.posthog.capture("install_cta_clicked", {
          placement: placement,
          flag_variant: currentVariant()
        });
      }
    });
  });

  // Track 10-second engagement to measure the bounce guardrail cleanly.
  setTimeout(function () {
    if (window.posthog && typeof window.posthog.capture === "function") {
      window.posthog.capture("visitor_engaged_10s", {
        flag_variant: currentVariant()
      });
    }
  }, 10000);
})();
