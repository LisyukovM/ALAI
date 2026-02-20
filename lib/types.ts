export type DBStore = Record<string, Record<string, Record<string, number>>>;

export type DetailRow = {
  rc: string;
  route: string;
  lateOrder: number;
  oneC: number;
  slShipment: number;
  returnsKg: number;
  fullReturnKg: number;
  uniqueTT: number;
  shippedKg: number;
  corrections: number;
  strikethroughs: number;
  productionFault: number;
  logisticCuts: number;
  week: string;
  direction: string;
};

export type ParsedWorkbook = {
  db: DBStore;
  details: DetailRow[];
  weeks: string[];
  rcs: string[];
  fileName?: string;
};

export type AggregationFilters = {
  rc?: string;
  weeks?: string[];
};

export type RouteAgg = {
  route: string;
  weeksCount: number;
  shippedKg: number;
  returnsKg: number;
  fullReturnKg: number;
  returnPct: number;
  directions: string[];
};

export type DirectionAgg = {
  direction: string;
  shippedKg: number;
  returnsKg: number;
  returnPct: number;
  routesCount: number;
};

export type ControlScoreWeights = {
  w1: number;
  w2: number;
  w3: number;
};

export type RouteAggWithScore = RouteAgg & {
  score: number;
};

export type AgentArtifact =
  | { type: "kpi"; data: Record<string, string | number> }
  | { type: "table"; title: string; columns: string[]; rows: Array<Record<string, string | number>> }
  | { type: "trend"; title: string; points: Array<Record<string, string | number>> };

export type AgentResponse = {
  text: string;
  followUps: string[];
  artifacts: AgentArtifact[];
};
