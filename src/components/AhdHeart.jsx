import React, { useEffect, useRef, useState } from "react";

const WORD = "عهد";
const COLORS = ["#fff3b0", "#ffd84d", "#f5b700", "#e0a000"];
const POINTS_PER_LAYER = 120;
const LAYERS = [11, 12, 13, 14, 15, 16];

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

function getHeartPerimeter(scale) {
  let perimeter = 0;
  let previous = heartPoint(0);

  for (let index = 1; index <= POINTS_PER_LAYER; index += 1) {
    const point = heartPoint((index / POINTS_PER_LAYER) * Math.PI * 2);
    perimeter += Math.hypot(
      (point.x - previous.x) * scale,
      (point.y - previous.y) * scale,
    );
    previous = point;
  }

  return perimeter;
}

export default function AhdHeart() {
  const canvasRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    let active = true;
    let frameId = 0;
    let resizeTimer = 0;
    let motionQuery;
    let nextPoint = 0;
    let points = [];

    const drawPoint = (point) => {
      context.font = `700 ${point.fontSize}px "Aref Ruqaa", "Amiri", serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = COLORS[point.colorIndex];
      context.shadowColor = "rgba(255, 216, 77, 0.58)";
      context.shadowBlur = Math.max(4, point.fontSize * 0.48);
      context.fillText(WORD, point.x, point.y);
    };

    const drawFrame = () => {
      if (!active) return;

      const end = Math.min(nextPoint + 2, points.length);
      while (nextPoint < end) {
        drawPoint(points[nextPoint]);
        nextPoint += 1;
      }

      if (nextPoint < points.length) {
        frameId = window.requestAnimationFrame(drawFrame);
      }
    };

    const draw = (animate) => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      context.shadowBlur = 0;

      const unit = Math.min(
        (width * 0.9) / (32 * 16),
        (height * 0.85) / (22 * 16),
      );
      points = [];

      LAYERS.forEach((scale, layerIndex) => {
        const pointSpacing = getHeartPerimeter(scale * unit) / POINTS_PER_LAYER;
        const fontSize = Math.max(9, pointSpacing * 1.25);
        const centerY = height / 2 - 6 * scale * unit;

        for (let index = 0; index < POINTS_PER_LAYER; index += 1) {
          const point = heartPoint((index / POINTS_PER_LAYER) * Math.PI * 2);
          points.push({
            x: width / 2 + point.x * scale * unit,
            y: centerY - point.y * scale * unit,
            fontSize,
            colorIndex: (index + layerIndex * 2) % COLORS.length,
          });
        }
      });

      nextPoint = 0;
      window.cancelAnimationFrame(frameId);

      if (animate) {
        frameId = window.requestAnimationFrame(drawFrame);
      } else {
        for (const point of points) drawPoint(point);
        nextPoint = points.length;
      }
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => draw(!motionQuery.matches), 200);
    };

    const onMotionChange = () => {
      setReducedMotion(motionQuery.matches);
      draw(!motionQuery.matches);
    };

    motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    window.addEventListener("resize", onResize);
    motionQuery.addEventListener("change", onMotionChange);

    document.fonts
      .load('700 18px "Aref Ruqaa"')
      .then(() => {
        if (active) draw(!motionQuery.matches);
      });

    return () => {
      active = false;
      window.clearTimeout(resizeTimer);
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`ahd-heart${reducedMotion ? " ahd-heart--still" : ""}`}
      role="img"
      aria-label="قلب مكتوب بكلمة عهد"
    />
  );
}
