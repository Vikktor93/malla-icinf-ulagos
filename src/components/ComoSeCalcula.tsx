import { Calculator, ListOrdered } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Malla } from '../data/types'
import type { Estadisticas } from '../lib/estadisticas'
import { calcularEgreso, periodoEnCurso, textoPeriodo } from '../lib/ingreso'
import { explicarPlan } from '../lib/plan'
import { Modal } from './Modal'

interface Props {
  malla: Malla
  datos: Estadisticas
  anioIngreso: number | null
  onVerPlan: () => void
  onCerrar: () => void
}

const B = ({ children }: { children: ReactNode }) => <strong className="font-semibold text-tinta">{children}</strong>

/** Explicación paso a paso de la proyección de egreso, con los datos del propio estudiante. */
export function ComoSeCalcula({ malla, datos, anioIngreso, onVerPlan, onCerrar }: Props) {
  const { sctPendientes, cargaSemestral, porCreditos, porPreviaturas, plan, semestres } = datos.proyeccion
  const primero = plan.semestres[0]
  const ultimo = plan.semestres.at(-1)
  if (!primero || !ultimo) return null

  const hoy = periodoEnCurso()
  const enCurso = primero.periodo.anio === hoy.anio && primero.periodo.semestre === hoy.semestre
  const { cadena, espera } = explicarPlan(plan)
  const egreso = anioIngreso ? calcularEgreso(anioIngreso, malla.semestres, ultimo.periodo) : null
  const hayConsejo = malla.asignaturas.some((a) => a.requisitos.some((q) => q.tipo === 'consejo'))
  const n = plan.semestres.length

  return (
    <Modal
      titulo="¿Cómo se calcula tu egreso?"
      subtitulo="Paso a paso, con tus datos"
      icono={<Calculator size={18} />}
      ancho="max-w-[720px]"
      onCerrar={onCerrar}
    >
      <div className="space-y-6 px-5 py-5 text-[14px] leading-relaxed sm:px-6">
        <p className="text-mar-suave">
          La plataforma arma un plan posible con los ramos que te faltan, un semestre a la vez, y cuenta cuántos semestres ocupa.
          Así lo hace:
        </p>

        <ol className="space-y-4">
          <Paso n={1} titulo={enCurso ? 'Parte en el semestre en curso' : 'Parte en tu primer semestre'}>
            {enCurso ? (
              <>
                Tu plan parte en el <B>{textoPeriodo(primero.periodo)}</B>. El semestre en curso cuenta como uno de los que te
                faltan, porque los ramos que estás cursando todavía no están aprobados.
              </>
            ) : (
              <>
                Tu plan parte en el <B>{textoPeriodo(primero.periodo)}</B>, tu primer semestre en la carrera.
              </>
            )}
          </Paso>
          <Paso n={2} titulo="Toma los ramos que se pueden inscribir">
            En cada semestre entran los ramos que se dictan en ese período del año y cuyos requisitos ya tendrías aprobados. Los
            ramos de semestres impares se dictan en el primer semestre del año y los de semestres pares en el segundo; inglés,
            electivos de formación integral, prácticas, anteproyecto y proyecto de título, en ambos.
            {espera && (
              <>
                {' '}
                Por ejemplo, en tu plan <B>{espera.ramo.nombre}</B> necesita {espera.previo.nombre}, que queda en el{' '}
                {textoPeriodo(espera.periodoPrevio)}. Como {espera.ramo.nombre} solo se dicta en el{' '}
                {espera.periodo.semestre === 1 ? 'primer' : 'segundo'} semestre del año, queda en el{' '}
                <B>{textoPeriodo(espera.periodo)}</B>.
              </>
            )}
            {hayConsejo &&
              ' Los ramos que requieren autorización del consejo entran cuando ya tendrías aprobados todos los semestres anteriores al del ramo.'}
          </Paso>
          <Paso n={3} titulo="Respeta una carga semestral">
            Cada semestre lleva hasta <B>{cargaSemestral} SCT</B>, lo que suma el semestre más cargado de tu malla.
          </Paso>
          <Paso n={4} titulo="Ordena por prioridad">
            Primero van los ramos de semestres anteriores de la malla y, entre ellos, los que abren más ramos más adelante.
          </Paso>
          <Paso n={5} titulo="Supone que apruebas todo lo que inscribes">
            Con tus <B>{sctPendientes} SCT</B> pendientes, el plan ocupa <B>{n === 1 ? '1 semestre' : `${n} semestres`}</B>, hasta
            el <B>{textoPeriodo(ultimo.periodo)}</B>.
          </Paso>
          {egreso && (
            <Paso n={6} titulo="Compara tus fechas de egreso">
              Según la duración de la malla: ingresaste en {anioIngreso} y la malla dura {malla.semestres} semestres, así que
              terminarías el <B>{textoPeriodo(egreso.formal)}</B>. Según tu avance: el último semestre de tu plan, el{' '}
              <B>{textoPeriodo(egreso.estimado)}</B>.
            </Paso>
          )}
        </ol>

        <section>
          <h3 className="font-display text-[17px] font-bold">¿Y las referencias en gris?</h3>
          <ul className="mt-2 space-y-2 text-mar-suave">
            <li>
              <B>{porCreditos} por créditos:</B> tus {sctPendientes} SCT pendientes divididos en {cargaSemestral} SCT por semestre.
            </li>
            <li>
              <B>{porPreviaturas} por previaturas:</B> tu cadena más larga de ramos que dependen unos de otros. Cada eslabón toma
              al menos un semestre.
              {cadena.length > 1 && (
                <span className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1.5">
                  {cadena.map((a, i) => (
                    <span key={a.id} className="flex items-center gap-1.5">
                      {i > 0 && <span aria-hidden>→</span>}
                      <span className="rounded-md bg-superficie px-2 py-0.5 text-[13px] text-tinta ring-1 ring-bruma">{a.nombre}</span>
                    </span>
                  ))}
                </span>
              )}
            </li>
          </ul>
          {semestres > Math.max(porCreditos, porPreviaturas) && (
            <p className="mt-2 text-mar-suave">
              Tu plan necesita más semestres que ambas referencias porque además considera cuándo se dicta cada ramo y que la
              carga de cada semestre tiene un tope.
            </p>
          )}
        </section>

        <section>
          <h3 className="font-display text-[17px] font-bold">Lo que no considera</h3>
          <p className="mt-2 text-mar-suave">
            Reprobaciones, cupos, topes de horario, cambios en la programación de la carrera, convalidaciones ni las decisiones
            del consejo. Por eso es una estimación referencial. Si quieres armar un plan a tu medida, la Dirección Docente puede
            ayudarte.
          </p>
        </section>

        <button
          type="button"
          onClick={onVerPlan}
          className="flex h-10 items-center gap-2 rounded-full bg-primario px-5 text-[14px] font-semibold text-sobre-primario"
        >
          <ListOrdered size={17} aria-hidden /> Ver un plan posible
        </button>
      </div>
    </Modal>
  )
}

function Paso({ n, titulo, children }: { n: number; titulo: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primario font-display text-[15px] font-bold text-sobre-primario">
        {n}
      </span>
      <div>
        <p className="font-semibold">{titulo}</p>
        <p className="text-mar-suave">{children}</p>
      </div>
    </li>
  )
}
