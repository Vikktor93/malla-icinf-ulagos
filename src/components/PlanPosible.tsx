import { ListOrdered } from 'lucide-react'
import { AREAS } from '../data/mallas'
import { periodoEnCurso, textoPeriodo } from '../lib/ingreso'
import type { Plan } from '../lib/plan'
import { Modal } from './Modal'

interface Props {
  plan: Plan
  carga: number
  onIr: (id: string) => void
  onCerrar: () => void
}

/** Ventana con un plan posible de los semestres que faltan, ramo por ramo. */
export function PlanPosible({ plan, carga, onIr, onCerrar }: Props) {
  const { semestres } = plan
  const n = semestres.length
  const hoy = periodoEnCurso()
  const enCurso = n > 0 && semestres[0].periodo.anio === hoy.anio && semestres[0].periodo.semestre === hoy.semestre
  return (
    <Modal
      titulo="Un plan posible"
      subtitulo={
        n > 0
          ? `${n} ${n === 1 ? 'semestre' : 'semestres'}, del ${textoPeriodo(semestres[0].periodo)} al ${textoPeriodo(semestres[n - 1].periodo)}`
          : undefined
      }
      icono={<ListOrdered size={18} />}
      ancho="max-w-[860px]"
      onCerrar={onCerrar}
    >
      <div className="space-y-4 px-5 py-5 sm:px-6">
        <p className="text-[14px] leading-relaxed text-mar-suave">
          Ubica cada ramo pendiente en el primer semestre en que se dicta y en que ya tendrías aprobados sus requisitos, con
          hasta {carga} SCT por semestre. Da prioridad a los ramos de semestres anteriores y, entre ellos, a los que abren más ramos. Es una de varias formas de
          ordenar tu avance, no una inscripción.
        </p>
        <ol className="space-y-3">
          {semestres.map((s, i) => (
            <li key={`${s.periodo.anio}-${s.periodo.semestre}`} className="rounded-xl bg-superficie p-4 ring-1 ring-bruma">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="font-display text-[17px] font-bold">
                  Semestre {i + 1}
                  <span className="ml-2 font-sans text-[13.5px] font-medium text-mar-suave">{textoPeriodo(s.periodo)}</span>
                  {i === 0 && enCurso && <span className="ml-2 font-sans text-[12.5px] font-medium text-mar-suave">(en curso)</span>}
                </p>
                <p className="text-[13px] font-semibold text-mar-suave tabular-nums">{s.sct} SCT</p>
              </div>
              {s.ramos.length === 0 ? (
                <p className="mt-2 text-[13px] text-mar-suave">
                  En este período no se dicta ningún ramo que ya puedas inscribir según este plan.
                </p>
              ) : (
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {s.ramos.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onCerrar()
                          onIr(a.id)
                        }}
                        className="flex items-center gap-2 rounded-lg bg-niebla py-1.5 pr-2.5 pl-2 text-left text-[13px] ring-1 ring-bruma transition-colors hover:ring-marea"
                      >
                        <span className="h-4 w-1.5 shrink-0 rounded-full" style={{ background: AREAS[a.area].color }} aria-hidden />
                        <span className="font-medium">{a.nombre}</span>
                        <span className="text-mar-suave tabular-nums">{a.sct}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
        <p className="text-[13px] leading-relaxed text-mar-suave">
          Supone que apruebas todo lo que inscribes. Si quieres armar un plan a tu medida, la Dirección Docente puede ayudarte.
        </p>
      </div>
    </Modal>
  )
}
