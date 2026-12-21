import { useEffect, useRef } from "react";
import {
  LayoutDashboard,
  Bird,
  GitFork,
  HeartPulse,
  ChartNoAxesCombined,
  Warehouse,
  HelpCircle,
  Settings,
  X,
} from "lucide-react";
import { usePhoneLayout } from "./viewport";
import { registerLayer } from "./overlays";
const pages = [
  ["Resumen", LayoutDashboard],
  ["Mis gallos", Bird],
  ["Linaje", GitFork],
  ["Salud y cuidados", HeartPulse],
  ["Reportes", ChartNoAxesCombined],
  ["Criaderos", Warehouse],
  ["Ayuda", HelpCircle],
  ["Administración", Settings],
] as const;
export function Navigation({
  page,
  count,
  open,
  close,
  go,
}: {
  page: string;
  count: number;
  open: boolean;
  close: () => void;
  go: (page: string) => void;
}) {
  const phone = usePhoneLayout(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!phone || !open) return;
    const dialog = ref.current!;
    dialog.showModal();
    const release = registerLayer(dialog);
    return () => {
      release();
      dialog.close();
    };
  }, [phone, open]);
  const renderItem = ([name, Icon]: (typeof pages)[number]) => (
    <button
      key={name}
      className={page === name ? "nav-item active" : "nav-item"}
      aria-current={page === name ? "page" : undefined}
      onClick={() => go(name)}
    >
      <Icon size={20} aria-hidden="true" />
      <span>{name}</span>
      {name === "Mis gallos" && <small aria-hidden="true">{count}</small>}
    </button>
  );
  const content = (
    <aside className="sidebar">
      <div className="nav-brand-row">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            go("Resumen");
          }}
        >
          <span className="brand-icon">
            <Bird size={28} />
          </span>
          <span>
            Registro
            <span className="brand-second">
              Gallero<span className="brand-dot">.</span>
            </span>
          </span>
        </a>
        {phone && (
          <button
            type="button"
            className="icon-btn"
            aria-label="Cerrar menú"
            onClick={close}
          >
            <X />
          </button>
        )}
      </div>
      <nav aria-label="Navegación principal">
        <div className="nav-group" role="group" aria-labelledby="nav-records">
          <span className="nav-label" id="nav-records">
            Mi criadero
          </span>
          {pages.slice(0, 6).map(renderItem)}
        </div>
        <div className="nav-group" role="group" aria-labelledby="nav-settings">
          <span className="nav-label" id="nav-settings">
            Configuración y ayuda
          </span>
          {pages.slice(6).map(renderItem)}
        </div>
      </nav>
    </aside>
  );
  return phone ? (
    <dialog
      id="mobile-navigation"
      className="nav-drawer"
      ref={ref}
      aria-label="Menú de navegación"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      {content}
    </dialog>
  ) : (
    content
  );
}
