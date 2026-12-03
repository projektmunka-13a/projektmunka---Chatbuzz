// Ideiglenes oldal azokhoz a menüpontokhoz, amelyek tartalma még nem készült el.
import AppLayout from "../components/AppLayout";
import { NAV_ITEMS } from "../sections";

export default function ComingSoon({ section, onNavigate, onLogout }) {
  const { label } = NAV_ITEMS.find((item) => item.id === section);

  return (
    <AppLayout activeSection={section} onNavigate={onNavigate} onLogout={onLogout}>
      <h1 className="h4 fw-bold mb-3">{label}</h1>
      <p className="text-body-secondary">Ez az oldal hamarosan elkészül.</p>
    </AppLayout>
  );
}