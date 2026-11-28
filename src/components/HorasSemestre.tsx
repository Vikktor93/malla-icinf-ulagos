import { Clock } from 'lucide-react'
import { useState } from 'react'
import { HORAS_SEMANALES_MAX } from '../lib/malla'

/**
 * Horas semanales de un semestre: una línea siempre visible ("21 DD  30 TA") y, al pasar el cursor,
 * enfocar con el teclado o tocarla, un cuadro con el desglose y el total.
 */
export function HorasSemestre({ semestre, dd, ta, derecha = false }: { semestre: number; dd: number; ta: number; derecha?: boolean }) {
  const [abierto, setAbierto] = useState(false)
  const total = dd + ta
  return (
    <span className="relative inline-block">
      <button
        type="button"
        onMouseEnter={() => setAbierto(true)}
        onMouseLeave={() => setAbierto(false)}
        onFocus={() => setAbierto(true)}
        onBlur={() => setAbierto(false)}
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-label={`Semestre ${semestre}: ${dd} horas semanales de docencia directa y ${ta} de trabajo autónomo`}
        className="flex items-center gap-1 rounded text-[11px] text-mar-suave tabular-nums decoration-dotted underline-offset-2 hover:text-tinta hover:underline"
      >
        <Clock size={11} aria-hidden />
        {dd} DD <span className="ml-0.5">{ta} TA</span>
      </button>
      {abierto && (
        <span
          role="tooltip"
          className={`absolute top-full ${derecha ? 'right-[-40px]' : 'left-0'} z-30 mt-1.5 block w-[220px] rounded-lg bg-mar px-3 py-2.5 text-[12px] leading-snug text-white shadow-lg`}
        >
          <span className="block font-semibold">Semestre {semestre}, horas semanales</span>
          <span className="mt-1 flex justify-between tabular-nums">
            <span className="text-white/80">Docencia directa (DD)</span> {dd} h
          </span>
          <span className="flex justify-between tabular-nums">
            <span className="text-white/80">Trabajo autónomo (TA)</span> {ta} h
          </span>
          <span className="mt-1 flex justify-between border-t border-white/20 pt-1 font-semibold tabular-nums">
            <span>Total</span> {total} h
          </span>
          {total > HORAS_SEMANALES_MAX && (
            <span className="mt-1.5 block text-[11.5px] text-white/70">
              Está sobre las {HORAS_SEMANALES_MAX} h semanales de referencia de la universidad.
            </span>
          )}
        </span>
      )}
    </span>
  )
}
