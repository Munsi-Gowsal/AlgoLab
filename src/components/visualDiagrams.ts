import type { DetectedMisconception, RevealedSolution } from '../../shared/types.js';
import type {
  TreeCalloutSpec,
  TreeEdgeSpec,
  TreeNodeSpec,
} from './IsometricTreeDiagram.js';

export interface WalkthroughStep {
  id: number;
  shortTitle: string;
  badge: string;
  title: string;
  paragraphs: string[];
  calloutBox?: {
    kind: 'picture' | 'remember';
    label: string;
    text: string;
  };
  nodes: TreeNodeSpec[];
  edges: TreeEdgeSpec[];
  callouts: TreeCalloutSpec[];
}

// Coordinates for standard 3-level balanced binary tree (15 nodes A..O)
const ROOT_3_NODES: TreeNodeSpec[] = [
  { id: 'A', label: 'A', x: 300, y: 120, highlighted: true },
  { id: 'B', label: 'B', x: 140, y: 195 },
  { id: 'C', label: 'C', x: 460, y: 195 },
];
const ROOT_3_EDGES: TreeEdgeSpec[] = [
  { from: 'A', to: 'B' },
  { from: 'A', to: 'C' },
];

const SEVEN_NODES: TreeNodeSpec[] = [
  { id: 'A', label: 'A', x: 300, y: 80 },
  { id: 'B', label: 'B', x: 175, y: 145 },
  { id: 'C', label: 'C', x: 425, y: 145 },
  { id: 'D', label: 'D', x: 105, y: 215, highlighted: true },
  { id: 'E', label: 'E', x: 245, y: 215 },
  { id: 'F', label: 'F', x: 355, y: 215 },
  { id: 'G', label: 'G', x: 495, y: 215 },
];
const SEVEN_EDGES: TreeEdgeSpec[] = [
  { from: 'A', to: 'B' },
  { from: 'A', to: 'C' },
  { from: 'B', to: 'D' },
  { from: 'B', to: 'E' },
  { from: 'C', to: 'F' },
  { from: 'C', to: 'G' },
];

const FIFTEEN_NODES: TreeNodeSpec[] = [
  { id: 'A', label: 'A', x: 300, y: 55 },
  { id: 'B', label: 'B', x: 185, y: 112 },
  { id: 'C', label: 'C', x: 415, y: 112 },
  { id: 'D', label: 'D', x: 118, y: 172 },
  { id: 'E', label: 'E', x: 248, y: 172 },
  { id: 'F', label: 'F', x: 352, y: 172 },
  { id: 'G', label: 'G', x: 482, y: 172 },
  { id: 'H', label: 'H', x: 64, y: 232 },
  { id: 'I', label: 'I', x: 152, y: 232 },
  { id: 'J', label: 'J', x: 214, y: 232 },
  { id: 'K', label: 'K', x: 282, y: 232 },
  { id: 'L', label: 'L', x: 320, y: 232 },
  { id: 'M', label: 'M', x: 386, y: 232 },
  { id: 'N', label: 'N', x: 446, y: 232 },
  { id: 'O', label: 'O', x: 534, y: 232 },
];
const FIFTEEN_EDGES: TreeEdgeSpec[] = [
  { from: 'A', to: 'B' },
  { from: 'A', to: 'C' },
  { from: 'B', to: 'D' },
  { from: 'B', to: 'E' },
  { from: 'C', to: 'F' },
  { from: 'C', to: 'G' },
  { from: 'D', to: 'H' },
  { from: 'D', to: 'I' },
  { from: 'E', to: 'J' },
  { from: 'E', to: 'K' },
  { from: 'F', to: 'L' },
  { from: 'F', to: 'M' },
  { from: 'G', to: 'N' },
  { from: 'G', to: 'O' },
];

const SKEWED_NODES: TreeNodeSpec[] = [
  { id: 'A', label: 'A', x: 245, y: 78 },
  { id: 'B', label: 'B', x: 115, y: 145 },
  { id: 'C', label: 'C', x: 365, y: 145 },
  { id: 'G', label: 'G', x: 445, y: 195 },
  { id: 'O', label: 'O', x: 525, y: 242, highlighted: true },
];
const SKEWED_EDGES: TreeEdgeSpec[] = [
  { from: 'A', to: 'B' },
  { from: 'A', to: 'C' },
  { from: 'C', to: 'G' },
  { from: 'G', to: 'O' },
];

