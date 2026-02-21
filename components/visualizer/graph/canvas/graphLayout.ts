export type NodeId = string;
export type Pt = { x: number; y: number };

export type GraphNode = { id: NodeId; label?: string; x: number; y: number };
export type GraphEdge = {
  id?: string;
  from: NodeId;
  to: NodeId;
  directed?: boolean;
  weight?: number;
};

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

export function computeResponsiveGraphMetrics(args: {
  nodeCount: number;
  edgeCount?: number;
  viewW: number;
  viewH: number;
}) {
  const { nodeCount: n, edgeCount = 0, viewW, viewH } = args;

  const minDim = Math.max(1, Math.min(viewW, viewH));
  const densityN = Math.sqrt(Math.max(1, n));
  const ePerNode = edgeCount / Math.max(1, n);
  const densityE = Math.sqrt(Math.max(1, ePerNode));

  const base = minDim / (6 + densityN + 0.9 * densityE);

  let r = Math.round(base * 0.6);
  if (n <= 8) r = Math.round(r * 1.25);

  r = clamp(r, 12, 48);

  const strokeAndAir = 10;
  const nodeSize = r * 2 + strokeAndAir;

  const nFactor = clamp(Math.round(6 + Math.sqrt(n) * 3), 10, 28);
  const nodesep = clamp(Math.round(r * 0.35 + nFactor), 12, 42);
  const ranksep = clamp(Math.round(r * 0.55 + nFactor * 0.8), 12, 46);

  const desiredEdgePx = clamp(Math.round(r * 3.1), 55, 150);
  const extraPadPx = clamp(Math.round(r * 0.5), 10, 24);
  const fontSize = clamp(Math.round(r * 0.75), 8, 18);

  return { r, nodeSize, nodesep, ranksep, desiredEdgePx, extraPadPx, fontSize };
}

export function computePolygonLayout(
  nodes: GraphNode[],
  cfg?: {
    viewW?: number;
    viewH?: number;
    padding?: number;
    startAngleRad?: number;

    nodeRadius?: number;
    extraPad?: number;

    /** number of sides for the polygon. default: 8 */
    sides?: number;

    /** 1 = perfect polygon, 0 = perfect circle */
    polygonness?: number;

    /** pushes outward, clamped to fit */
    radiusScale?: number;
  },
): Map<NodeId, Pt> {
  const viewW = cfg?.viewW ?? 1000;
  const viewH = cfg?.viewH ?? 600;
  const start = cfg?.startAngleRad ?? -Math.PI / 2;

  const nodeRadius = cfg?.nodeRadius ?? 0;
  const extraPad = cfg?.extraPad ?? 10;
  const padding = (cfg?.padding ?? 40) + nodeRadius + extraPad;

  const cx = viewW / 2;
  const cy = viewH / 2;

  const maxRx = Math.max(40, viewW / 2 - padding);
  const maxRy = Math.max(40, viewH / 2 - padding);

  const out = new Map<NodeId, Pt>();
  const m = nodes.length;

  if (m === 0) return out;

  // usable radius
  const maxR = Math.max(40, Math.min(maxRx, maxRy));
  let R = maxR * (cfg?.radiusScale ?? 1.0);
  R = clamp(R, 0, maxR);

  // Handle tiny graphs explicitly (no polygon math / no sin(pi/m) issues)
  if (m === 1) {
    out.set(nodes[0].id, { x: cx, y: cy });
    return out;
  }

  if (m === 2) {
    // Place them opposite each other
    out.set(nodes[0].id, {
      x: cx + R * Math.cos(start),
      y: cy + R * Math.sin(start),
    });
    out.set(nodes[1].id, {
      x: cx + R * Math.cos(start + Math.PI),
      y: cy + R * Math.sin(start + Math.PI),
    });
    return out;
  }

  // For m >= 3, enforce spacing so nodes don't overlap / feel cramped
  const minGap = Math.max(10, nodeRadius * 0.6);
  const minR = (2 * nodeRadius + minGap) / (2 * Math.sin(Math.PI / m));
  R = clamp(R, minR, maxR);

  const sides = Math.max(3, cfg?.sides ?? 8);
  const k = clamp(cfg?.polygonness ?? 1.0, 0, 1); // 1=polygon, 0=circle

  // regular N-gon radial function
  const cosA = Math.cos(Math.PI / sides);
  const seg = (2 * Math.PI) / sides;

  for (let i = 0; i < m; i++) {
    const theta = start + (i * 2 * Math.PI) / m;

    const t = ((theta % seg) + seg) % seg; // [0, seg)
    const d = t - seg / 2; // [-seg/2, seg/2]

    const rPoly = (R * cosA) / Math.max(1e-6, Math.cos(d));
    const r = (1 - k) * R + k * rPoly;

    out.set(nodes[i].id, {
      x: cx + r * Math.cos(theta),
      y: cy + r * Math.sin(theta),
    });
  }

  return out;
}

