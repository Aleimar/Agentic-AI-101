"use strict";

// The homepage and the README GIF use the same four scenes and timeline.
const stepMs = 3600;
const loopMs = 4 * stepMs;

function makeAgentFrame(svg) {
  const captions = [...svg.querySelectorAll("[data-scene]")];
  const part = (id) => svg.querySelector("#" + id);
  const eyes = part("robot-eyes");
  const happy = part("happy-eyes");
  const antenna = part("antenna");
  const stars = part("sparkles");
  const display = part("display");
  const key = part("equals-key");
  const callLabel = part("call-label");
  const resultLabel = part("result-label");
  const packet = part("packet");
  const paths = [part("outbound"), part("inbound")];
  const pathLengths = paths.map((path) => path.getTotalLength());
  const ease = (t) => {
    const x = Math.max(0, Math.min(1, t));
    return x * x * (3 - 2 * x);
  };
  const pulse = (t, center, radius) => ease(1 - Math.abs(t - center) / radius);

  let lastStep, lastValue;
  return function draw(ms) {
    const time = (ms % loopMs) / stepMs;
    const step = Math.floor(time);
    const t = time - step;
    const smile = step === 3 && t < 0.94;
    const blink = pulse(time, 0.57, 0.045) + pulse(time, 2.12, 0.045);
    const glance = 5 * (ease((time - 0.64) * 3) - ease((time - 2.7) * 5));
    const tilt = 15 * pulse(time, 1.17, 0.32) - 12 * pulse(time, 2.84, 0.2);
    const press = pulse(time, 2.1, 0.08);
    const value = time < 1.68 ? "?" : time < 1.8 ? "4" : time < 2.1 ? "4 × 15" : "60";
    if (lastValue !== value) {
      display.textContent = value;
      resultLabel.textContent = value === "60" ? "60 minutes" : "Tool result";
      lastValue = value;
    }
    key.setAttribute("fill", press > 0.2 ? "#ff8040" : "#ffb13c");
    key.setAttribute("transform", "translate(0 " + press * 3 + ")");
    antenna.setAttribute("transform", "rotate(" + tilt + " 106 161)");
    eyes.setAttribute(
      "transform",
      "translate(" + glance + " " + blink * 187 + ") scale(1 " + (1 - blink * 0.89) + ")",
    );
    eyes.setAttribute("opacity", smile ? 0 : 1);
    happy.setAttribute("opacity", smile ? 1 : 0);
    stars.setAttribute("opacity", ease((time - 2.8) * 5) * ease((4 - time) * 8));

    if (lastStep !== step) {
      callLabel.textContent = step === 0 ? "Tool call" : "Call (4, 15)";
      part("question-bubble").setAttribute("stroke", step === 0 ? "#7042d9" : "#aea0d9");
      part("call-path").setAttribute("stroke-width", step === 1 ? 5 : 3.5);
      part("result-path").setAttribute("stroke-width", step === 2 ? 5 : 3.5);
      part("step-marker").setAttribute("x", 390 + step * 42);
      captions.forEach((caption, i) => {
        caption.setAttribute("opacity", i === step ? 1 : 0);
      });
      lastStep = step;
    }
    const moving = step === 1 || step === 2;
    const travel = (t - 0.16) / 0.58;
    packet.setAttribute("opacity", moving ? ease(travel * 7) * ease((1 - travel) * 7) : 0);
    if (moving) {
      const i = step - 1;
      const point = paths[i].getPointAtLength(pathLengths[i] * ease(travel));
      packet.setAttribute("transform", "translate(" + point.x + " " + point.y + ")");
    }
  };
}

const demo = document.querySelector(".agent-demo");
if (demo) {
  const svg = demo.querySelector("svg");
  const draw = makeAgentFrame(svg);
  const play = document.getElementById("demo-play");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !reduced.matches;
  let visible = false;
  let elapsed = 0;
  let last, frame;

  function tick(now) {
    if (last !== undefined) elapsed = (elapsed + now - last) % loopMs;
    last = now;
    draw(elapsed);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = undefined;
    draw(elapsed);
    play.classList.toggle("playing", playing);
    play.querySelector("span").textContent = playing ? "Pause" : "Play";
    if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function stepBy(delta) {
    playing = false;
    const step = (Math.floor(elapsed / stepMs) + delta + 4) % 4;
    elapsed = (step + 0.85) * stepMs;
    sync();
    document.getElementById("demo-status").textContent =
      svg.querySelectorAll("[data-scene]")[step].textContent.trim();
  }

  play.addEventListener("click", () => {
    playing = !playing;
    sync();
  });
  document.getElementById("demo-prev").addEventListener("click", () => stepBy(-1));
  document.getElementById("demo-next").addEventListener("click", () => stepBy(1));
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      playing = false;
      sync();
    }
  });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
    sync();
  }, { threshold: 0.25 }).observe(svg);
  demo.querySelector(".demo-controls").hidden = false;
  sync();
}