export const CONCEPTUAL_WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    id: 1,
    shortTitle: 'One node, two children',
    badge: 'CONCEPT',
    title: 'One node, two children',
    paragraphs: [
      'A linear scan checks one item after another. Picking a middle check with two choices (left or right) turns that flat list into a binary decision tree.',
      'A is the root: the first middle index checked. B and C are its two child subranges.',
    ],
    calloutBox: {
      kind: 'picture',
      label: 'PICTURE IT',
      text: 'A family tree drawn with the first middle comparison at the top.',
    },
    nodes: ROOT_3_NODES,
    edges: ROOT_3_EDGES,
    callouts: [{ nodeId: 'A', text: 'the root', variant: 'accent', position: 'top' }],
  },
  {
    id: 2,
    shortTitle: 'It keeps branching',
    badge: 'CONCEPT',
    title: 'It keeps branching',
    paragraphs: [
      'Each half can split at its own middle index, and so on down until a single element remains.',
      'A node with no remaining range to split is a leaf. D, E, F and G are the leaves here: every search path ends at one.',
    ],
    nodes: SEVEN_NODES,
    edges: SEVEN_EDGES,
    callouts: [{ nodeId: 'D', text: 'a leaf', variant: 'accent', position: 'top' }],
  },
  {
    id: 3,
    shortTitle: 'Depth and height',
    badge: 'MEASURE',
    title: 'Depth and height',
    paragraphs: [
      "A node's depth is how many branches lie between it and the root. The root is at depth 0, its children at depth 1.",
      "The tree's height is the depth of its deepest leaf: here, 2. The maximum number of binary search comparisons depends directly on height.",
    ],
    nodes: SEVEN_NODES.map((n) => ({ ...n, highlighted: n.id === 'D' })),
    edges: SEVEN_EDGES,
    callouts: [
      { nodeId: 'A', text: 'depth 0', variant: 'neutral', position: 'left' },
      { nodeId: 'B', text: 'depth 1', variant: 'neutral', position: 'left' },
      { nodeId: 'D', text: 'depth 2', variant: 'neutral', position: 'left' },
    ],
  },
  {
    id: 4,
    shortTitle: 'Trees inside trees',
    badge: 'CONCEPT',
    title: 'Trees inside trees',
    paragraphs: [
      'When binary search updates low = mid + 1 or high = mid - 1, it discards half the tree and keeps only one subtree.',
      'Every remaining subrange behaves like a smaller binary search problem of its own.',
    ],
    nodes: SEVEN_NODES.map((n) => {
      const activeIds = new Set(['B', 'D', 'E']);
      return {
        ...n,
        highlighted: n.id === 'B',
        dimmed: !activeIds.has(n.id),
      };
    }),
    edges: SEVEN_EDGES.map((e) => ({
      ...e,
      dimmed: !(e.from === 'A' && e.to === 'B') && e.from !== 'B',
    })),
    callouts: [{ nodeId: 'B', text: 'a subtree', variant: 'accent', position: 'top' }],
  },
  {
    id: 5,
    shortTitle: 'How much fits',
    badge: 'GROWTH',
    title: 'How much fits',
    paragraphs: [
      'Every level can hold twice as many nodes as the one above: 1, 2, 4, 8. One extra comparison roughly doubles the array size you can search.',
      'A tree of height 3 covers 15 items, and height 20 covers over a million. Most items sit only a few steps from the root.',
    ],
    calloutBox: {
      kind: 'remember',
      label: 'REMEMBER',
      text: 'n items fit in height ~ log2(n). That halving is where O(log n) speed comes from.',
    },
    nodes: FIFTEEN_NODES,
    edges: FIFTEEN_EDGES,
    callouts: [
      { nodeId: 'A', text: 'depth 0', variant: 'neutral', position: 'left' },
      { nodeId: 'B', text: 'depth 1', variant: 'neutral', position: 'left' },
      { nodeId: 'D', text: 'depth 2', variant: 'neutral', position: 'left' },
      { nodeId: 'H', text: 'depth 3', variant: 'neutral', position: 'left' },
    ],
  },
  {
    id: 6,
    shortTitle: 'Not always tidy',
    badge: 'WATCH OUT',
    title: 'Not always tidy',
    paragraphs: [
      'A search path does not stop early just because one side is empty or only one index remains.',
      'Even when low == high at the final leaf O, binary search still inspects that node before concluding.',
    ],
    calloutBox: {
      kind: 'remember',
      label: 'WATCH OUT',
      text: 'Continue while low <= high. Stopping at low == high skips checking the last leaf.',
    },
    nodes: SKEWED_NODES,
    edges: SKEWED_EDGES,
    callouts: [
      { nodeId: 'A', text: 'depth 0', variant: 'neutral', position: 'left' },
      { nodeId: 'B', text: 'depth 1', variant: 'neutral', position: 'left' },
      { nodeId: 'G', text: 'depth 2', variant: 'neutral', position: 'right' },
      { nodeId: 'O', text: 'depth 3', variant: 'neutral', position: 'right' },
    ],
  },
];

