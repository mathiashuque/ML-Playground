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

export function computeResponsiveGraphMetrics(args: {
  nodeCount: number;
  edgeCount?: number;
  viewW: number;
  viewH: number;
}) {
  const { nodeCount: n, edgeCount = 0, viewW, viewH } = args;

  const minDim = Math.max(1, Math.min(viewW, viewH));
  const densityN = Math.sqrt(Math.max(1, n));

  // edges per node (rough density)
  const ePerNode = edgeCount / Math.max(1, n);
  const densityE = Math.sqrt(Math.max(1, ePerNode));

  const base = minDim / (6 + densityN + 0.9 * densityE);

  const r = clamp(Math.round(base * 0.5), 8, 34);

  // nodeSize is what dagre should assume (diameter + padding)
  const strokeAndAir = 10;
  const nodeSize = r * 2 + strokeAndAir;

  // spacing also shrinks with r
  const nFactor = clamp(Math.round(6 + Math.sqrt(n) * 3), 10, 28); // grows with n
  const nodesep = clamp(Math.round(r * 0.35 + nFactor), 12, 42);
  const ranksep = clamp(Math.round(r * 0.55 + nFactor * 0.8), 12, 46);

  // shorter edges for dense graphs
  const desiredEdgePx = clamp(Math.round(r * 3.1), 55, 150);

  // padding for fitting bounds
  const extraPadPx = clamp(Math.round(r * 0.5), 10, 24);

  // text size
  const fontSize = clamp(Math.round(r * 0.5), 8, 18);

  return { r, nodeSize, nodesep, ranksep, desiredEdgePx, extraPadPx, fontSize };
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

export function computeCircularLayout(
  nodes: GraphNode[],
  cfg?: {
    viewW?: number;
    viewH?: number;
    padding?: number;
    startAngleRad?: number;
    rx?: number;
    ry?: number;
    /** IMPORTANT: pass your rendered node radius (e.g. NODE_R) */
    nodeRadius?: number;
    /** stroke/glow safety */
    extraPad?: number;
  },
): Map<NodeId, Pt> {
  const viewW = cfg?.viewW ?? 1000;
  const viewH = cfg?.viewH ?? 600;
  const start = cfg?.startAngleRad ?? -Math.PI / 2;

  const nodeRadius = cfg?.nodeRadius ?? 0;
  const extraPad = cfg?.extraPad ?? 10;

  // padding now includes node extents so circles don't clip
  const padding = (cfg?.padding ?? 40) + nodeRadius + extraPad;

  const cx = viewW / 2;
  const cy = viewH / 2;

  const maxRx = Math.max(40, viewW / 2 - padding);
  const maxRy = Math.max(40, viewH / 2 - padding);

  const n = Math.max(3, nodes.length);
  const base = n <= 4 ? 0.55 : n <= 6 ? 0.62 : n <= 8 ? 0.68 : 0.72;

  const rx = cfg?.rx ?? maxRx * base;
  const ry = cfg?.ry ?? maxRy * base;

  const out = new Map<NodeId, Pt>();
  for (let i = 0; i < nodes.length; i++) {
    const a = start + (i * 2 * Math.PI) / nodes.length;
    out.set(nodes[i].id, {
      x: cx + rx * Math.cos(a),
      y: cy + ry * Math.sin(a),
    });
  }
  return out;
}

export function computeRadialLayout(
  nodes: GraphNode[],
  cfg?: {
    viewW?: number;
    viewH?: number;
    padding?: number;
    startAngleRad?: number;
    nodeRadius?: number;
    extraPad?: number;
    ringGapPx?: number; // spacing between rings
    maxPerRing?: number; // optional override
  },
): Map<NodeId, Pt> {
  const viewW = cfg?.viewW ?? 1000;
  const viewH = cfg?.viewH ?? 600;
  const start = cfg?.startAngleRad ?? -Math.PI / 2;

  const nodeRadius = cfg?.nodeRadius ?? 16;
  const extraPad = cfg?.extraPad ?? 10;
  const padding = (cfg?.padding ?? 40) + nodeRadius + extraPad;

  const cx = viewW / 2;
  const cy = viewH / 2;

  const maxRx = Math.max(40, viewW / 2 - padding);
  const maxRy = Math.max(40, viewH / 2 - padding);

  const ringGapPx = cfg?.ringGapPx ?? Math.max(18, nodeRadius * 2.2);

  // estimate how many nodes fit on the outer ring without overlap
  const outerR = Math.min(maxRx, maxRy);
  const circumference = 2 * Math.PI * outerR;
  const minArc = Math.max(2 * nodeRadius + 8, nodeRadius * 2.4);
  const autoMaxPerRing = Math.max(6, Math.floor(circumference / minArc));

  const maxPerRing = cfg?.maxPerRing ?? autoMaxPerRing;

  // split nodes into rings
  const rings: GraphNode[][] = [];
  for (let i = 0; i < nodes.length; i += maxPerRing) {
    rings.push(nodes.slice(i, i + maxPerRing));
  }

  // radii per ring: outer -> inner
  const out = new Map<NodeId, Pt>();
  for (let ringIdx = 0; ringIdx < rings.length; ringIdx++) {
    const ring = rings[ringIdx];
    const rBase = outerR - ringIdx * ringGapPx;

    // avoid collapsing rings into the center
    const r = Math.max(nodeRadius * 2 + 10, rBase);

    // slight ellipse to match container
    const rx = Math.min(maxRx, r);
    const ry = Math.min(maxRy, r * (maxRy / Math.max(1, maxRx)));

    for (let i = 0; i < ring.length; i++) {
      const a = start + (i * 2 * Math.PI) / ring.length;
      out.set(ring[i].id, {
        x: cx + rx * Math.cos(a),
        y: cy + ry * Math.sin(a),
      });
    }
  }

  return out;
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
