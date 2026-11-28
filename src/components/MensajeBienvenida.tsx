import { BookOpen, X } from 'lucide-react'
import logo from '../assets/logo-icinf.webp'

/**
 * Mensaje de bienvenida para quien entra por primera vez y aún no marca ramos (por ejemplo, desde el
 * código QR de la Malla 2027). Se cierra una vez y no vuelve a aparecer.
 */
export function MensajeBienvenida({ onGuia, onCerrar }: { onGuia: () => void; onCerrar: () => void }) {
  return (
    <div className="mx-auto max-w-[1500px] px-4 pt-5 sm:px-6">
    <section
      aria-labelledby="bienvenida-titulo"
      className="relative flex flex-col gap-4 rounded-2xl bg-marea-clara/70 px-5 py-4 sm:flex-row sm:items-center sm:gap-5"
    >
      <img src={logo} alt="" className="hidden size-14 shrink-0 sm:block" />
      <div className="flex-1 pr-8 sm:pr-0">
        <h2 id="bienvenida-titulo" className="font-display text-[18px] leading-tight font-bold">
          Te damos la bienvenida a Ingeniería Civil en Informática
        </h2>
        <p className="mt-1 max-w-[80ch] text-[14px] leading-relaxed">
          Esta es tu malla: toca un ramo para ver sus créditos, sus horas y los ramos que abre. Cuando apruebes ramos, márcalos con
          el círculo de cada tarjeta y la plataforma te ayudará a planificar tus siguientes semestres.
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={onGuia}
          className="flex h-10 items-center gap-2 rounded-full bg-primario px-4 text-[14px] font-semibold text-sobre-primario hover:bg-primario/90"
        >
          <BookOpen size={16} /> Ver la Guía
        </button>
        <button
          type="button"
          onClick={onCerrar}
          className="h-10 rounded-full bg-superficie px-4 text-[14px] font-semibold ring-1 ring-bruma hover:ring-marea"
        >
          Entendido
        </button>
      </div>
      <button
        type="button"
        onClick={onCerrar}
        aria-label="Cerrar bienvenida"
        className="absolute top-3 right-3 grid size-8 place-items-center rounded-full text-mar-suave hover:bg-superficie sm:hidden"
      >
        <X size={17} />
      </button>
    </section>
    </div>
  )
}
