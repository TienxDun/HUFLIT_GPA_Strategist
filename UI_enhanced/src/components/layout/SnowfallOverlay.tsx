"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { getMaxSnowBankHeight, getSnowFlakeCount } from "@/lib/snow";
import type { ResolvedTheme } from "@/lib/theme";

type FlakeTier = "far" | "mid" | "near";

interface SnowflakeParticle {
  x: number;
  y: number;
  radius: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  tier: FlakeTier;
}

interface SnowPuff {
  x: number;
  radius: number;
  yOffset: number;
  alpha: number;
}

interface SnowCrystal {
  x: number;
  depthRatio: number;
  radius: number;
  freq: number;
  phase: number;
}

const BANK_STEP = 8;
const DEPOSIT_WEIGHTS = [0.12, 0.22, 0.32, 0.22, 0.12] as const;

function createFlake(
  width: number,
  height: number,
  spawnTop = false
): SnowflakeParticle {
  const roll = Math.random();
  let tier: FlakeTier = "mid";
  let radius: number;
  let vy: number;
  let alpha: number;
  let swayAmp: number;

  if (roll < 0.42) {
    tier = "far";
    radius = 0.8 + Math.random() * 0.5;
    vy = 14 + Math.random() * 8;
    alpha = 0.35 + Math.random() * 0.23;
    swayAmp = 5 + Math.random() * 6;
  } else if (roll < 0.82) {
    tier = "mid";
    radius = 1.4 + Math.random() * 0.8;
    vy = 22 + Math.random() * 12;
    alpha = 0.48 + Math.random() * 0.27;
    swayAmp = 8 + Math.random() * 10;
  } else {
    tier = "near";
    radius = 2.3 + Math.random() * 0.9;
    vy = 32 + Math.random() * 14;
    alpha = 0.62 + Math.random() * 0.26;
    swayAmp = 10 + Math.random() * 12;
  }

  return {
    x: Math.random() * width,
    y: spawnTop ? -radius * 2 - Math.random() * 18 : Math.random() * height,
    radius,
    vy,
    swayAmp,
    swayFreq: 0.35 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    alpha,
    tier,
  };
}

function buildFarDrift(cols: number, maxBankHeight: number): Float32Array {
  const drift = new Float32Array(cols);
  for (let i = 0; i < cols; i++) {
    const t = cols > 1 ? i / (cols - 1) : 0.5;
    const leftMound = 0.34 * Math.exp(-Math.pow((t - 0.08) / 0.14, 2));
    const rightMound = 0.24 * Math.exp(-Math.pow((t - 0.92) / 0.14, 2));
    const centerRoll =
      0.24 +
      0.06 * Math.sin(t * Math.PI * 3.1 + 0.5) +
      0.035 * Math.cos(t * Math.PI * 6.3 - 0.8);
    const ratio = Math.max(0.24, Math.min(0.84, centerRoll + leftMound + rightMound));
    drift[i] = maxBankHeight * ratio;
  }
  return drift;
}

function buildMidDrift(cols: number, maxBankHeight: number): Float32Array {
  const drift = new Float32Array(cols);
  for (let i = 0; i < cols; i++) {
    const t = cols > 1 ? i / (cols - 1) : 0.5;
    const leftMound = 0.28 * Math.exp(-Math.pow((t - 0.06) / 0.12, 2));
    const rightMound = 0.22 * Math.exp(-Math.pow((t - 0.94) / 0.13, 2));
    const midWave =
      0.2 +
      0.055 * Math.cos(t * Math.PI * 4.2 + 1.4) +
      0.035 * Math.sin(t * Math.PI * 7.8);
    const ratio = Math.max(0.2, Math.min(0.76, midWave + leftMound + rightMound));
    drift[i] = maxBankHeight * ratio;
  }
  return drift;
}

function buildInitialFrontBank(cols: number, maxBankHeight: number): Float32Array {
  const bank = new Float32Array(cols);
  for (let i = 0; i < cols; i++) {
    const t = cols > 1 ? i / (cols - 1) : 0.5;
    const leftCradle = 0.36 * Math.exp(-Math.pow((t - 0.07) / 0.11, 2));
    const rightDrift = 0.24 * Math.exp(-Math.pow((t - 0.95) / 0.12, 2));
    const baseRipple =
      0.22 +
      0.04 * Math.cos(t * Math.PI * 5.0 - 0.6) +
      0.025 * Math.sin(t * Math.PI * 10.2 + 1.2);
    const ratio = Math.max(0.18, Math.min(0.72, baseRipple + leftCradle + rightDrift));
    bank[i] = maxBankHeight * ratio;
  }
  return bank;
}

