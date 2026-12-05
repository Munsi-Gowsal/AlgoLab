import { useId } from 'react';

export interface TreeNodeSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  highlighted?: boolean;
  dimmed?: boolean;
}

export interface TreeEdgeSpec {
  from: string;
  to: string;
  dimmed?: boolean;
}

export interface TreeCalloutSpec {
  nodeId: string;
  text: string;
  variant: 'accent' | 'neutral';
  position: 'top' | 'left' | 'right';
}

interface IsometricTreeDiagramProps {
  nodes: TreeNodeSpec[];
  edges: TreeEdgeSpec[];
  callouts?: TreeCalloutSpec[];
  animationKey: string | number;
  compact?: boolean;
  ariaLabel?: string;
}

const CUBE_RX = 22;
const CUBE_RY = 12;
const CUBE_H = 24;

export function IsometricTreeDiagram({
  nodes,
  edges,
  callouts = [],
  animationKey,
  compact = false,
  ariaLabel = 'Animated binary tree diagram',
}: IsometricTreeDiagramProps) {
  const patternId = useId().replace(/:/g, '');
  const hatchActiveId = `hatch-active-${patternId}`;
  const hatchDimId = `hatch-dim-${patternId}`;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const viewBox = compact ? '40 20 520 225' : '0 0 600 300';

  return (
    <div
      className={`isometric-grid relative overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] transition-colors duration-150 ${
        compact ? 'p-2' : 'p-3 sm:p-4'
      }`}
    >
      <svg
        viewBox={viewBox}
        role="img"
        aria-label={ariaLabel}
        className={`w-full select-none ${compact ? 'max-h-44' : 'max-h-72'}`}
      >
        <defs>
          <pattern
            id={hatchActiveId}
            width="6"
            height="6"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <rect width="6" height="6" fill="var(--bg-card)" />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="var(--accent-primary)"
              strokeWidth="3.2"
            />
          </pattern>
          <pattern
            id={hatchDimId}
            width="6"
            height="6"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <rect width="6" height="6" fill="var(--bg-secondary)" />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="var(--border-color)"
              strokeWidth="2.5"
            />
          </pattern>
        </defs>

        <g key={animationKey}>
          {/* Connecting edges */}
          {edges.map((edge, idx) => {
            const fromNode = nodeMap.get(edge.from);
            const toNode = nodeMap.get(edge.to);
            if (!fromNode || !toNode) return null;

            const isRight = toNode.x > fromNode.x;
            const x1 = isRight ? fromNode.x + CUBE_RX * 0.45 : fromNode.x - CUBE_RX * 0.45;
            const y1 = fromNode.y + CUBE_RY + CUBE_H * 0.72;
            const x2 = toNode.x;
            const y2 = toNode.y + 2;

            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={edge.dimmed ? 'var(--border-color)' : 'var(--text-primary)'}
                strokeWidth={edge.dimmed ? 1.5 : 2}
                strokeLinecap="round"
                opacity={edge.dimmed ? 0.55 : 0.9}
                className="animate-tree-edge"
                style={{ animationDelay: `${idx * 45}ms` }}
              />
            );
          })}

          {/* Isometric cube nodes */}
          {nodes.map((node, idx) => {
            const { x, y, label, highlighted, dimmed } = node;
            const topFace = `${x},${y - CUBE_RY} ${x + CUBE_RX},${y} ${x},${y + CUBE_RY} ${x - CUBE_RX},${y}`;
            const leftFace = `${x - CUBE_RX},${y} ${x},${y + CUBE_RY} ${x},${y + CUBE_RY + CUBE_H} ${x - CUBE_RX},${y + CUBE_H}`;
            const rightFace = `${x},${y + CUBE_RY} ${x + CUBE_RX},${y} ${x + CUBE_RX},${y + CUBE_H} ${x},${y + CUBE_RY + CUBE_H}`;

            const strokeColor = dimmed ? 'var(--border-color)' : 'var(--text-primary)';
            const topFill = dimmed
              ? 'var(--bg-secondary)'
              : highlighted
                ? 'var(--accent-bg)'
                : 'var(--bg-card)';
            const leftFill = dimmed ? 'var(--bg-secondary)' : 'var(--bg-card)';
            const rightFill = dimmed ? `url(#${hatchDimId})` : `url(#${hatchActiveId})`;
            const textColor = dimmed ? 'var(--text-secondary)' : 'var(--text-primary)';
            const fontSize = label.length > 2 ? 11 : 14;

            return (
              <g
                key={node.id}
                className="animate-tree-node"
                style={{
                  animationDelay: `${idx * 55}ms`,
                  opacity: dimmed ? 0.48 : 1,
                }}
              >
                <polygon
                  points={topFace}
                  fill={topFill}
                  stroke={strokeColor}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <polygon
                  points={leftFace}
                  fill={leftFill}
                  stroke={strokeColor}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <polygon
                  points={rightFace}
                  fill={rightFill}
                  stroke={strokeColor}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <text
                  x={x - CUBE_RX * 0.48}
                  y={y + CUBE_RY * 0.5 + CUBE_H * 0.54}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={textColor}
                  fontSize={fontSize}
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Floating callout pills */}
          {callouts.map((callout, idx) => {
            const node = nodeMap.get(callout.nodeId);
            if (!node) return null;

            const isAccent = callout.variant === 'accent';
            const pillFill = isAccent ? 'var(--accent-primary)' : 'var(--bg-secondary)';
            const pillText = isAccent ? 'var(--text-on-accent)' : 'var(--text-primary)';
            const pillStroke = isAccent ? 'var(--accent-primary)' : 'var(--border-color)';
            const lineColor = isAccent ? 'var(--accent-primary)' : 'var(--text-secondary)';
            const pillWidth = Math.max(66, callout.text.length * 7.4 + 22);
            const pillHeight = 24;

            if (callout.position === 'top') {
              const dotX = node.x;
              const dotY = node.y - 1;
              const pillX = node.x - pillWidth / 2;
              const pillY = node.y - CUBE_RY - 48;
              return (
                <g
                  key={`${callout.nodeId}-${callout.text}`}
                  className="animate-tree-callout"
                  style={{ animationDelay: `${160 + idx * 60}ms` }}
                >
                  <line
                    x1={dotX}
                    y1={dotY}
                    x2={dotX}
                    y2={pillY + pillHeight}
                    stroke={lineColor}
                    strokeWidth="1.5"
                  />
                  <circle cx={dotX} cy={dotY} r="3" fill={lineColor} />
                  <rect
                    x={pillX}
                    y={pillY}
                    width={pillWidth}
                    height={pillHeight}
                    rx="7"
                    fill={pillFill}
                    stroke={pillStroke}
                    strokeWidth="1"
                  />
                  <text
                    x={node.x}
                    y={pillY + pillHeight / 2 + 0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={pillText}
                    fontSize="11.5"
                    fontWeight="600"
                  >
                    {callout.text}
                  </text>
                </g>
              );
            }

            const isLeft = callout.position === 'left';
            const dotX = isLeft ? node.x - CUBE_RX + 2 : node.x + CUBE_RX - 2;
            const dotY = node.y + CUBE_H * 0.45;
            const pillX = isLeft ? dotX - 24 - pillWidth : dotX + 24;
            const pillY = dotY - pillHeight / 2;
            const lineEndX = isLeft ? pillX + pillWidth : pillX;

            return (
              <g
                key={`${callout.nodeId}-${callout.text}`}
                className="animate-tree-callout"
                style={{ animationDelay: `${160 + idx * 60}ms` }}
              >
                <line
                  x1={dotX}
                  y1={dotY}
                  x2={lineEndX}
                  y2={dotY}
                  stroke={lineColor}
                  strokeWidth="1.5"
                />
                <circle cx={dotX} cy={dotY} r="3" fill={lineColor} />
                <rect
                  x={pillX}
                  y={pillY}
                  width={pillWidth}
                  height={pillHeight}
                  rx="7"
                  fill={pillFill}
                  stroke={pillStroke}
                  strokeWidth="1"
                />
                <text
                  x={pillX + pillWidth / 2}
                  y={dotY + 0.5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={pillText}
                  fontSize="11.5"
                  fontWeight="600"
                >
                  {callout.text}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
