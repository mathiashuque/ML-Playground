import type { MarkerShape } from "@/lib/ml/palette";

interface MarkerProps {
  x: number;
  y: number;
  shape: MarkerShape;
  color: string;
  size?: number;
  strokeOnly?: boolean;
  className?: string;
}

/**
 * Renders one of a small fixed set of marker shapes so class/cluster
 * identity never depends on color alone. Every mark carries a 2px ring in
 * the surface color (dataviz mark spec) so it stays legible where points
 * overlap.
 */
export function Marker({ x, y, shape, color, size = 6, strokeOnly = false, className }: MarkerProps) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(size) || size <= 0) {
    return null;
  }

  const fill = strokeOnly ? "none" : color;
  const stroke = strokeOnly ? color : "var(--surface)";
  const strokeWidth = strokeOnly ? 2 : 2;

  switch (shape) {
    case "circle":
      return (
        <circle
          cx={x}
          cy={y}
          r={size}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          className={className}
        />
      );
    case "square":
      return (
        <rect
          x={x - size}
          y={y - size}
          width={size * 2}
          height={size * 2}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          className={className}
        />
      );
    case "triangle":
      return (
        <polygon
          points={`${x},${y - size * 1.15} ${x - size} ,${y + size * 0.85} ${x + size},${y + size * 0.85}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          className={className}
        />
      );
    case "diamond":
      return (
        <polygon
          points={`${x},${y - size * 1.15} ${x + size * 1.15},${y} ${x},${y + size * 1.15} ${x - size * 1.15},${y}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          className={className}
        />
      );
    case "cross":
      return (
        <path
          d={`M ${x - size} ${y - size} L ${x + size} ${y + size} M ${x + size} ${y - size} L ${x - size} ${y + size}`}
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
          className={className}
        />
      );
    case "star": {
      const points = Array.from({ length: 10 }, (_, i) => {
        const radius = i % 2 === 0 ? size * 1.3 : size * 0.55;
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        return `${x + radius * Math.cos(angle)},${y + radius * Math.sin(angle)}`;
      }).join(" ");
      return (
        <polygon
          points={points}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          className={className}
        />
      );
    }
  }
}
