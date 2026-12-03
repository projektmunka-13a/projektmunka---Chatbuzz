// A bejelentkezett oldalak közös kerete: bal oldalt menü, középen a tartalom,
// jobb oldalt opcionális oldalsáv. Kis képernyőn a menü alsó ikonsávvá alakul.
import { NAV_ITEMS } from "../sections";
import Icon from "./Icon";

const LOGO_SRC = "/chatbuzz-icon-cb.svg";
const SIDEBAR_LOGO_HEIGHT = 44;
const SIDEBAR_LINK_CLASSES = "nav-link d-flex align-items-center gap-3 rounded-3 px-3 py-3 text-start";
const LOGOUT_LABEL = "Kijelentkezés";

// ---------- Nagy képernyő: bal oldali menü ----------

function SidebarLink({ icon, label, isActive = false, onClick, className = "" }) {
  const tone = isActive ? "fw-bold text-primary-emphasis" : "text-body";

  return (
    <button
      className={`${SIDEBAR_LINK_CLASSES} ${tone} ${className}`}
      aria-current={isActive ? "page" : undefined}
      onClick={onClick}
    >
      <Icon name={icon} />
      <span>{label}</span>
    </button>
  );
}

// Görgetéskor a helyén marad; a Kijelentkezés alul van.
function Sidebar({ activeSection, onNavigate, onLogout }) {
  return (
    <div className="sticky-top vh-100 d-flex flex-column py-4 pe-3">
      <img src={LOGO_SRC} alt="ChatBuzz" height={SIDEBAR_LOGO_HEIGHT} className="align-self-start mb-4 ms-3" />
      <nav className="nav flex-column">
        {NAV_ITEMS.map((item) => (
          <SidebarLink
            key={item.id}
            icon={item.icon}
            label={item.label}
            isActive={item.id === activeSection}
            onClick={() => onNavigate(item.id)}
          />
        ))}
      </nav>
      <SidebarLink icon="logout" label={LOGOUT_LABEL} onClick={onLogout} className="mt-auto" />
    </div>
  );
}

// ---------- Kis képernyő: alsó menüsáv ----------

function MobileNavButton({ icon, label, isActive = false, onClick }) {
  const tone = isActive ? "text-primary-emphasis" : "text-body-secondary";

  return (
    <button
      className={`btn p-3 ${tone}`}
      aria-label={label}
      aria-current={isActive ? "page" : undefined}
      onClick={onClick}
    >
      <Icon name={icon} />
    </button>
  );
}

function MobileNav({ activeSection, onNavigate, onLogout }) {
  return (
    <nav className="d-lg-none fixed-bottom d-flex justify-content-around bg-body border-top py-1">
      {NAV_ITEMS.map((item) => (
        <MobileNavButton
          key={item.id}
          icon={item.icon}
          label={item.label}
          isActive={item.id === activeSection}
          onClick={() => onNavigate(item.id)}
        />
      ))}
      <MobileNavButton icon="logout" label={LOGOUT_LABEL} onClick={onLogout} />
    </nav>
  );
}

// ---------- Keret ----------

export default function AppLayout({ activeSection, onNavigate, onLogout, sideContent = null, children }) {
  return (
    <div className="container-xl">
      <div className="row justify-content-center">
        <aside className="col-lg-3 d-none d-lg-block">
          <Sidebar activeSection={activeSection} onNavigate={onNavigate} onLogout={onLogout} />
        </aside>

        {/* Az alsó margó az alsó menüsávnak ad helyet kis képernyőn. */}
        <main className="col-12 col-lg-9 col-xl-6 py-4 pb-5 mb-5 mb-lg-0">{children}</main>

        <aside className="col-xl-3 d-none d-xl-block">{sideContent}</aside>
      </div>

      <MobileNav activeSection={activeSection} onNavigate={onNavigate} onLogout={onLogout} />
    </div>
  );
}