/**
 * Multi-ring radial layout (shells). Uses circular layout per ring.
 * Great for any n; keeps the same aesthetic.
 */
export function computeRadialLayout(
  nodes: GraphNode[],
  cfg?: {
    viewW?: number;
    viewH?: number;
    padding?: number;
    startAngleRad?: number;

    nodeRadius?: number;
    extraPad?: number;

    /** 1 = normal, >1 pushes outer ring outward (still clamped) */
    radiusScale?: number;

    ringGapPx?: number;
    maxPerRing?: number;
  },
): Map<NodeId, Pt> {
  const viewW = cfg?.viewW ?? 1000;
  const viewH = cfg?.viewH ?? 600;

  const nodeRadius = cfg?.nodeRadius ?? 16;
  const extraPad = cfg?.extraPad ?? 10;

  const padding = (cfg?.padding ?? 40) + nodeRadius + extraPad;

  // maximum usable radius (roughly) in the smaller dimension
  const outerR = Math.max(40, Math.min(viewW, viewH) / 2 - padding);

  const ringGapPx = cfg?.ringGapPx ?? Math.max(18, nodeRadius * 2.2);

  // estimate max nodes per ring so labels don't overlap too badly
  const circumference = 2 * Math.PI * outerR;
  const minArc = Math.max(2 * nodeRadius + 10, nodeRadius * 2.6);
  const autoMaxPerRing = Math.max(6, Math.floor(circumference / minArc));

  const maxPerRing = cfg?.maxPerRing ?? autoMaxPerRing;

  const out = new Map<NodeId, Pt>();

  let idx = 0;
  let ring = 0;

  while (idx < nodes.length) {
    const chunk = nodes.slice(idx, idx + maxPerRing);
    idx += chunk.length;

    // shrink inward per ring
    const ringScale = Math.max(
      0.2,
      1 - (ringGapPx * ring) / Math.max(1, outerR),
    );

    const ringPos = computePolygonLayout(chunk, {
      viewW,
      viewH,
      padding,
      startAngleRad: cfg?.startAngleRad,
      nodeRadius,
      extraPad,
      radiusScale: (cfg?.radiusScale ?? 1) * ringScale,
      sides: 8,
      polygonness: 0.85,
    });

    for (const [id, p] of ringPos.entries()) out.set(id, p);

    ring += 1;
  }

  return out;
}

export function curvedMidpoint(x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;

  const nx = -dy / dist;
  const ny = dx / dist;

  const bend = Math.min(16, Math.max(5, dist * 0.045));
  const mx = (x1 + x2) / 2 + nx * bend;
  const my = (y1 + y2) / 2 + ny * bend;

  // quadratic bezier point at t=0.5:
  // B(t)=(1-t)^2 P0 + 2(1-t)t C + t^2 P1
  const t = 0.5;
  const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
  const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;

  return { x: bx, y: by };
}

export function curvedLabelPoint(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  offsetPx: number,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;

  const nx = -dy / dist;
  const ny = dx / dist;

  const bend = Math.min(16, Math.max(5, dist * 0.045));
  const mx = (x1 + x2) / 2 + nx * bend;
  const my = (y1 + y2) / 2 + ny * bend;

  // quadratic Bezier at t=0.5
  const t = 0.5;
  const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
  const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;

  // push label away from the edge along the normal
  return { x: bx + nx * offsetPx, y: by + ny * offsetPx };
}

export function curvedPath(x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;

  const nx = -dy / dist;
  const ny = dx / dist;

  const bend = Math.min(16, Math.max(5, dist * 0.045));
  const mx = (x1 + x2) / 2 + nx * bend;
  const my = (y1 + y2) / 2 + ny * bend;

  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}
