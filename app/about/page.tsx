import { Card } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="space-y-4">
      <a className="rounded-xl bg-muted px-3 py-2 text-sm" href="/">← Спросить агента</a>
      <Card>
        <h1 className="mb-2 text-lg font-semibold">Формулы и источники</h1>
        <ul className="list-disc space-y-2 pl-6 text-sm text-slate-300">
          <li>SL приемки = (ΣОтгружено - ΣВозврат) / ΣОтгружено.</li>
          <li>% возврата = ΣВозврат / ΣОтгружено.</li>
          <li>Score контроля = w1*Возвраты_кг + w2*(%возврата*1000) + w3*(100%возвраты_кг).</li>
          <li>Источники: листы DB и Данные из загруженного Excel.</li>
        </ul>
      </Card>
    </div>
  );
}
