(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const elements = {
    accel: $("#accel-value"),
    accelMeter: $("#accel-meter"),
    rotation: $("#rotation-value"),
    rotationMeter: $("#rotation-meter"),
    status: $("#sensor-status-text"),
    card: $("#response-card"),
    icon: $("#response-icon"),
    kicker: $("#response-kicker"),
    title: $("#response-title"),
    description: $("#response-description"),
    responseStep: $("#response-step"),
    countdownWrap: $("#countdown-wrap"),
    countdownValue: $("#countdown-value"),
    countdownBar: $("#countdown-bar"),
    alertPreview: $("#alert-preview"),
    alertMessage: $("#alert-message"),
    responseActions: $("#response-actions"),
    simTime: $("#sim-time")
  };
  const timers = { clock: null, motion: null, countdown: null };
  let secondsLeft = 12;
  let state = "idle";

  const updateMetrics = (accel, rotation) => {
    elements.accel.textContent = accel.toFixed(2);
    elements.rotation.textContent = rotation.toFixed(1);
    elements.accelMeter.style.width = `${Math.min(accel / 5 * 100, 100)}%`;
    elements.rotationMeter.style.width = `${Math.min(rotation / 120 * 100, 100)}%`;
  };

  const setFlow = (active) => {
    const order = ["detect", "check", "notify"];
    const activeIndex = order.indexOf(active);
    $$(".flow-step").forEach((step, index) => {
      step.classList.toggle("is-current", index === activeIndex);
      step.classList.toggle("is-done", index < activeIndex || active === "done");
    });
    elements.responseStep.textContent = active === "done" ? "COMPLETE" : active.toUpperCase();
  };

  const showResponse = ({ kind = "normal", icon = "⌁", kicker, title, description }) => {
    elements.card.classList.toggle("is-warning", kind === "warning");
    elements.card.classList.toggle("is-danger", kind === "danger");
    elements.icon.textContent = icon;
    elements.kicker.textContent = kicker;
    elements.title.textContent = title;
    elements.description.textContent = description;
  };

  const stopCountdown = () => {
    clearInterval(timers.countdown);
    timers.countdown = null;
    elements.countdownWrap.hidden = true;
    elements.responseActions.hidden = true;
  };

  const finishAsFalseAlarm = () => {
    if (state !== "countdown") return;
    clearInterval(timers.countdown);
    state = "cancelled";
    stopCountdown();
    elements.alertPreview.hidden = true;
    elements.status.textContent = "Rider cancelled the sample alert";
    showResponse({
      icon: "✓", kicker: "CANCELLED LOCALLY", title: "Rider confirmed they're okay",
      description: "No message was sent. This confirmation is part of the browser simulation."
    });
    setFlow("done");
  };

  const finishAsConfirmed = () => {
    if (state !== "countdown") return;
    clearInterval(timers.countdown);
    state = "confirmed";
    stopCountdown();
    elements.alertMessage.textContent = "SIMULATION ONLY — emergency contact preview with simulated coordinates 37.7749° N, 122.4194° W. Nothing was sent.";
    elements.alertPreview.hidden = false;
    elements.status.textContent = "Emergency confirmed in simulation";
    showResponse({
      kind: "danger", icon: "!", kicker: "LOCAL PREVIEW · NOT SENT", title: "Emergency confirmation recorded",
      description: "A real app could now offer to contact a trusted person. No contact or emergency service was reached."
    });
    setFlow("done");
  };

  const startCountdown = (scenario) => {
    clearInterval(timers.motion);
    clearInterval(timers.countdown);
    state = "countdown";
    secondsLeft = 12;
    elements.countdownValue.textContent = secondsLeft;
    elements.countdownBar.style.transition = "none";
    elements.countdownBar.style.width = "100%";
    requestAnimationFrame(() => {
      elements.countdownBar.style.transition = "width 1s linear";
    });
    elements.countdownWrap.hidden = false;
    elements.responseActions.hidden = false;
    elements.alertPreview.hidden = true;
    elements.alertMessage.textContent = scenario === "impact"
      ? "Possible hard impact detected. Rider check-in requested. No message will be sent by this demo."
      : "Unusual helmet rotation detected. Rider check-in requested. No message will be sent by this demo.";
    elements.alertPreview.hidden = false;
    elements.status.textContent = "Possible event — waiting for rider";
    showResponse({
      kind: "warning", icon: "!", kicker: "POSSIBLE EVENT · SIMULATED", title: "Are you okay?",
      description: "A 12-second check-in is running. Cancel if this was not an accident."
    });
    setFlow("check");
    timers.countdown = setInterval(() => {
      secondsLeft -= 1;
      elements.countdownValue.textContent = secondsLeft;
      elements.countdownBar.style.width = `${secondsLeft / 12 * 100}%`;
      if (secondsLeft <= 0) finishAsConfirmed();
    }, 1000);
  };

  const runScenario = (scenario) => {
    if (state === "countdown" || state === "event") return;
    clearInterval(timers.motion);
    state = "event";
    elements.alertPreview.hidden = true;
    elements.countdownWrap.hidden = true;
    elements.responseActions.hidden = true;
    if (scenario === "impact") {
      updateMetrics(4.25, 18.6);
      elements.status.textContent = "Impact threshold exceeded — sample event";
      showResponse({
        kind: "warning", icon: "↯", kicker: "IMPACT EVENT · SIMULATED", title: "Strong acceleration spike",
        description: "Sample reading: 4.25 g. A real device would need calibrated thresholds and testing."
      });
    } else {
      updateMetrics(1.34, 91.8);
      elements.status.textContent = "Rotation threshold exceeded — sample event";
      showResponse({
        kind: "warning", icon: "⟳", kicker: "ROTATION EVENT · SIMULATED", title: "Unusual orientation change",
        description: "Sample reading: 91.8°. A real device would validate duration and context."
      });
    }
    setFlow("detect");
    window.setTimeout(() => {
      if (state === "event") startCountdown(scenario);
    }, 850);
  };

  const reset = () => {
    clearInterval(timers.countdown);
    clearInterval(timers.motion);
    state = "idle";
    stopCountdown();
    elements.alertPreview.hidden = true;
    elements.status.textContent = "Motion within sample range";
    updateMetrics(.98, 2.4);
    showResponse({
      icon: "⌁", kicker: "SYSTEM READY", title: "Rider status is clear",
      description: "Choose a scenario to see how an event could move through the system."
    });
    setFlow("detect");
    timers.motion = window.setInterval(() => {
      if (state !== "idle") return;
      updateMetrics(.8 + Math.random() * .42, Math.random() * 5.2);
    }, 1150);
  };

  $$("[data-scenario]").forEach((button) => {
    button.addEventListener("click", () => runScenario(button.dataset.scenario));
  });
  $("#cancel-event").addEventListener("click", finishAsFalseAlarm);
  $("#confirm-event").addEventListener("click", finishAsConfirmed);
  $("#reset-sim").addEventListener("click", reset);

  const menuButton = $(".menu-toggle");
  const nav = $("#primary-nav");
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    nav.classList.toggle("is-open", !isOpen);
  });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("is-open");
  }));

  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries, observer) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }), { threshold: .12 })
    : null;
  $$(".reveal").forEach((item) => revealObserver ? revealObserver.observe(item) : item.classList.add("is-visible"));

  const updateClock = () => {
    elements.simTime.textContent = new Intl.DateTimeFormat(undefined, {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
    }).format(new Date());
  };
  $("#year").textContent = new Date().getFullYear();
  updateClock();
  timers.clock = window.setInterval(updateClock, 1000);
  reset();
})();
