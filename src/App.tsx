import { BookOpen, CalendarDays, ChartColumn, FileDown, Highlighter, LayoutGrid, Flag, Moon, Sun, Link2, ListChecks, RotateCcw, Search, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnioIngreso } from './components/AnioIngreso'
import { Cinta } from './components/Cinta'
import { Detalle } from './components/Detalle'
import { Estadisticas } from './components/Estadisticas'
import { Guia } from './components/Guia'
import { IconoGitHub } from './components/IconoGitHub'
import { Inscribir } from './components/Inscribir'
import { MapaMalla } from './components/MapaMalla'
import { MensajeBienvenida } from './components/MensajeBienvenida'
import { Reportar } from './components/Reportar'
import { SugerirMejoras } from './components/SugerirMejoras'
import { MALLAS } from './data/mallas'
import type { Malla } from './data/types'
import { calcularEstadisticas } from './lib/estadisticas'
import { aniosIngreso, guardarIngreso, mallaDeIngreso, useIngreso } from './lib/ingreso'
import { calcularEstados, indexar, opcionesInscripcion, semestreReferencia } from './lib/malla'
import { useProgreso } from './lib/useProgreso'
import { useTema } from './lib/useTema'
import logo from './assets/logo-icinf.webp'

type Vista = { tipo: 'detalle'; id: string } | { tipo: 'inscribir' } | null

export default function App() {
  const prog = useProgreso()
  const { malla } = prog
  if (!malla) return <Bienvenida onElegir={prog.elegirMalla} />
  return <Plataforma key={malla.id} prog={prog} malla={malla} />
}

