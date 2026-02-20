export type ParsedIntent =
  | { skillName: "skill_last_kpi"; args: Record<string, string | number> }
  | { skillName: "skill_control_routes"; args: Record<string, string | number> }
  | { skillName: "skill_drilldown_route"; args: Record<string, string | number> }
  | { skillName: "skill_top_routes"; args: Record<string, string | number> }
  | { skillName: "skill_top_directions"; args: Record<string, string | number> }
  | { skillName: "skill_week_trend"; args: Record<string, string | number> }
  | { skillName: "fallback"; args: Record<string, string | number> };

export function parseUserIntent(text: string): ParsedIntent {
  const normalized = text.toLowerCase();

  if (/последн(ие|ие показатели|ие kpi)|kpi/.test(normalized)) {
    return { skillName: "skill_last_kpi", args: {} };
  }

  const topWeeksMatch = normalized.match(/топ\s*(\d+).*(\d+)\s*нед/);
  if (topWeeksMatch) {
    return {
      skillName: "skill_control_routes",
      args: { topN: Number(topWeeksMatch[1]), lastNWeeks: Number(topWeeksMatch[2]) }
    };
  }

  const routeMatch = text.match(/(?:маршрут|route)\s*([A-Za-zА-Яа-я0-9_-]+)/i);
  if (/разбор/.test(normalized) && routeMatch) {
    return { skillName: "skill_drilldown_route", args: { route: routeMatch[1] } };
  }

  if (/направлен/.test(normalized)) return { skillName: "skill_top_directions", args: { topN: 10 } };
  if (/маршрут/.test(normalized)) return { skillName: "skill_top_routes", args: { topN: 10 } };
  if (/тренд|динамик/.test(normalized)) return { skillName: "skill_week_trend", args: {} };

  return { skillName: "fallback", args: {} };
}