/**
 * Build a 6-step visual walkthrough grounded in the server-revealed solution steps.
 * Only called after the server reveals `view.solution`.
 */
export function buildSolutionWalkthroughSteps(
  solution: RevealedSolution,
): WalkthroughStep[] {
  const s1 = solution.steps[0];
  const s2 = solution.steps[1] ?? s1;
  const s3 = solution.steps[solution.steps.length - 1] ?? s2;

  if (!s1) {
    return CONCEPTUAL_WALKTHROUGH_STEPS;
  }

  return [
    {
      id: 1,
      shortTitle: 'Root mid check',
      badge: 'STEP 1',
      title: 'Start at the root middle index',
      paragraphs: [
        `Start with low = ${s1.low} and high = ${s1.high}. Integer floor division picks mid = ${s1.mid}, where arr[${s1.mid}] = ${s1.value}.`,
        `Comparing ${s1.value} against the target decides which child subtree stays active (${s1.decision}).`,
      ],
      calloutBox: {
        kind: 'picture',
        label: 'PICTURE IT',
        text: `The root node splits [${s1.low}..${s1.high}] into left and right halves at mid ${s1.mid}.`,
      },
      nodes: [
        { id: 'R', label: `m${s1.mid}`, x: 300, y: 120, highlighted: true },
        { id: 'L', label: 'L', x: 140, y: 195 },
        { id: 'Ri', label: 'R', x: 460, y: 195 },
      ],
      edges: [
        { from: 'R', to: 'L' },
        { from: 'R', to: 'Ri' },
      ],
      callouts: [{ nodeId: 'R', text: `mid ${s1.mid} (${s1.value})`, variant: 'accent', position: 'top' }],
    },
    {
      id: 2,
      shortTitle: 'Discard half',
      badge: 'SUBTREE',
      title: 'Eliminate one half, update bounds',
      paragraphs: [
        `Because ${s1.decision}, the entire left subtree is discarded and bounds tighten to low = ${s2.low}, high = ${s2.high}.`,
        `Inside this remaining subtree, the next middle index is mid = ${s2.mid} with arr[${s2.mid}] = ${s2.value}.`,
      ],
      nodes: [
        { id: 'R', label: `m${s1.mid}`, x: 300, y: 82, dimmed: true },
        { id: 'L', label: 'L', x: 165, y: 150, dimmed: true },
        { id: 'Ri', label: `m${s2.mid}`, x: 435, y: 150, highlighted: true },
        { id: 'RL', label: `m${s3.mid}`, x: 355, y: 222 },
        { id: 'RR', label: 'R', x: 505, y: 222 },
      ],
      edges: [
        { from: 'R', to: 'L', dimmed: true },
        { from: 'R', to: 'Ri' },
        { from: 'Ri', to: 'RL' },
        { from: 'Ri', to: 'RR' },
      ],
      callouts: [{ nodeId: 'Ri', text: 'active subtree', variant: 'accent', position: 'top' }],
    },
    {
      id: 3,
      shortTitle: 'Inspect the leaf',
      badge: 'MATCH',
      title: 'Check when low == high',
      paragraphs: [
        `At low = ${s3.low} and high = ${s3.high}, only one index remains. Binary search still inspects mid = ${s3.mid}.`,
        `Here arr[${s3.mid}] = ${s3.value} (${s3.decision}), returning index ${solution.finalIndex}.`,
      ],
      calloutBox: {
        kind: 'remember',
        label: 'REMEMBER',
        text: 'A leaf node (low == high) is still an uninspected element—always check while low <= high.',
      },
      nodes: [
        { id: 'R', label: `m${s1.mid}`, x: 300, y: 82, dimmed: true },
        { id: 'L', label: 'L', x: 165, y: 150, dimmed: true },
        { id: 'Ri', label: `m${s2.mid}`, x: 435, y: 150 },
        { id: 'RL', label: `m${s3.mid}`, x: 355, y: 222, highlighted: true },
        { id: 'RR', label: 'R', x: 505, y: 222, dimmed: true },
      ],
      edges: [
        { from: 'R', to: 'L', dimmed: true },
        { from: 'R', to: 'Ri' },
        { from: 'Ri', to: 'RL' },
        { from: 'Ri', to: 'RR', dimmed: true },
      ],
      callouts: [{ nodeId: 'RL', text: `index ${solution.finalIndex}`, variant: 'accent', position: 'left' }],
    },
    {
      id: 4,
      shortTitle: 'Depth & checks',
      badge: 'MEASURE',
      title: 'Depth tracks comparisons',
      paragraphs: [
        `Each level from the root adds one middle inspection: depth 0 (${s1.mid}), depth 1 (${s2.mid}), depth 2 (${s3.mid}).`,
        `Total middle elements inspected: ${solution.inspectedCount}.`,
      ],
      nodes: [
        { id: 'R', label: `m${s1.mid}`, x: 300, y: 82 },
        { id: 'L', label: 'L', x: 165, y: 150, dimmed: true },
        { id: 'Ri', label: `m${s2.mid}`, x: 435, y: 150 },
        { id: 'RL', label: `m${s3.mid}`, x: 355, y: 222, highlighted: true },
      ],
      edges: [
        { from: 'R', to: 'L', dimmed: true },
        { from: 'R', to: 'Ri' },
        { from: 'Ri', to: 'RL' },
      ],
      callouts: [
        { nodeId: 'R', text: 'depth 0', variant: 'neutral', position: 'left' },
        { nodeId: 'Ri', text: 'depth 1', variant: 'neutral', position: 'right' },
        { nodeId: 'RL', text: 'depth 2', variant: 'neutral', position: 'left' },
      ],
    },
    CONCEPTUAL_WALKTHROUGH_STEPS[4],
    CONCEPTUAL_WALKTHROUGH_STEPS[5],
  ];
}

