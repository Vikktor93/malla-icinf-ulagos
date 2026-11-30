import { useCallback, useState } from 'react'
import type { Malla } from '../data/types'

type MallaId = Malla['id']

/** Un semestre del calendario académico: el primero va de marzo a julio y el segundo de agosto a diciembre. */
export interface Periodo {
  anio: number
  semestre: 1 | 2
}

export interface Egreso {
  /** Último semestre de la malla si se cursa en su duración formal */
  formal: Periodo
  /** Último semestre del plan posible, contando desde el período en curso */
  estimado: Periodo
  /** El egreso estimado es posterior al de la duración formal */
  posterior: boolean
}

const CLAVE = (id: MallaId) => `icinf:ingreso:${id}`

/**
 * Años de ingreso válidos para cada malla. La DU 416 corresponde a las cohortes 2024 a 2026; la
 * Malla 2027 se abre a cada nueva cohorte desde 2027, incluida la del año siguiente.
 */
export function aniosIngreso(id: MallaId, hoy = new Date()): number[] {
  if (id === 'du416') return [2024, 2025, 2026]
  const hasta = Math.max(2027, hoy.getFullYear() + 1)
  return Array.from({ length: hasta - 2027 + 1 }, (_, i) => 2027 + i)
}

/** Malla que corresponde a un año de ingreso. */
export const mallaDeIngreso = (anio: number): MallaId => (anio >= 2027 ? '2027' : 'du416')

export function leerIngreso(id: MallaId): number | null {
  try {
    const n = Number(localStorage.getItem(CLAVE(id)))
    return aniosIngreso(id).includes(n) ? n : null
  } catch {
    return null
  }
}

export function guardarIngreso(id: MallaId, anio: number | null) {
  try {
    if (anio === null) localStorage.removeItem(CLAVE(id))
    else localStorage.setItem(CLAVE(id), String(anio))
  } catch {
    /* noop */
  }
}

/** Año de ingreso del estudiante para la malla elegida, guardado en el navegador. */
export function useIngreso(id: MallaId) {
  const [guardados, setGuardados] = useState<Partial<Record<MallaId, number | null>>>({})
  const anio = id in guardados ? (guardados[id] ?? null) : leerIngreso(id)
  const fijar = useCallback(
    (nuevo: number | null) => {
      guardarIngreso(id, nuevo)
      setGuardados((g) => ({ ...g, [id]: nuevo }))
    },
    [id],
  )
  return [anio, fijar] as const
}

const aIndice = (p: Periodo) => p.anio * 2 + (p.semestre - 1)
const dePeriodo = (i: number): Periodo => ({ anio: Math.floor(i / 2), semestre: ((i % 2) + 1) as 1 | 2 })

export const textoPeriodo = (p: Periodo) => `${p.semestre === 1 ? '1er' : '2do'} semestre de ${p.anio}`

/**
 * Período que cuenta como el primero de los que faltan. Durante un semestre (marzo a julio, agosto a
 * noviembre) es el semestre en curso, porque sus ramos aún no están aprobados; en diciembre, enero y
 * febrero es el primer semestre que viene.
 */
export function periodoEnCurso(hoy = new Date()): Periodo {
  const y = hoy.getFullYear()
  const m = hoy.getMonth()
  if (m >= 2 && m <= 6) return { anio: y, semestre: 1 }
  if (m >= 7 && m <= 10) return { anio: y, semestre: 2 }
  return { anio: m === 11 ? y + 1 : y, semestre: 1 }
}

/**
 * Período en que parte el plan de los semestres que faltan: el período en curso o, si el estudiante
 * aún no ingresa (por ejemplo, la cohorte del año siguiente), su primer semestre.
 */
export function periodoInicio(anioIngreso: number | null, hoy = new Date()): Periodo {
  const enCurso = periodoEnCurso(hoy)
  return anioIngreso && aIndice(enCurso) < anioIngreso * 2 ? { anio: anioIngreso, semestre: 1 } : enCurso
}

/** Egreso según la duración formal de la malla y egreso estimado según el último semestre del plan. */
export function calcularEgreso(anioIngreso: number, semestresMalla: number, estimado: Periodo): Egreso {
  const formal = anioIngreso * 2 + semestresMalla - 1
  return { formal: dePeriodo(formal), estimado, posterior: aIndice(estimado) > formal }
}