function Plataforma({ prog, malla }: { prog: ReturnType<typeof useProgreso>; malla: Malla }) {
  const idx = useMemo(() => indexar(malla), [malla])
  const [vista, setVista] = useState<Vista>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [filtro, setFiltro] = useState<'todo' | 'inscribir'>('todo')
  const [pestana, setPestana] = useState<'malla' | 'estadisticas'>('malla')
  const [busqueda, setBusqueda] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  const [confirmarReinicio, setConfirmarReinicio] = useState(false)
  const [generandoPDF, setGenerandoPDF] = useState(false)
  const [dialogoPDF, setDialogoPDF] = useState(false)
  const [guia, setGuia] = useState(false)
  const [reportar, setReportar] = useState(false)
  const [anioIngreso, setAnioIngreso] = useIngreso(malla.id)
  const [editarIngreso, setEditarIngreso] = useState(false)
  // Bienvenida para quien entra por primera vez sin ramos marcados (por ejemplo, desde el código QR)
  const [bienvenidaVista, setBienvenidaVista] = useState(() => {
    try {
      return localStorage.getItem('icinf:bienvenida-vista') === '1'
    } catch {
      return false
    }
  })
  const cerrarBienvenida = () => {
    setBienvenidaVista(true)
    try {
      localStorage.setItem('icinf:bienvenida-vista', '1')
    } catch {
      /* noop */
    }
  }
  const { tema, alternarTema } = useTema()
  const [nombre, setNombre] = useState(() => {
    try {
      return localStorage.getItem('icinf:nombre') ?? ''
    } catch {
      return ''
    }
  })
  const soloLectura = prog.viendoCompartido
  // Sin ramos marcados se muestra una interfaz simplificada: solo la malla, sin herramientas de avance
  const sinAvance = !soloLectura && prog.aprobadas.size === 0
  const pestanaActiva = sinAvance ? 'malla' : pestana

  const referencia = useMemo(() => semestreReferencia(malla, prog.aprobadas), [malla, prog.aprobadas])
  const estados = useMemo(() => calcularEstados(malla, prog.aprobadas, referencia), [malla, prog.aprobadas, referencia])

  const total = malla.asignaturas.reduce((t, a) => t + a.sct, 0)
  const sctAprob = malla.asignaturas.filter((a) => prog.aprobadas.has(a.id)).reduce((t, a) => t + a.sct, 0)
  const lic = malla.asignaturas.filter((a) => a.semestre <= malla.licenciaturaTras)
  const licTotal = lic.reduce((t, a) => t + a.sct, 0)
  const licAprob = lic.filter((a) => prog.aprobadas.has(a.id)).reduce((t, a) => t + a.sct, 0)
  const opciones = useMemo(() => opcionesInscripcion(malla, estados, referencia), [malla, estados, referencia])
  const estadisticas = useMemo(
    () => (pestanaActiva === 'estadisticas' ? calcularEstadisticas(malla, prog.aprobadas, idx) : null),
    [pestanaActiva, malla, prog.aprobadas, idx],
  )
  const disponibles = opciones.atrasados.length + opciones.proximo.length
  const carreraCompleta = prog.aprobadas.size === malla.asignaturas.length

  const seleccion = vista?.tipo === 'detalle' ? vista.id : null
  const foco = hover ?? seleccion

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setVista(null)
      setDialogoPDF(false)
    }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [])

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 2600)
    return () => clearTimeout(t)
  }, [aviso])

  const compartir = async () => {
    const url = prog.enlace()
    try {
      await navigator.clipboard.writeText(url)
      setAviso('Enlace copiado. Quien lo abra verá tu avance.')
    } catch {
      prompt('Copia este enlace para compartir tu avance:', url)
    }
  }

  const exportarPDF = async () => {
    const limpio = nombre.trim()
    try {
      localStorage.setItem('icinf:nombre', limpio)
    } catch {
      /* noop */
    }
    setGenerandoPDF(true)
    try {
      const { descargarPDF } = await import('./lib/pdf')
      await descargarPDF({
        malla,
        aprobadas: prog.aprobadas,
        estados,
        referencia,
        // En un avance compartido no se incluye el plan propio
        plan: soloLectura ? new Set() : prog.plan,
        nombre: limpio,
        anioIngreso: soloLectura ? null : anioIngreso,
      })
      setDialogoPDF(false)
      setAviso('PDF descargado.')
    } catch {
      setAviso('No se pudo generar el PDF. Inténtalo de nuevo.')
    } finally {
      setGenerandoPDF(false)
    }
  }

  const cerrarGuia = useCallback(() => setGuia(false), [])
  const cerrarReportar = useCallback(() => setReportar(false), [])

  const otra = malla.id === 'du416' ? MALLAS['2027'] : MALLAS.du416

  return (
    <div className="min-h-dvh">
      {/* Barra superior */}
      <header className="bg-mar text-white">
        <div className="mx-auto max-w-[1500px] px-4 pt-5 pb-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={prog.volverInicio}
                title="Volver a elegir malla"
                aria-label="Volver a la pantalla de inicio para elegir malla"
                className="shrink-0 rounded-full transition-transform hover:scale-105"
              >
                <img src={logo} alt="" className="size-14 sm:size-16" />
              </button>
              <div>
              <p className="text-[13px] text-white/65">Ingeniería Civil en Informática, Universidad de Los Lagos</p>
              <h1 className="mt-1 font-display text-[30px] leading-none font-extrabold sm:text-[38px]">
                {malla.nombre}
                <span className="ml-3 align-middle text-[14px] font-medium text-white/65 sm:text-[15px]">{malla.cohortes}</span>
              </h1>
              {!soloLectura && (
                <AnioIngreso
                  mallaId={malla.id}
                  anio={anioIngreso}
                  abierto={editarIngreso}
                  onAbrir={setEditarIngreso}
                  onElegir={setAnioIngreso}
                />
              )}
              </div>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
            <nav className="flex gap-2" aria-label="Ayuda">
              <button
                type="button"
                onClick={() => setGuia(true)}
                className="halo-guia relative flex h-8 items-center gap-1.5 rounded-full bg-white/10 px-3 text-[14px] font-semibold text-white ring-1 ring-[#5fc7bb] transition-colors hover:bg-white/15"
              >
                <BookOpen size={15} /> Guía
              </button>
              <button
                type="button"
                onClick={() => setReportar(true)}
                className="flex h-8 items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold text-white/85 ring-1 ring-white/20 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Flag size={15} /> Reportar problema
              </button>
              <button
                type="button"
                onClick={alternarTema}
                title={tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                aria-label={tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                className="grid size-8 place-items-center rounded-full text-white/85 ring-1 ring-white/20 transition-colors hover:bg-white/10 hover:text-white"
              >
                {tema === 'oscuro' ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            </nav>
            <div className="flex rounded-full bg-white/10 p-1" role="radiogroup" aria-label="Elegir malla">
              {[MALLAS.du416, MALLAS['2027']].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={m.id === malla.id}
                  onClick={() => prog.elegirMalla(m.id)}
                  className={`rounded-full px-4 py-1.5 text-[14px] font-semibold transition-colors ${
                    m.id === malla.id ? 'bg-white text-mar' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {m.id === 'du416' ? 'DU 416 (2024 a 2026)' : 'Malla 2027'}
                </button>
              ))}
            </div>
            </div>
          </div>

          <div className="mt-6">
            <Cinta malla={malla} estados={estados} onFoco={setHover} />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3">
            {sinAvance ? (
              <>
                <Cifra valor={`${malla.semestres}`} texto="semestres" />
                <Cifra valor={`${malla.asignaturas.length}`} texto="ramos" />
                <Cifra valor={`${total}`} texto="créditos SCT en total" />
              </>
            ) : (
              <>
                <Cifra valor={`${sctAprob}`} sufijo={`de ${total} SCT`} texto="créditos aprobados" />
                <Cifra valor={`${prog.aprobadas.size}`} sufijo={`de ${malla.asignaturas.length}`} texto="ramos aprobados" />
                <Cifra valor={`${Math.round((licAprob / licTotal) * 100)}%`} texto="de avance hacia la Licenciatura" />
                {/* El título exige aprobar toda la malla, por eso se calcula sobre el total de SCT */}
                <Cifra valor={`${Math.round((sctAprob / total) * 100)}%`} texto="de avance hacia el Título profesional" />
              </>
            )}
            <button
              type="button"
              onClick={() => setVista({ tipo: 'inscribir' })}
              className="ml-auto flex items-center gap-2 rounded-full bg-[#5fc7bb] px-5 py-2.5 text-[15px] font-bold text-mar transition-colors hover:bg-[#7dd6cb]"
            >
              <ListChecks size={18} />
              {carreraCompleta
                ? 'Completaste la malla'
                : `Ramos para tu semestre ${referencia}`}
              {!carreraCompleta && (
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#0b6b63] px-1.5 text-[13px] font-extrabold text-white tabular-nums">
                  {disponibles}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {soloLectura && (
        <div className="border-b border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-100">
          <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-2.5 text-[14px] sm:px-6">
            <p className="flex-1">Estás viendo un avance compartido. Tu propio avance no ha cambiado.</p>
            <button type="button" onClick={prog.adoptarCompartido} className="rounded-full bg-primario px-3.5 py-1.5 font-semibold text-sobre-primario">
              Usar este avance como mío
            </button>
            <button type="button" onClick={prog.descartarCompartido} className="rounded-full px-3.5 py-1.5 font-semibold ring-1 ring-amber-300 dark:ring-amber-700">
              Volver a mi avance
            </button>
          </div>
        </div>
      )}

      {!bienvenidaVista && !soloLectura && prog.aprobadas.size === 0 && (
        <MensajeBienvenida
          onGuia={() => {
            cerrarBienvenida()
            setGuia(true)
          }}
          onCerrar={cerrarBienvenida}
        />
      )}

      {/* Herramientas */}
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-3 gap-y-2.5 px-4 pt-5 pb-3 sm:px-6">
        {!sinAvance && (
        <div className="flex rounded-full bg-superficie p-1 ring-1 ring-bruma" role="tablist" aria-label="Vista">
          {(
            [
              ['malla', 'Malla', <LayoutGrid key="i" size={15} />],
              ['estadisticas', 'Mis estadísticas', <ChartColumn key="i" size={15} />],
            ] as const
          ).map(([id, texto, icono]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={pestanaActiva === id}
              onClick={() => setPestana(id)}
              className={`flex h-7 items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold transition-colors ${
                pestanaActiva === id ? 'bg-primario text-sobre-primario' : 'text-mar-suave hover:text-tinta'
              }`}
            >
              {icono} {texto}
            </button>
          ))}
        </div>
        )}

        {pestanaActiva === 'malla' && (
          <>
            <label className="relative">
              <span className="sr-only">Buscar asignatura</span>
              <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-mar-suave" />
              <input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar asignatura"
                className="h-9 w-56 rounded-full bg-superficie pr-8 pl-9 text-[14px] ring-1 ring-bruma placeholder:text-mar-suave/80 focus:ring-2 focus:ring-marea focus:outline-none"
              />
              {busqueda && (
                <button type="button" onClick={() => setBusqueda('')} aria-label="Borrar búsqueda" className="absolute top-1/2 right-2 -translate-y-1/2 text-mar-suave">
                  <X size={15} />
                </button>
              )}
            </label>
            <button
              type="button"
              aria-pressed={filtro === 'inscribir'}
              onClick={() => setFiltro((f) => (f === 'todo' ? 'inscribir' : 'todo'))}
              className={`flex h-9 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors ${
                filtro === 'inscribir' ? 'bg-marea text-white' : 'bg-superficie text-tinta ring-1 ring-bruma hover:ring-marea'
              }`}
            >
              <Highlighter size={16} /> Destacar lo que puedo inscribir
            </button>
          </>
        )}

        {sinAvance ? (
          <p className="ml-auto max-w-md text-[13.5px] text-mar-suave">
            Cuando marques tus ramos aprobados podrás ver tus estadísticas, compartir tu avance y descargarlo en PDF.
          </p>
        ) : (
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={compartir} className="flex h-9 items-center gap-2 rounded-full bg-superficie px-4 text-[14px] font-semibold ring-1 ring-bruma hover:ring-marea">
            <Link2 size={16} /> Compartir avance
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setDialogoPDF((v) => !v)}
              aria-expanded={dialogoPDF}
              className="flex h-9 items-center gap-2 rounded-full bg-superficie px-4 text-[14px] font-semibold ring-1 ring-bruma hover:ring-marea"
            >
              <FileDown size={16} /> Descargar PDF
            </button>
            {dialogoPDF && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  exportarPDF()
                }}
                className="absolute top-11 right-0 z-30 w-[300px] rounded-2xl bg-superficie p-4 shadow-[0_12px_40px_-12px_rgba(18,53,64,0.45)] ring-1 ring-bruma"
              >
                <label htmlFor="nombre-pdf" className="block text-[14px] font-semibold">
                  Nombre del estudiante <span className="font-normal text-mar-suave">(opcional)</span>
                </label>
                <input
                  id="nombre-pdf"
                  autoFocus
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  maxLength={80}
                  autoComplete="name"
                  placeholder="Aparecerá en el encabezado del PDF"
                  className="mt-2 h-10 w-full rounded-lg bg-niebla px-3 text-[14px] ring-1 ring-bruma placeholder:text-mar-suave/70 focus:ring-2 focus:ring-marea focus:outline-none"
                />
                <div className="mt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => setDialogoPDF(false)} className="h-9 rounded-full px-3 text-[14px] font-semibold text-mar-suave">
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={generandoPDF}
                    className="h-9 rounded-full bg-primario px-4 text-[14px] font-semibold text-sobre-primario hover:bg-primario/90 disabled:opacity-60"
                  >
                    {generandoPDF ? 'Generando PDF…' : 'Descargar PDF'}
                  </button>
                </div>
              </form>
            )}
          </div>
          {!soloLectura &&
            (confirmarReinicio ? (
              <span className="flex items-center gap-1.5 text-[14px]">
                <button
                  type="button"
                  onClick={() => {
                    prog.reiniciar()
                    setConfirmarReinicio(false)
                    setPestana('malla')
                  }}
                  className="h-9 rounded-full bg-red-700 px-4 font-semibold text-white"
                >
                  Borrar mi avance
                </button>
                <button type="button" onClick={() => setConfirmarReinicio(false)} className="h-9 rounded-full px-3 font-semibold text-mar-suave">
                  Cancelar
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmarReinicio(true)}
                title="Reiniciar avance"
                aria-label="Reiniciar avance"
                className="grid size-9 place-items-center rounded-full bg-superficie text-mar-suave ring-1 ring-bruma hover:text-tinta"
              >
                <RotateCcw size={16} />
              </button>
            ))}
        </div>
        )}
      </div>

      <main className="mt-2">
        {estadisticas ? (
          <Estadisticas
            malla={malla}
            datos={estadisticas}
            onIr={(id) => setVista({ tipo: 'detalle', id })}
            onVerMalla={() => setPestana('malla')}
            // En un avance compartido no se conoce el año de ingreso de quien lo compartió
            anioIngreso={soloLectura ? null : anioIngreso}
            onAgregarIngreso={
              soloLectura
                ? undefined
                : () => {
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                    setEditarIngreso(true)
                  }
            }
          />
        ) : (
            <MapaMalla
              malla={malla}
              idx={idx}
              estados={estados}
              plan={prog.plan}
              foco={foco}
              filtro={filtro}
              busqueda={busqueda}
              soloLectura={soloLectura}
              onAbrir={(id) => setVista({ tipo: 'detalle', id })}
              onAlternar={prog.alternar}
              onHover={setHover}
              onSemestre={prog.fijarVarias}
            />
        )}
      </main>

      {/* pb-24: espacio para que el botón flotante no tape el texto del footer */}
      <footer className="mx-auto max-w-[1500px] px-4 pb-24 text-[13px] leading-relaxed text-mar-suave sm:px-6">
        <p className="border-t border-bruma pt-4 text-center text-balance">
          Tu avance se guarda solo en este navegador. Esta herramienta es referencial: la inscripción oficial y la validación de
          previaturas se realizan en los sistemas de la universidad. ¿Ingresaste en otra cohorte? Cambia a la{' '}
          <button type="button" onClick={() => prog.elegirMalla(otra.id)} className="font-semibold text-tinta underline underline-offset-2">
            {otra.nombre}
          </button>
          . Plataforma desarrollada por{' '}
          <a
            href="https://github.com/Vikktor93/malla-icinf-ulagos"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-baseline gap-1 font-semibold text-tinta underline underline-offset-2"
          >
            <IconoGitHub size={13} className="self-center" />
            @Vikktor93
          </a>
          .
          <a
            href="https://github.com/Vikktor93/malla-icinf-ulagos/releases/latest"
            target="_blank"
            rel="noopener noreferrer"
            title="Ver las novedades de esta versión"
            className="ml-2 inline-flex items-center rounded-full bg-superficie px-2 py-px align-[1px] text-[11.5px] font-semibold text-mar-suave ring-1 ring-bruma tabular-nums hover:text-tinta hover:ring-marea"
          >
            v{__VERSION__}
          </a>
        </p>
      </footer>

      {/* Panel lateral */}
      <div
        className={`fixed inset-0 z-30 bg-mar/25 transition-opacity duration-200 sm:hidden ${vista ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={() => setVista(null)}
      />
      <aside
        aria-hidden={!vista}
        className={`fixed inset-y-0 right-0 z-40 w-full max-w-[420px] bg-niebla shadow-[-12px_0_40px_-12px_rgba(18,53,64,0.35)] transition-transform duration-250 ease-out ${
          vista ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {vista?.tipo === 'detalle' && (
          <Detalle
            key={vista.id}
            a={idx.porId.get(vista.id)!}
            malla={malla}
            idx={idx}
            estados={estados}
            aprobadas={prog.aprobadas}
            enPlan={prog.plan.has(vista.id)}
            soloLectura={soloLectura}
            onIr={(id) => setVista({ tipo: 'detalle', id })}
            onAlternar={() => prog.alternar(vista.id)}
            onPlan={() => prog.alternarPlan(vista.id)}
            onCerrar={() => setVista(null)}
          />
        )}
        {vista?.tipo === 'inscribir' && (
          <Inscribir
            malla={malla}
            idx={idx}
            estados={estados}
            referencia={referencia}
            opciones={opciones}
            plan={prog.plan}
            soloLectura={soloLectura}
            onPlan={prog.alternarPlan}
            onLimpiar={prog.limpiarPlan}
            onIr={(id) => setVista({ tipo: 'detalle', id })}
            onCerrar={() => setVista(null)}
          />
        )}
      </aside>

      <SugerirMejoras malla={malla} oculto={vista !== null || guia || reportar || dialogoPDF} />

      {guia && <Guia onCerrar={cerrarGuia} />}
      {reportar && <Reportar malla={malla} onCerrar={cerrarReportar} />}

      {aviso && (
        <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-mar px-5 py-2.5 text-[14px] font-medium text-white shadow-lg">
          {aviso}
        </div>
      )}
    </div>
  )
}

function Cifra({ valor, sufijo, texto }: { valor: string; sufijo?: string; texto: string }) {
  return (
    <p className="leading-tight">
      <span className="font-display text-[26px] font-extrabold tabular-nums">{valor}</span>
      {sufijo && <span className="ml-1.5 text-[14px] font-semibold text-white/80">{sufijo}</span>}
      <span className="block text-[13px] text-white/75">{texto}</span>
    </p>
  )
}

function Bienvenida({ onElegir }: { onElegir: (id: Malla['id']) => void }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-mar px-5 py-12 text-white">
      <div className="w-full max-w-[920px]">
        <img src={logo} alt="Logo de Ingeniería Civil en Informática, Universidad de Los Lagos" className="mb-7 size-24 sm:size-28" />
        <p className="text-[13px] font-bold tracking-[0.14em] text-[#5fc7bb] uppercase">Malla interactiva y planificador académico</p>
        <p className="mt-1.5 text-[14px] text-white/65">
          Ingeniería Civil en Informática, Departamento de Ciencias de la Ingeniería, Universidad de Los Lagos
        </p>
        <h1 className="mt-3 font-display text-[40px] leading-[1.02] font-extrabold sm:text-[60px] md:whitespace-nowrap">
          ¿Con qué malla estudias?
        </h1>
        <p className="mt-4 text-[17px] leading-relaxed text-white/80">
          Marca los ramos que ya aprobaste y verás qué puedes inscribir, cuántos créditos llevas y qué abre cada asignatura.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {[MALLAS.du416, MALLAS['2027']].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onElegir(m.id)}
              className="group rounded-2xl bg-white/[0.07] p-6 text-left ring-1 ring-white/15 transition-colors hover:bg-white hover:text-mar"
            >
              <span className="block font-display text-[30px] leading-none font-extrabold">{m.nombre}</span>
              <span className="mt-2 block text-[16px] font-semibold">{m.cohortes}</span>
              <span className="mt-4 block text-[14px] opacity-70">
                {m.semestres} semestres, {m.asignaturas.reduce((t, a) => t + a.sct, 0)} SCT, {m.asignaturas.length} asignaturas
              </span>
            </button>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
          <p className="text-[15px] text-white/75">
            O entra con tu año de ingreso <span className="text-white/55">(opcional)</span>:
          </p>
          <div className="flex flex-wrap gap-2">
            {[...aniosIngreso('du416'), ...aniosIngreso('2027')].map((anio) => (
              <button
                key={anio}
                type="button"
                aria-label={`Ingresé en ${anio}`}
                onClick={() => {
                  const id = mallaDeIngreso(anio)
                  guardarIngreso(id, anio)
                  onElegir(id)
                }}
                className="flex h-10 items-center gap-1.5 rounded-full bg-white/[0.07] px-4 text-[15px] font-semibold tabular-nums ring-1 ring-white/15 transition-colors hover:bg-white hover:text-mar"
              >
                <CalendarDays size={15} aria-hidden /> {anio}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
