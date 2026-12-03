// Keresésekhez: kisbetűssé alakítja a szöveget, és eltávolítja az ékezeteket ("Ádám" -> "adam").
export function normalizeText(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}