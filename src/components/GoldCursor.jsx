import React, { useEffect, useRef } from "react";

const COLORS = ["#fff3b0", "#ffd84d", "#f5b700", "#e0a000"];
const ROSE_COUNT = 3;
const MAX_PARTICLES = 240;
const TAU = Math.PI * 2;

function heartPoint(t) {
  return {
    x: 16 * Math.sin(t) ** 3,
    y:
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t),
  };
}

function createHeartSprite(word, size) {
  const sprite = document.createElement("canvas");
  sprite.width = Math.round(size * 2);
  sprite.height = Math.round(size * 2);
  const context = sprite.getContext("2d");
  if (!context) return sprite;

  context.scale(2, 2);
  const unit = (size * 0.88) / 32;
  const centerX = size / 2;
  const centerY = size / 2;
  const layers = [1, 0.72, 0.46];
  const steps = 900;

  layers.forEach((ringScale, ringIndex) => {
    const samples = [];
    let perimeter = 0;
    let previous = heartPoint(0);

    for (let index = 0; index <= steps; index += 1) {
      const point = heartPoint((index / steps) * TAU);
      const x = point.x * unit * ringScale;
      const y = -point.y * unit * ringScale;

      if (index > 0) {
        perimeter += Math.hypot(
          (point.x - previous.x) * unit * ringScale,
          (point.y - previous.y) * unit * ringScale,
        );
      }
      samples.push({ x, y });
      previous = point;
    }

    const fontSize = size * 0.07 * (ringIndex === 0 ? 1 : ringIndex === 1 ? 0.92 : 0.84);
    const spacing = fontSize * 1.8;
    const count = Math.max(1, Math.floor(perimeter / spacing));
    const centerOffset = 6 * unit * ringScale;
    context.font = `700 ${fontSize}px "Aref Ruqaa", "Amiri", serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.shadowColor = "rgba(255, 216, 77, 0.72)";
    context.shadowBlur = Math.max(3, fontSize * 0.5);

    for (let pointIndex = 0; pointIndex < count; pointIndex += 1) {
      const distance = (pointIndex / count) * perimeter;
      let walked = 0;
      let sampleIndex = 1;

      while (sampleIndex < samples.length && walked < distance) {
        const before = samples[sampleIndex - 1];
        const after = samples[sampleIndex];
        const segment = Math.hypot(after.x - before.x, after.y - before.y);
        if (walked + segment >= distance) {
          const fraction = segment === 0 ? 0 : (distance - walked) / segment;
          const x = before.x + (after.x - before.x) * fraction;
          const y = before.y + (after.y - before.y) * fraction;
          context.fillStyle = COLORS[(pointIndex + ringIndex) % COLORS.length];
          context.fillText(word, centerX + x, centerY + y + centerOffset);
          break;
        }
        walked += segment;
        sampleIndex += 1;
      }
    }
  });

  context.shadowBlur = 0;
  return sprite;
}

function createRoseSprite(variant) {
  const sprite = document.createElement("canvas");
  sprite.width = 128;
  sprite.height = 128;
  const context = sprite.getContext("2d");
  if (!context) return sprite;

  const center = 64;
  const radius = 48;
  const randomOffset = variant * 0.31;

  context.save();
  context.shadowColor = "rgba(224, 160, 0, 0.48)";
  context.shadowBlur = 8;
  context.shadowOffsetY = 2;

  for (let layer = 0; layer < 5; layer += 1) {
    const count = layer < 3 ? 6 : 5;
    const distance = (0.5 - layer * 0.095) * radius;
    const petalRadius = (0.42 - layer * 0.065) * radius;
    const offset = randomOffset + layer * 0.17;

    for (let petal = 0; petal < count; petal += 1) {
      const angle = offset + (petal / count) * TAU;
      context.save();
      context.translate(
        center + Math.cos(angle) * distance,
        center + Math.sin(angle) * distance,
      );
      context.rotate(angle);

      const gradient = context.createRadialGradient(
        -petalRadius * 0.25,
        -petalRadius * 0.3,
        1,
        0,
        0,
        petalRadius,
      );
      gradient.addColorStop(0, "#fff4b0");
      gradient.addColorStop(0.58, "#ffd23c");
      gradient.addColorStop(1, "#e0a000");
      context.fillStyle = gradient;
      context.strokeStyle = "rgba(140, 80, 0, 0.35)";
      context.lineWidth = 1.1;
      context.beginPath();
      context.ellipse(
        0,
        0,
        petalRadius * 0.94,
        petalRadius * 0.67,
        0,
        0,
        TAU,
      );
      context.fill();
      context.stroke();
      context.restore();
    }
  }

  context.restore();
  context.save();
  context.translate(center, center);
  context.strokeStyle = "rgba(130, 70, 0, 0.55)";
  context.lineWidth = 2.2;
  context.beginPath();
  for (let step = 0; step <= 48; step += 1) {
    const angle = (step / 48) * TAU * 1.8;
    const radiusAtStep = 1.5 + (step / 48) * 8;
    const x = Math.cos(angle) * radiusAtStep;
    const y = Math.sin(angle) * radiusAtStep;
    if (step === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();
  context.restore();
  return sprite;
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

export default function GoldCursor({
  word = "عهد",
  size = 150,
  hideNative = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    let active = true;
    let frameId = 0;
    let lastFrameTime = 0;
    let lastTrailPosition = null;
    let trailRemainder = 0;
    let pointerX = 0;
    let pointerY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let hasPointer = false;
    let visible = false;
    let pressed = false;
    let reducedMotion = false;
    let motionQuery;
    let finePointerQuery;
    let styleTag = null;
    let particles = [];
    let roses = [];
    let heartSprite = null;

    const resizeCanvas = () => {
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const addParticle = (particle) => {
      if (particles.length >= MAX_PARTICLES) particles.shift();
      particles.push(particle);
    };

    const spawnTrailParticle = (x, y) => {
      const isRose = Math.random() < 0.7;
      const sizePx = isRose ? randomBetween(20, 42) : randomBetween(26, 40);
      addParticle({
        type: isRose ? "rose" : "word",
        x,
        y,
        vx: randomBetween(-24, 24),
        vy: randomBetween(-35, 8),
        age: 0,
        life: randomBetween(1.3, 2.3),
        size: sizePx,
        rotation: randomBetween(-Math.PI, Math.PI),
        spin: randomBetween(-1.2, 1.2),
        sway: randomBetween(6, 18),
        phase: randomBetween(0, TAU),
        roseIndex: Math.floor(Math.random() * roses.length),
      });
    };

    const spawnBurst = (x, y) => {
      if (reducedMotion) return;
      for (let index = 0; index < 16; index += 1) {
        const angle = (index / 16) * TAU + randomBetween(-0.1, 0.1);
        const speed = randomBetween(90, 260);
        addParticle({
          type: "rose",
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          age: 0,
          life: randomBetween(1.3, 2.3),
          size: randomBetween(20, 42),
          rotation: randomBetween(-Math.PI, Math.PI),
          spin: randomBetween(-1.6, 1.6),
          sway: randomBetween(6, 18),
          phase: randomBetween(0, TAU),
          roseIndex: Math.floor(Math.random() * roses.length),
        });
      }
    };

    const onPointerMove = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      visible = true;

      if (event.pointerType === "touch") pressed = true;

      if (reducedMotion) {
        lastTrailPosition = { x: pointerX, y: pointerY };
        trailRemainder = 0;
        return;
      }

      if (lastTrailPosition) {
        const dx = pointerX - lastTrailPosition.x;
        const dy = pointerY - lastTrailPosition.y;
        const distance = Math.hypot(dx, dy);
        const firstStep = 26 - trailRemainder;

        for (let traveled = firstStep; traveled <= distance; traveled += 26) {
          const ratio = traveled / distance;
          spawnTrailParticle(
            lastTrailPosition.x + dx * ratio,
            lastTrailPosition.y + dy * ratio,
          );
        }

        trailRemainder = (trailRemainder + distance) % 26;
      }

      lastTrailPosition = { x: pointerX, y: pointerY };
    };

    const onPointerDown = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      cursorX = pointerX;
      cursorY = pointerY;
      hasPointer = true;
      visible = true;
      pressed = true;
      lastTrailPosition = { x: pointerX, y: pointerY };
      trailRemainder = 0;
      spawnBurst(pointerX, pointerY);
    };

    const onPointerUp = (event) => {
      pressed = false;
      if (event.pointerType === "touch") visible = false;
    };

    const onPointerCancel = () => {
      pressed = false;
      visible = false;
    };

    const onWindowLeave = () => {
      visible = false;
      pressed = false;
      lastTrailPosition = null;
      trailRemainder = 0;
    };

    const onMotionChange = () => {
      reducedMotion = motionQuery.matches;
      if (reducedMotion) particles = [];
    };

    const drawParticle = (particle, alpha, scale) => {
      context.save();
      context.globalAlpha = alpha;
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.scale(scale, scale);

      if (particle.type === "rose") {
        const rose = roses[particle.roseIndex];
        context.drawImage(
          rose,
          -particle.size / 2,
          -particle.size / 2,
          particle.size,
          particle.size,
        );
      } else {
        const gradient = context.createLinearGradient(
          -particle.size / 2,
          0,
          particle.size / 2,
          0,
        );
        gradient.addColorStop(0, "#fff3b0");
        gradient.addColorStop(0.52, "#ffd84d");
        gradient.addColorStop(1, "#e0a000");
        context.font = `700 ${particle.size}px "Aref Ruqaa", "Amiri", serif`;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillStyle = gradient;
        context.shadowColor = "rgba(255, 216, 77, 0.7)";
        context.shadowBlur = 9;
        context.fillText(word, 0, 0);
      }

      context.restore();
    };

    const animate = (time) => {
      if (!active) return;

      const deltaSeconds = lastFrameTime
        ? Math.min((time - lastFrameTime) / 1000, 0.05)
        : 0;
      lastFrameTime = time;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (hasPointer) {
        const easing = Math.min(1, deltaSeconds * 11);
        cursorX += (pointerX - cursorX) * easing;
        cursorY += (pointerY - cursorY) * easing;
      }

      if (!reducedMotion) {
        for (let index = particles.length - 1; index >= 0; index -= 1) {
          const particle = particles[index];
          particle.age += deltaSeconds;
          if (particle.age >= particle.life) {
            particles.splice(index, 1);
            continue;
          }

          particle.vx *= Math.exp(-1.2 * deltaSeconds);
          particle.vy += 55 * deltaSeconds;
          particle.x +=
            particle.vx * deltaSeconds +
            Math.sin(particle.age * 4 + particle.phase) *
              particle.sway *
              deltaSeconds;
          particle.y += particle.vy * deltaSeconds;
          particle.rotation += particle.spin * deltaSeconds;

          const fadeIn = Math.min(1, particle.age / 0.12);
          const fadeOut = Math.min(
            1,
            (particle.life - particle.age) / (particle.life * 0.45),
          );
          const birthScale = 0.82 + 0.18 * Math.min(1, particle.age / 0.16);
          drawParticle(particle, fadeIn * fadeOut, birthScale);
        }
      }

      if (visible && hasPointer && heartSprite) {
        let pulse = 1;
        if (!reducedMotion) pulse += 0.05 * Math.sin(time * 0.005);
        if (pressed) pulse *= 0.86;
        const spriteSize = size * pulse;
        context.save();
        context.globalAlpha = 0.96;
        context.drawImage(
          heartSprite,
          cursorX - spriteSize / 2,
          cursorY - spriteSize / 2,
          spriteSize,
          spriteSize,
        );
        context.restore();

        context.save();
        context.fillStyle = "#ffd84d";
        context.shadowColor = "rgba(255, 216, 77, 0.9)";
        context.shadowBlur = 12;
        context.beginPath();
        context.arc(pointerX, pointerY, 3, 0, TAU);
        context.fill();
        context.restore();
      }

      frameId = window.requestAnimationFrame(animate);
    };

    const initialize = async () => {
      await document.fonts.load('700 18px "Aref Ruqaa"');
      if (!active) return;

      heartSprite = createHeartSprite(word, size);
      roses = Array.from({ length: ROSE_COUNT }, (_, index) =>
        createRoseSprite(index),
      );
      resizeCanvas();
      frameId = window.requestAnimationFrame(animate);
    };

    motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    finePointerQuery = window.matchMedia("(pointer: fine)");
    reducedMotion = motionQuery.matches;

    if (hideNative && finePointerQuery.matches) {
      styleTag = document.createElement("style");
      styleTag.textContent = "* { cursor: none !important; }";
      document.head.appendChild(styleTag);
    }

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("pointerleave", onWindowLeave);
    window.addEventListener("blur", onWindowLeave);
    motionQuery.addEventListener("change", onMotionChange);
    initialize();

    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("pointerleave", onWindowLeave);
      window.removeEventListener("blur", onWindowLeave);
      motionQuery.removeEventListener("change", onMotionChange);
      styleTag?.remove();
    };
  }, [hideNative, size, word]);

  return (
    <canvas
      ref={canvasRef}
      className="gold-cursor"
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
}