function buildSnowPuffs(width: number): SnowPuff[] {
  const count = Math.max(18, Math.ceil(width / 18));
  const puffs: SnowPuff[] = [];
  for (let i = 0; i < count; i++) {
    puffs.push({
      x: (i + 0.3 + Math.random() * 0.4) * (width / count),
      radius: 10 + Math.random() * 12,
      yOffset: Math.random() * 3,
      alpha: 0.32 + Math.random() * 0.28,
    });
  }
  return puffs;
}

function buildSnowCrystals(width: number): SnowCrystal[] {
  const count = Math.max(28, Math.min(65, Math.round(width / 22)));
  const crystals: SnowCrystal[] = [];
  for (let i = 0; i < count; i++) {
    crystals.push({
      x: Math.random() * width,
      depthRatio: 0.14 + Math.random() * 0.72,
      radius: 0.7 + Math.random() * 0.95,
      freq: 0.9 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return crystals;
}

function resampleBank(
  prev: Float32Array,
  nextCols: number,
  prevMax: number,
  nextMax: number
): Float32Array {
  if (prev.length < 2) {
    return buildInitialFrontBank(nextCols, nextMax);
  }
  const next = new Float32Array(nextCols);
  const scale = prevMax > 0 ? nextMax / prevMax : 1;
  for (let i = 0; i < nextCols; i++) {
    const srcPos = (nextCols > 1 ? i / (nextCols - 1) : 0) * (prev.length - 1);
    const idx0 = Math.floor(srcPos);
    const idx1 = Math.min(prev.length - 1, idx0 + 1);
    const frac = srcPos - idx0;
    const val = (prev[idx0] * (1 - frac) + prev[idx1] * frac) * scale;
    next[i] = Math.max(
      0,
      Math.min(nextMax, Number.isFinite(val) ? val : nextMax * 0.25)
    );
  }
  return next;
}

function getBankHeightAt(bank: Float32Array, x: number): number {
  if (bank.length === 0) return 0;
  const pos = Math.max(0, Math.min(bank.length - 1, x / BANK_STEP));
  const idx0 = Math.floor(pos);
  const idx1 = Math.min(bank.length - 1, idx0 + 1);
  const frac = pos - idx0;
  return bank[idx0] * (1 - frac) + bank[idx1] * frac;
}

function depositSnow(
  bank: Float32Array,
  x: number,
  radius: number,
  maxBankHeight: number
) {
  if (bank.length === 0) return;
  const centerCol = Math.round(x / BANK_STEP);
  const normalizedRadius = Math.max(0, Math.min(1, (radius - 0.8) / 2.4));
  const amount = 0.35 + normalizedRadius * 0.45;

  for (let offset = -2; offset <= 2; offset++) {
    const col = centerCol + offset;
    if (col < 0 || col >= bank.length) continue;
    const weight = DEPOSIT_WEIGHTS[offset + 2];
    bank[col] = Math.min(maxBankHeight, bank[col] + amount * weight * 2.2);
  }
}

function relaxBank(bank: Float32Array, scratch: Float32Array) {
  if (bank.length < 3 || scratch.length !== bank.length) return;
  scratch.set(bank);
  for (let i = 1; i < bank.length - 1; i++) {
    bank[i] =
      scratch[i] * 0.85 + (scratch[i - 1] + scratch[i + 1]) * 0.5 * 0.15;
  }
}

function traceSmoothContour(
  ctx: CanvasRenderingContext2D,
  bank: Float32Array,
  width: number,
  height: number
) {
  if (bank.length < 2) return;
  const lastIdx = bank.length - 1;

  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height - bank[0]);

  for (let i = 1; i < lastIdx; i++) {
    const xi = Math.min(width, i * BANK_STEP);
    const yi = height - bank[i];
    const xNext = Math.min(width, (i + 1) * BANK_STEP);
    const yNext = height - bank[i + 1];
    const xc = (xi + xNext) * 0.5;
    const yc = (yi + yNext) * 0.5;
    ctx.quadraticCurveTo(xi, yi, xc, yc);
  }

  ctx.lineTo(width, height - bank[lastIdx]);
  ctx.lineTo(width, height);
  ctx.closePath();
}

function drawFlake(
  ctx: CanvasRenderingContext2D,
  flake: SnowflakeParticle,
  drawX: number,
  isDark: boolean
) {
  if (flake.tier === "far") {
    ctx.beginPath();
    ctx.arc(drawX, flake.y, flake.radius, 0, Math.PI * 2);
    ctx.fillStyle = isDark
      ? `rgba(255, 255, 255, ${flake.alpha})`
      : `rgba(125, 211, 252, ${(flake.alpha * 0.88).toFixed(3)})`;
    ctx.fill();
    return;
  }

  const grad = ctx.createRadialGradient(
    drawX,
    flake.y,
    0,
    drawX,
    flake.y,
    flake.radius
  );

  if (isDark) {
    grad.addColorStop(0, `rgba(255, 255, 255, ${flake.alpha})`);
    grad.addColorStop(
      0.55,
      `rgba(224, 242, 254, ${(flake.alpha * 0.65).toFixed(3)})`
    );
    grad.addColorStop(1, "rgba(224, 242, 254, 0)");
  } else {
    grad.addColorStop(0, `rgba(255, 255, 255, ${flake.alpha})`);
    grad.addColorStop(
      0.55,
      `rgba(125, 211, 252, ${(flake.alpha * 0.72).toFixed(3)})`
    );
    grad.addColorStop(1, "rgba(125, 211, 252, 0)");
  }

  ctx.beginPath();
  ctx.arc(drawX, flake.y, flake.radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
}

function drawBottomSnowBlanket(
  ctx: CanvasRenderingContext2D,
  farDrift: Float32Array,
  midDrift: Float32Array,
  frontBank: Float32Array,
  puffs: readonly SnowPuff[],
  crystals: readonly SnowCrystal[],
  width: number,
  height: number,
  maxBankHeight: number,
  elapsed: number,
  isDark: boolean
) {
  if (frontBank.length < 2 || midDrift.length < 2 || farDrift.length < 2) return;

  // 1. Far distant rolling snow hills
  const farTopY = height - maxBankHeight;
  const farGrad = ctx.createLinearGradient(0, farTopY, 0, height);
  if (isDark) {
    farGrad.addColorStop(0, "rgba(186, 230, 253, 0.2)");
    farGrad.addColorStop(1, "rgba(148, 163, 184, 0.08)");
  } else {
    farGrad.addColorStop(0, "rgba(186, 230, 253, 0.42)");
    farGrad.addColorStop(1, "rgba(224, 242, 254, 0.16)");
  }

  ctx.save();
  ctx.shadowColor = isDark
    ? "rgba(186, 230, 253, 0.22)"
    : "rgba(125, 211, 252, 0.22)";
  ctx.shadowBlur = 12;
  traceSmoothContour(ctx, farDrift, width, height);
  ctx.fillStyle = farGrad;
  ctx.fill();
  ctx.restore();

  // 2. Mid-layer snowdrift for 3D depth
  const midGrad = ctx.createLinearGradient(0, farTopY, 0, height);
  if (isDark) {
    midGrad.addColorStop(0, "rgba(224, 242, 254, 0.48)");
    midGrad.addColorStop(1, "rgba(148, 185, 218, 0.28)");
  } else {
    midGrad.addColorStop(0, "rgba(224, 242, 254, 0.72)");
    midGrad.addColorStop(1, "rgba(186, 230, 253, 0.45)");
  }

  ctx.save();
  ctx.shadowColor = isDark
    ? "rgba(224, 242, 254, 0.28)"
    : "rgba(96, 165, 250, 0.2)";
  ctx.shadowBlur = 8;
  traceSmoothContour(ctx, midDrift, width, height);
  ctx.fillStyle = midGrad;
  ctx.fill();
  ctx.restore();

  // 3. Foreground snow blanket with rich 3-stop shading
  const frontGrad = ctx.createLinearGradient(0, farTopY, 0, height);
  if (isDark) {
    frontGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    frontGrad.addColorStop(0.45, "rgba(226, 240, 252, 0.88)");
    frontGrad.addColorStop(1, "rgba(148, 185, 218, 0.72)");
  } else {
    frontGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
    frontGrad.addColorStop(0.5, "rgba(241, 248, 255, 0.94)");
    frontGrad.addColorStop(1, "rgba(203, 228, 248, 0.86)");
  }

  ctx.save();
  ctx.shadowColor = isDark
    ? "rgba(224, 242, 254, 0.32)"
    : "rgba(125, 211, 252, 0.28)";
  ctx.shadowBlur = isDark ? 14 : 10;
  ctx.shadowOffsetY = -2;
  traceSmoothContour(ctx, frontBank, width, height);
  ctx.fillStyle = frontGrad;
  ctx.fill();
  ctx.restore();

  // 4. Clipped powdery crest feather & shimmering snow crystals
  ctx.save();
  traceSmoothContour(ctx, frontBank, width, height);
  ctx.clip();

  for (let i = 0; i < puffs.length; i++) {
    const puff = puffs[i];
    const surfaceY = height - getBankHeightAt(frontBank, puff.x) + puff.yOffset;
    const puffGrad = ctx.createRadialGradient(
      puff.x,
      surfaceY,
      0,
      puff.x,
      surfaceY,
      puff.radius
    );
    puffGrad.addColorStop(0, `rgba(255, 255, 255, ${puff.alpha})`);
    puffGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.beginPath();
    ctx.arc(puff.x, surfaceY, puff.radius, 0, Math.PI * 2);
    ctx.fillStyle = puffGrad;
    ctx.fill();
  }

  for (let i = 0; i < crystals.length; i++) {
    const crystal = crystals[i];
    const bankH = getBankHeightAt(frontBank, crystal.x);
    if (bankH < 4) continue;
    const cy = height - bankH * (1 - crystal.depthRatio);
    const wave = Math.max(0, Math.sin(elapsed * crystal.freq + crystal.phase));
    const alpha = 0.14 + 0.66 * (wave * wave * wave);

    ctx.beginPath();
    ctx.arc(crystal.x, cy, crystal.radius, 0, Math.PI * 2);
    ctx.fillStyle = isDark
      ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
      : `rgba(125, 211, 252, ${(alpha * 0.9).toFixed(3)})`;
    ctx.fill();
  }

  ctx.restore();
}

export function SnowfallOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();
  const themeRef = useRef<ResolvedTheme>(resolvedTheme);

  useEffect(() => {
    themeRef.current = resolvedTheme;
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let maxBankHeight = getMaxSnowBankHeight(width);
    let flakes: SnowflakeParticle[] = [];
    let farDrift: Float32Array = new Float32Array(0);
    let midDrift: Float32Array = new Float32Array(0);
    let frontBank: Float32Array = new Float32Array(0);
    let scratchBank: Float32Array = new Float32Array(0);
    let puffs: SnowPuff[] = [];
    let crystals: SnowCrystal[] = [];
    let rafId: number | null = null;
    let lastTime = 0;
    let elapsed = 0;
    let relaxTimer = 0;

    const syncCanvasSize = () => {
      const prevMax = maxBankHeight;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      maxBankHeight = getMaxSnowBankHeight(width);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.max(2, Math.ceil(width / BANK_STEP) + 2);
      farDrift = buildFarDrift(cols, maxBankHeight);
      midDrift = buildMidDrift(cols, maxBankHeight);
      frontBank =
        frontBank.length === 0
          ? buildInitialFrontBank(cols, maxBankHeight)
          : resampleBank(frontBank, cols, prevMax, maxBankHeight);
      scratchBank = new Float32Array(cols);
      puffs = buildSnowPuffs(width);
      crystals = buildSnowCrystals(width);

      const targetCount = getSnowFlakeCount(width);
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () =>
          createFlake(width, height, false)
        );
      } else if (flakes.length < targetCount) {
        const needed = targetCount - flakes.length;
        for (let i = 0; i < needed; i++) {
          flakes.push(createFlake(width, height, false));
        }
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }

      for (const flake of flakes) {
        if (flake.x > width) flake.x = Math.random() * width;
        if (flake.y > height) flake.y = Math.random() * height;
      }
    };

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      const isDark = themeRef.current === "dark";
      elapsed += dt;
      relaxTimer += dt;

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i];
        const swayOffset =
          Math.sin(elapsed * flake.swayFreq + flake.phase) * flake.swayAmp;
        const drawX = (((flake.x + swayOffset) % width) + width) % width;

        if (dt > 0) {
          flake.y += flake.vy * dt;
          const surfaceY = height - getBankHeightAt(frontBank, drawX);
          if (flake.y >= surfaceY) {
            depositSnow(frontBank, drawX, flake.radius, maxBankHeight);
            flakes[i] = createFlake(width, height, true);
            continue;
          }
        }

        drawFlake(ctx, flake, drawX, isDark);
      }

      if (dt > 0 && relaxTimer >= 0.25) {
        relaxTimer = 0;
        relaxBank(frontBank, scratchBank);
      }

      drawBottomSnowBlanket(
        ctx,
        farDrift,
        midDrift,
        frontBank,
        puffs,
        crystals,
        width,
        height,
        maxBankHeight,
        elapsed,
        isDark
      );
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const tick = (now: number) => {
      if (lastTime === 0) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      drawFrame(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotionQuery.matches) {
        stopLoop();
        drawFrame(0);
        return;
      }
      if (document.hidden || rafId !== null) return;
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const handleResize = () => {
      syncCanvasSize();
      if (reducedMotionQuery.matches) {
        drawFrame(0);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleMotionChange = () => {
      if (reducedMotionQuery.matches) {
        stopLoop();
        drawFrame(0);
      } else {
        startLoop();
      }
    };

    syncCanvasSize();
    startLoop();

    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery.addEventListener("change", handleMotionChange);

    return () => {
      stopLoop();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40 h-full w-full"
    />
  );
}
