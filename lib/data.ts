import * as XLSX from "xlsx";
import {
  AggregationFilters,
  ControlScoreWeights,
  DBStore,
  DetailRow,
  DirectionAgg,
  ParsedWorkbook,
  RouteAgg,
  RouteAggWithScore
} from "@/lib/types";
import { parseNumber } from "@/lib/utils";

const weekRegex = /^\d{2}\s*\(/;

const metricMap: Record<string, string> = {
  "Первичный заказ (кг)": "primaryOrderKg",
  "Отгружено (кг)": "shippedKg",
  "SL отгрузки (%)": "slShipmentPct",
  "Возвраты (кг)": "returnsKg",
  "Принято в ТТ (кг)": "acceptedKg",
  "SL приемки (%)": "slAcceptancePct",
  "100% возвраты (кг)": "fullReturnKg",
  "Недоставленные ТТ (шт)": "undeliveredTT",
  "Списания (кг)": "writeOffKg"
};

export function parseWorkbook(file: ArrayBuffer, fileName?: string): ParsedWorkbook {
  const workbook = XLSX.read(file, { type: "array" });
  const dbSheet = workbook.Sheets.DB;
  const detailsSheet = workbook.Sheets["Данные"];

  if (!dbSheet || !detailsSheet) throw new Error("Не найдены листы DB или Данные");

  const dbRows = XLSX.utils.sheet_to_json<(string | number)[]>(dbSheet, { header: 1 });
  const detailRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(detailsSheet, { raw: false });

  const weekCols: { index: number; week: string }[] = [];
  (dbRows[0] ?? []).forEach((cell, index) => {
    const value = String(cell ?? "").trim();
    if (weekRegex.test(value)) weekCols.push({ index, week: value.slice(0, 2) });
  });

  const db: DBStore = {};
  let currentRc = "";
  for (let i = 1; i < dbRows.length; i += 1) {
    const row = dbRows[i] ?? [];
    const firstCell = String(row[0] ?? "").trim();

    if (firstCell && !metricMap[firstCell]) {
      currentRc = firstCell;
      db[currentRc] = db[currentRc] ?? {};
      continue;
    }
    if (!currentRc || !metricMap[firstCell]) continue;

    const metricKey = metricMap[firstCell];
    weekCols.forEach(({ index, week }) => {
      db[currentRc][week] = db[currentRc][week] ?? {};
      db[currentRc][week][metricKey] = parseNumber(row[index]);
    });
  }

  const details: DetailRow[] = detailRows.map((row) => ({
    rc: String(row["Склад-группа"] ?? "").trim(),
    route: String(row["Маршрут"] ?? "").trim(),
    lateOrder: parseNumber(row["Поздний заказ"]),
    oneC: parseNumber(row["По 1С"]),
    slShipment: parseNumber(row["SL % по отгрузке"]),
    returnsKg: parseNumber(row["Возврат"]),
    fullReturnKg: parseNumber(row["100% возврат"]),
    uniqueTT: parseNumber(row["Количество Уникальная ТТ"]),
    shippedKg: parseNumber(row["Отгружено"]),
    corrections: parseNumber(row["Корректировки"]),
    strikethroughs: parseNumber(row["Вычерки"]),
    productionFault: parseNumber(row["По вине производства"]),
    logisticCuts: parseNumber(row["Подрезки логистики"]),
    week: String(row["Неделя"] ?? "").slice(0, 2),
    direction: String(row["Направление"] ?? "").trim()
  }));

  const weeks = Array.from(new Set(weekCols.map((w) => w.week))).sort();
  const rcs = Array.from(new Set(details.map((d) => d.rc).filter(Boolean))).sort();

  return { db, details, weeks, rcs, fileName };
}

const applyFilters = (details: DetailRow[], filters: AggregationFilters) =>
  details.filter((row) => {
    if (filters.rc && row.rc !== filters.rc) return false;
    if (filters.weeks?.length && !filters.weeks.includes(row.week)) return false;
    return true;
  });

export function aggRoutes(details: DetailRow[], filters: AggregationFilters): RouteAgg[] {
  const rows = applyFilters(details, filters);
  const map = new Map<string, RouteAgg>();
  rows.forEach((row) => {
    const current = map.get(row.route) ?? {
      route: row.route,
      weeksCount: 0,
      shippedKg: 0,
      returnsKg: 0,
      fullReturnKg: 0,
      returnPct: 0,
      directions: []
    };
    current.shippedKg += row.shippedKg;
    current.returnsKg += row.returnsKg;
    current.fullReturnKg += row.fullReturnKg;
    if (!current.directions.includes(row.direction)) current.directions.push(row.direction);
    map.set(row.route, current);
  });

  return [...map.values()].map((item) => {
    const weeksSet = new Set(rows.filter((x) => x.route === item.route).map((x) => x.week));
    return {
      ...item,
      weeksCount: weeksSet.size,
      returnPct: item.shippedKg ? item.returnsKg / item.shippedKg : 0
    };
  });
}

export function aggDirections(details: DetailRow[], filters: AggregationFilters): DirectionAgg[] {
  const rows = applyFilters(details, filters);
  const map = new Map<string, DirectionAgg>();
  rows.forEach((row) => {
    const current = map.get(row.direction) ?? {
      direction: row.direction,
      shippedKg: 0,
      returnsKg: 0,
      returnPct: 0,
      routesCount: 0
    };
    current.shippedKg += row.shippedKg;
    current.returnsKg += row.returnsKg;
    map.set(row.direction, current);
  });

  return [...map.values()].map((item) => {
    const routeSet = new Set(rows.filter((x) => x.direction === item.direction).map((x) => x.route));
    return {
      ...item,
      routesCount: routeSet.size,
      returnPct: item.shippedKg ? item.returnsKg / item.shippedKg : 0
    };
  });
}

export function controlRoutes(
  details: DetailRow[],
  filters: AggregationFilters,
  nWeeks = 3,
  weights: ControlScoreWeights = { w1: 1, w2: 50, w3: 2 },
  repeatMinWeeks = 2
): RouteAggWithScore[] {
  const weeks = [...new Set(details.map((r) => r.week))].sort().slice(-nWeeks);
  const aggregated = aggRoutes(details, { ...filters, weeks });
  return aggregated
    .filter((r) => r.weeksCount >= repeatMinWeeks)
    .map((r) => ({
      ...r,
      score: weights.w1 * r.returnsKg + weights.w2 * r.returnPct * 1000 + weights.w3 * r.fullReturnKg
    }))
    .sort((a, b) => b.score - a.score);
}
