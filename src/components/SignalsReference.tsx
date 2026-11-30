import { useState } from "react";
import { Search, CheckSquare, Square, ShieldAlert, CheckCircle2, RotateCcw } from "lucide-react";
import { ERROR_DICTIONARY, PRE_CONFIRM_CHECKLIST, WHEN_TO_PAUSE_RULES } from "../data/signalsGuide.ts";
import { ErrorDictionaryEntry } from "../types.ts";

export function SignalsReference() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"todas" | ErrorDictionaryEntry["category"]>("todas");
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const filteredErrors = ERROR_DICTIONARY.filter((entry) => {
    const matchesCat = category === "todas" || entry.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      entry.screenMessage.toLowerCase().includes(q) ||
      entry.plainMeaning.toLowerCase().includes(q) ||
      entry.whatToDo.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-8">
      <div className="max-w-3xl space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight text-balance">
          Guía rápida de mensajes y señales para decidir con calma
        </h2>
        <p className="text-base text-slate-600 leading-relaxed">
          Muchos carteles de error parecen acusaciones, pero suelen ser reglas técnicas automáticas o fallas del sitio.
          Consultá esta guía antes de abandonar un trámite.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-5">
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-slate-900">
              Traductor de carteles de error frecuentes
            </h3>

            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscá palabras como: sesión, 500, formato, archivo, captcha..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400"
                aria-label="Buscar mensaje de error"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl">
              {(
                [
                  { id: "todas", label: "Todos" },
                  { id: "datos", label: "Datos" },
                  { id: "archivo", label: "Archivos" },
                  { id: "sesion", label: "Sesión" },
                  { id: "sistema", label: "Del sistema" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    category === tab.id
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredErrors.length === 0 ? (
            <div className="p-6 text-center bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <p className="text-sm font-medium text-slate-800">
                No encontramos ese mensaje exacto en la lista rápida.
              </p>
              <p className="text-sm text-slate-600">
                Podés copiar el cartel completo y pegarlo en la pestaña <strong>En vivo</strong> para interpretarlo.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {filteredErrors.map((item) => (
                <article key={item.id} className="p-4 md:p-5 bg-white space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code className="font-mono text-xs md:text-sm font-medium text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md">
                      {item.screenMessage}
                    </code>
                    {item.shouldPause ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
                        <ShieldAlert className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                        <span>Conviene esperar antes de reintentar</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Se puede corregir sin riesgo</span>
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-800 leading-relaxed">
                    <strong className="font-semibold">Qué significa: </strong>
                    {item.plainMeaning}
                  </p>
                  <p className="text-xs text-slate-600">
                    <strong className="font-semibold text-slate-700">Responsable: </strong>
                    {item.whoseFault}
                  </p>
                  <p className="text-sm text-blue-900 bg-blue-50/70 border border-blue-100 rounded-lg p-3 leading-relaxed">
                    <strong className="font-semibold">Qué podés hacer: </strong>
                    {item.whatToDo}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Chequeo de 1 minuto antes de enviar
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {checkedIds.length} de {PRE_CONFIRM_CHECKLIST.length} puntos verificados
                </p>
              </div>
              {checkedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIds([])}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reiniciar</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {PRE_CONFIRM_CHECKLIST.map((item) => {
                const isChecked = checkedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleCheck(item.id)}
                    aria-pressed={isChecked}
                    className={`w-full min-h-[52px] text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                      isChecked
                        ? "bg-emerald-50/70 border-emerald-200"
                        : "bg-slate-50 border-slate-200 hover:bg-slate-100/70"
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div>
                      <p className={`text-sm font-semibold ${isChecked ? "text-emerald-950" : "text-slate-900"}`}>
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-3">
            <h3 className="text-lg font-bold text-slate-900">
              Cuándo frenar y pedir ayuda humana
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tener autonomía crítica también implica saber detectar límites y no avanzar a ciegas cuando aparece una señal de alerta:
            </p>
            <ul className="space-y-2.5 pt-1">
              {WHEN_TO_PAUSE_RULES.map((rule) => (
                <li key={rule.id} className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200 flex items-start gap-3">
                  <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-rose-950">{rule.title}</p>
                    <p className="text-xs text-rose-900/80 mt-0.5 leading-relaxed">{rule.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
