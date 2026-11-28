import { CalendarDays, Pencil, Plus } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Malla } from '../data/types'
import { aniosIngreso } from '../lib/ingreso'

interface Props {
  mallaId: Malla['id']
  anio: number | null
  abierto: boolean
  onAbrir: (abierto: boolean) => void
  onElegir: (anio: number | null) => void
}

/** Etiqueta "Año de ingreso" de la barra superior, con un panel para elegirlo, cambiarlo o quitarlo. */
export function AnioIngreso({ mallaId, anio, abierto, onAbrir, onElegir }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!abierto) return
    const fuera = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onAbrir(false)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onAbrir(false)
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', fuera)
      document.removeEventListener('keydown', esc)
    }
  }, [abierto, onAbrir])

  return (
    <div ref={ref} className="relative mt-2.5">
      <button
        type="button"
        onClick={() => onAbrir(!abierto)}
        aria-expanded={abierto}
        className="flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold text-white/85 ring-1 ring-white/20 transition-colors hover:bg-white/10 hover:text-white"
      >
        {anio ? (
          <>
            <CalendarDays size={14} /> Año de ingreso {anio}
            <Pencil size={12} className="ml-0.5 opacity-70" aria-hidden />
          </>
        ) : (
          <>
            <Plus size={14} /> Agregar año de ingreso
          </>
        )}
      </button>
      {abierto && (
        <div
          role="dialog"
          aria-label="Año de ingreso"
          className="absolute top-9 left-0 z-30 w-[290px] rounded-2xl bg-superficie p-4 text-tinta shadow-[0_12px_40px_-12px_rgba(18,53,64,0.45)] ring-1 ring-bruma"
        >
          <p className="text-[14px] font-semibold">¿En qué año ingresaste?</p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-mar-suave">
            Es opcional. Se usa para mostrar tu egreso estimado en Mis estadísticas y en el PDF.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {aniosIngreso(mallaId).map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={a === anio}
                onClick={() => {
                  onElegir(a)
                  onAbrir(false)
                }}
                className={`h-9 rounded-full px-4 text-[14px] font-semibold tabular-nums transition-colors ${
                  a === anio ? 'bg-primario text-sobre-primario' : 'bg-niebla ring-1 ring-bruma hover:ring-marea'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          {anio && (
            <button
              type="button"
              onClick={() => {
                onElegir(null)
                onAbrir(false)
              }}
              className="mt-3 text-[13px] font-semibold text-mar-suave underline underline-offset-2 hover:text-tinta"
            >
              Quitar año de ingreso
            </button>
          )}
        </div>
      )}
    </div>
  )
}