export interface HintDiagramSpec {
  title: string;
  caption: string;
  nodes: TreeNodeSpec[];
  edges: TreeEdgeSpec[];
  callouts: TreeCalloutSpec[];
}

/**
 * Conceptual-only mini diagram for active tutor turns (zero practice-problem answer leaks).
 */
export function getConceptualHintDiagram(
  misconceptions: DetectedMisconception[],
): HintDiagramSpec {
  const unresolved = misconceptions.find((m) => !m.resolved) ?? misconceptions[0];

  if (unresolved?.id === 'M2') {
    return {
      title: 'Middle Index Choice',
      caption: 'Binary search splits the active [low..high] range at its center node using floor((low + high) / 2).',
      nodes: ROOT_3_NODES,
      edges: ROOT_3_EDGES,
      callouts: [{ nodeId: 'A', text: 'mid = floor', variant: 'accent', position: 'top' }],
    };
  }

  if (unresolved?.id === 'M3') {
    return {
      title: 'Half Elimination (Subtree)',
      caption: 'After comparing arr[mid] with the target, discard that half and set low = mid + 1 or high = mid - 1.',
      nodes: SEVEN_NODES.map((n) => ({
        ...n,
        highlighted: n.id === 'B',
        dimmed: !['B', 'D', 'E'].includes(n.id),
      })),
      edges: SEVEN_EDGES.map((e) => ({
        ...e,
        dimmed: !(e.from === 'A' && e.to === 'B') && e.from !== 'B',
      })),
      callouts: [{ nodeId: 'B', text: 'active half', variant: 'accent', position: 'top' }],
    };
  }

  if (unresolved?.id === 'M4') {
    return {
      title: 'Stopping Condition (low <= high)',
      caption: 'When low == high, one leaf node still remains and must be checked before the loop stops.',
      nodes: SKEWED_NODES,
      edges: SKEWED_EDGES,
      callouts: [{ nodeId: 'O', text: 'check leaf', variant: 'accent', position: 'left' }],
    };
  }

  if (unresolved?.id === 'M1') {
    return {
      title: 'Sorted Prerequisite',
      caption: 'Halving only works if every element in the left subtree is <= root and right subtree is >= root.',
      nodes: ROOT_3_NODES,
      edges: ROOT_3_EDGES,
      callouts: [
        { nodeId: 'B', text: '<= root', variant: 'neutral', position: 'left' },
        { nodeId: 'C', text: '>= root', variant: 'neutral', position: 'right' },
      ],
    };
  }

  return {
    title: 'Binary Decision Tree',
    caption: 'Each middle comparison splits the remaining sorted array into two smaller subtrees.',
    nodes: SEVEN_NODES,
    edges: SEVEN_EDGES,
    callouts: [{ nodeId: 'A', text: 'the root', variant: 'accent', position: 'top' }],
  };
}
