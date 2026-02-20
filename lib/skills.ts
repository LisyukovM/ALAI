import { aggDirections, aggRoutes, controlRoutes } from "@/lib/data";
import { AgentResponse, ParsedWorkbook } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

const followUps = ["Показать топ маршрутов", "Разобрать направление", "Экспорт CSV"];

export function skill_last_kpi(data: ParsedWorkbook, rc: string, lastWeek: string): AgentResponse {
  const metrics = data.db[rc]?.[lastWeek] ?? {};
  const slShipment = Number(metrics.slShipmentPct ?? 0);
  const slAcceptance = Number(metrics.slAcceptancePct ?? 0);
  return {
    text: `За ${lastWeek} неделю по ${rc}: SL отгрузки ${formatNumber(slShipment, 2)}%, возвраты ${formatNumber(Number(metrics.returnsKg ?? 0))} кг.`,
    followUps,
    artifacts: [
      {
        type: "kpi",
        data: {
          "Первичный заказ": formatNumber(Number(metrics.primaryOrderKg ?? 0)),
          Отгружено: formatNumber(Number(metrics.shippedKg ?? 0)),
          "SL отгрузки": `${formatNumber(slShipment, 2)}%`,
          Возвраты: formatNumber(Number(metrics.returnsKg ?? 0)),
          "SL приемки": `${formatNumber(slAcceptance, 2)}%`,
          "Потери на ТЛ": `${formatNumber(slAcceptance - slShipment, 2)} п.п.`,
          "100% возвраты": formatNumber(Number(metrics.fullReturnKg ?? 0))
        }
      }
    ]
  };
}

export function skill_week_trend(data: ParsedWorkbook, rc: string, weeks: string[]): AgentResponse {
  const points = weeks.map((week) => {
    const m = data.db[rc]?.[week] ?? {};
    return {
      week,
      slShipment: Number(m.slShipmentPct ?? 0),
      slAcceptance: Number(m.slAcceptancePct ?? 0),
      returns: Number(m.returnsKg ?? 0)
    };
  });
  return {
    text: `Построил тренд за ${weeks.length} недель по ${rc}.`,
    followUps,
    artifacts: [{ type: "trend", title: "SL и возвраты", points }]
  };
}

export function skill_top_routes(data: ParsedWorkbook, rc: string, weeks: string[], topN = 10): AgentResponse {
  const rows = aggRoutes(data.details, { rc, weeks })
    .sort((a, b) => b.returnsKg - a.returnsKg)
    .slice(0, topN)
    .map((r) => ({
      Маршрут: r.route,
      "Возвраты, кг": formatNumber(r.returnsKg),
      "% возврата": `${formatNumber(r.returnPct * 100, 2)}%`
    }));

  return {
    text: `ТОП ${topN} маршрутов на контроль готов.`,
    followUps,
    artifacts: [{ type: "table", title: "Top routes", columns: ["Маршрут", "Возвраты, кг", "% возврата"], rows }]
  };
}

export function skill_top_directions(data: ParsedWorkbook, rc: string, weeks: string[], topN = 10): AgentResponse {
  const rows = aggDirections(data.details, { rc, weeks })
    .sort((a, b) => b.returnsKg - a.returnsKg)
    .slice(0, topN)
    .map((d) => ({
      Направление: d.direction,
      "Возвраты, кг": formatNumber(d.returnsKg),
      "% возврата": `${formatNumber(d.returnPct * 100, 2)}%`
    }));
  return {
    text: `Проблемные направления выделены: ТОП ${topN}.`,
    followUps,
    artifacts: [{ type: "table", title: "Top directions", columns: ["Направление", "Возвраты, кг", "% возврата"], rows }]
  };
}

export function skill_control_routes(data: ParsedWorkbook, rc: string, lastNWeeks = 3, topN = 10): AgentResponse {
  const rows = controlRoutes(data.details, { rc }, lastNWeeks)
    .slice(0, topN)
    .map((r) => ({
      Маршрут: r.route,
      "Возвраты, кг": formatNumber(r.returnsKg),
      Score: formatNumber(r.score, 1),
      "Недель в риске": r.weeksCount
    }));

  return {
    text: `Контроль рейсов: выбрал ${rows.length} маршрутов за ${lastNWeeks} недели.`,
    followUps,
    artifacts: [{ type: "table", title: "Control routes", columns: ["Маршрут", "Возвраты, кг", "Score", "Недель в риске"], rows }]
  };
}

export function skill_drilldown_route(data: ParsedWorkbook, route: string, weeks: string[]): AgentResponse {
  const rows = data.details
    .filter((r) => r.route.toLowerCase() === route.toLowerCase() && weeks.includes(r.week))
    .map((r) => ({
      Неделя: r.week,
      Направление: r.direction,
      "Отгружено": formatNumber(r.shippedKg),
      "Возвраты": formatNumber(r.returnsKg)
    }));

  return {
    text: `Разбор маршрута ${route}: ${rows.length} записей за выбранный период.`,
    followUps,
    artifacts: [{ type: "table", title: `Drilldown ${route}`, columns: ["Неделя", "Направление", "Отгружено", "Возвраты"], rows }]
  };
}
