export type NodeId = string;

export type GraphNode = { id: NodeId; label?: string; x: number; y: number };

export type GraphEdge = {
  id?: string;
  from: NodeId;
  to: NodeId;
  directed?: boolean;
  weight?: number;
};

export type GraphRunGraph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};
