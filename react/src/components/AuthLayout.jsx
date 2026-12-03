// A bejelentkezés és a regisztráció közös része:
//  - AuthLayout (alapértelmezett export): a kétoszlopos keret (bal bemutató, jobb űrlap)
//  - AuthForm, FormField, AuthFormActions: az űrlap építőelemei, mindkét oldal ezeket használja
const LOGO_SRC = "/chatbuzz-icon-cb.svg";
const HERO_SRC = "/chatbuzz-hero-transparent.svg";
const LOGO_HEIGHT = 48;
const FORM_MAX_WIDTH = "26rem";
const HEADLINE_STYLE = { maxWidth: "22ch" };
const HERO_IMAGE_STYLE = { width: "min(34rem, 100%)", maxHeight: "52vh" };
const PILL_BUTTON_CLASSES = "btn rounded-pill w-100 py-2 fw-bold";

function Logo() {
  return <img src={LOGO_SRC} alt="ChatBuzz" height={LOGO_HEIGHT} />;
}

function HeroPanel() {
  return (
    <section className="col-lg-8 d-none d-lg-flex flex-column p-4 p-xl-5 border-end">
      <Logo />
      <div className="flex-grow-1 d-flex flex-column align-items-center justify-content-center text-center gap-4 pb-4">
        <h1 className="display-6 fw-semibold mx-auto" style={HEADLINE_STYLE}>
          Oszd meg a <span className="text-primary-emphasis">pillanataid</span>, és beszélgess a{" "}
          <span className="text-info">barátaiddal</span>.
        </h1>
        <img src={HERO_SRC} alt="" className="object-fit-contain" style={HERO_IMAGE_STYLE} />
      </div>
    </section>
  );
}

function FormPanel({ children }) {
  return (
    <section className="col-12 col-lg-4 d-flex align-items-center justify-content-center p-4">
      <div className="w-100" style={{ maxWidth: FORM_MAX_WIDTH }}>
        {/* Kis képernyőn a bal oldal rejtve van, ezért a logó az űrlap fölé kerül. */}
        <div className="d-lg-none text-center mb-4">
          <Logo />
        </div>
        {children}
      </div>
    </section>
  );
}

export default function AuthLayout({ children }) {
  return (
    <div className="container-fluid">
      <div className="row min-vh-100">
        <HeroPanel />
        <FormPanel>{children}</FormPanel>
      </div>
    </div>
  );
}

// A notice (siker) és az error (hiba) üzenet csak akkor jelenik meg, ha nem üres.
export function AuthForm({ title, onSubmit, notice = "", error = "", children }) {
  return (
    <form onSubmit={onSubmit}>
      <h2 className="h6 fw-semibold mb-3">{title}</h2>
      {notice && <div className="alert alert-success py-2 small" role="status">{notice}</div>}
      {error && <div className="alert alert-danger py-2 small" role="alert">{error}</div>}
      {children}
    </form>
  );
}

// Az onChange a beírt SZÖVEGET kapja (nem az eseményt).
export function FormField({ type = "text", placeholder, autoComplete, value, onChange }) {
  return (
    <input
      type={type}
      className="form-control rounded-4 py-3 mb-3"
      placeholder={placeholder}
      aria-label={placeholder}
      autoComplete={autoComplete}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function OrDivider() {
  return (
    <div className="d-flex align-items-center gap-3 my-4 small text-body-secondary">
      <hr className="flex-grow-1 m-0" />
      vagy
      <hr className="flex-grow-1 m-0" />
    </div>
  );
}

// Fő (elküldő) gomb, "vagy" elválasztó, másodlagos (oldalváltó) gomb.
export function AuthFormActions({ submitLabel, canSubmit, switchLabel, onSwitch }) {
  return (
    <>
      <button type="submit" className={`${PILL_BUTTON_CLASSES} btn-primary`} disabled={!canSubmit}>
        {submitLabel}
      </button>
      <OrDivider />
      <button type="button" className={`${PILL_BUTTON_CLASSES} btn-outline-primary`} onClick={onSwitch}>
        {switchLabel}
      </button>
    </>
  );
}
