import type { Asignatura, Malla, Requisito } from '../data/types'
import type { Periodo } from './ingreso'
import { seDictaEn } from './malla'

export interface SemestrePlan {
  periodo: Periodo
  ramos: Asignatura[]
  sct: number
}

export interface Plan {
  semestres: SemestrePlan[]
  /** Queda algún ramo que el plan no logró ubicar (no debería ocurrir con las mallas actuales) */
  incompleto: boolean
}

/** Tope de semestres simulados, para no quedar en un ciclo si los datos tuvieran un error. */
const MAX_SEMESTRES = 30

const siguiente = (p: Periodo): Periodo => (p.semestre === 1 ? { anio: p.anio, semestre: 2 } : { anio: p.anio + 1, semestre: 1 })

/** Todos los ramos de los semestres 1 a n de la malla están en el conjunto. */
const semestresCompletos = (malla: Malla, n: number, aprobadas: Set<string>) =>
  malla.asignaturas.every((b) => b.semestre > n || aprobadas.has(b.id))

/**
 * Requisito cumplido para planificar. La autorización del consejo no se puede saber de antemano:
 * el plan la supone cuando el estudiante ya aprobó todos los semestres anteriores al del ramo.
 */
function cumple(q: Requisito, a: Asignatura, malla: Malla, aprobadas: Set<string>): boolean {
  switch (q.tipo) {
    case 'curso':
      return aprobadas.has(q.id)
    case 'semestre':
      return semestresCompletos(malla, q.n, aprobadas)
    case 'consejo':
      return semestresCompletos(malla, a.semestre - 1, aprobadas)
  }
}

/** B espera a A: lo necesita como ramo previo, o A está dentro de los semestres que B exige completos. */
function espera(b: Asignatura, a: Asignatura): boolean {
  return b.requisitos.some(
    (q) =>
      (q.tipo === 'curso' && q.id === a.id) ||
      (q.tipo === 'semestre' && a.semestre <= q.n) ||
      (q.tipo === 'consejo' && a.semestre < b.semestre),
  )
}

/**
 * Arma un plan posible semestre a semestre, desde el período indicado. En cada semestre inscribe los
 * ramos pendientes que se dictan en ese período y cuyos requisitos ya están aprobados, hasta la carga
 * indicada. Primero van los ramos de los semestres más bajos de la malla (los atrasados) y, entre
 * ellos, los que encabezan las cadenas de ramos más largas. Supone que se aprueba todo lo que se
 * inscribe.
 */
export function simularPlan(malla: Malla, aprobadas: Set<string>, inicio: Periodo, carga: number): Plan {
  const hechas = new Set(aprobadas)
  let pendientes = malla.asignaturas.filter((a) => !hechas.has(a.id))

  // Largo de la cadena de ramos pendientes que cuelga de cada ramo (incluido él mismo)
  const largo = new Map<string, number>()
  const cadena = (a: Asignatura): number => {
    const guardado = largo.get(a.id)
    if (guardado !== undefined) return guardado
    largo.set(a.id, 1) // corta ciclos si los hubiera
    let max = 0
    for (const b of pendientes) if (b.id !== a.id && espera(b, a)) max = Math.max(max, cadena(b))
    largo.set(a.id, max + 1)
    return max + 1
  }

  const semestres: SemestrePlan[] = []
  let periodo = inicio
  while (pendientes.length > 0 && semestres.length < MAX_SEMESTRES) {
    const candidatos = pendientes
      .filter((a) => seDictaEn(a, periodo.semestre) && a.requisitos.every((q) => cumple(q, a, malla, hechas)))
      .sort((x, y) => x.semestre - y.semestre || cadena(y) - cadena(x))

    const ramos: Asignatura[] = []
    let sct = 0
    for (const a of candidatos) {
      // Un ramo que por sí solo supera la carga se permite si va solo en el semestre
      if (sct + a.sct <= carga || ramos.length === 0) {
        ramos.push(a)
        sct += a.sct
      }
    }
    semestres.push({ periodo, ramos, sct })
    for (const a of ramos) hechas.add(a.id)
    pendientes = pendientes.filter((a) => !hechas.has(a.id))
    periodo = siguiente(periodo)
  }

  // Semestres vacíos al final no cuentan (no deberían quedar, pero por si acaso)
  while (semestres.length > 0 && semestres[semestres.length - 1].ramos.length === 0) semestres.pop()
  return { semestres, incompleto: pendientes.length > 0 }
}

/** Un ramo que el plan deja un semestre más tarde porque solo se dicta en un período del año. */
export interface EsperaPorPeriodo {
  ramo: Asignatura
  previo: Asignatura
  periodoPrevio: Periodo
  periodo: Periodo
}

export interface ExplicacionPlan {
  /** Cadena más larga de ramos pendientes unidos por previaturas, en orden */
  cadena: Asignatura[]
  /** Ejemplo de ramo que espera un período por su semestre de dictación, si lo hay */
  espera: EsperaPorPeriodo | null
}

const indice = (p: Periodo) => p.anio * 2 + (p.semestre - 1)

/** Datos del propio plan para explicar al estudiante cómo se armó. */
export function explicarPlan(plan: Plan): ExplicacionPlan {
  const ubicacion = new Map<string, { a: Asignatura; periodo: Periodo }>()
  for (const s of plan.semestres) for (const a of s.ramos) ubicacion.set(a.id, { a, periodo: s.periodo })

  // Cadena más larga de ramos pendientes, con el mismo criterio de espera que usa el plan
  const memo = new Map<string, Asignatura[]>()
  const cadenaDe = (a: Asignatura): Asignatura[] => {
    const guardada = memo.get(a.id)
    if (guardada) return guardada
    memo.set(a.id, [a])
    let mejor: Asignatura[] = []
    for (const { a: b } of ubicacion.values()) {
      if (b.id === a.id || !espera(a, b)) continue
      const c = cadenaDe(b)
      if (c.length > mejor.length) mejor = c
    }
    const resultado = [...mejor, a]
    memo.set(a.id, resultado)
    return resultado
  }
  let cadena: Asignatura[] = []
  for (const { a } of ubicacion.values()) {
    const c = cadenaDe(a)
    if (c.length > cadena.length) cadena = c
  }

  // Ramo que pudo ir el semestre siguiente a su previatura, pero ese período no se dicta
  let ejemplo: EsperaPorPeriodo | null = null
  for (const { a, periodo } of ubicacion.values()) {
    if (a.dictacion === 'ambos') continue
    for (const q of a.requisitos) {
      const previo = q.tipo === 'curso' ? ubicacion.get(q.id) : undefined
      if (!previo || indice(periodo) - indice(previo.periodo) !== 2) continue
      const candidato = { ramo: a, previo: previo.a, periodoPrevio: previo.periodo, periodo }
      // Se prefiere el ejemplo de la cadena más larga y, si no, el más temprano del plan
      const enCadena = cadena.includes(a)
      const actualEnCadena = ejemplo ? cadena.includes(ejemplo.ramo) : false
      if (!ejemplo || (enCadena && !actualEnCadena) || (enCadena === actualEnCadena && indice(periodo) < indice(ejemplo.periodo))) {
        ejemplo = candidato
      }
    }
  }
  return { cadena, espera: ejemplo }
}
