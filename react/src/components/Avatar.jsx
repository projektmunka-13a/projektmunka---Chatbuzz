// Kerek profilkép; kép híján (vagy ha a kép nem tölt be) a név kezdőbetűje látszik,
// a felhasználó azonosítójából számolt színnel.
import { useState } from "react";

const DEFAULT_SIZE = 42;
const FONT_SIZE_RATIO = 0.42;
const HUE_STEP = 67;
const FULL_CIRCLE_DEGREES = 360;

const colorForUser = (userId) => `hsl(${(userId * HUE_STEP) % FULL_CIRCLE_DEGREES} 45% 38%)`;

export default function Avatar({ username, userId = 0, src = null, size = DEFAULT_SIZE }) {
  const [hasImageFailed, setHasImageFailed] = useState(false);
  const dimensions = { width: size, height: size, fontSize: size * FONT_SIZE_RATIO };

  if (src && !hasImageFailed) {
    return (
      <img
        src={src}
        alt=""
        className="rounded-circle object-fit-cover flex-shrink-0"
        style={dimensions}
        onError={() => setHasImageFailed(true)}
      />
    );
  }

  return (
    <span
      className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 text-white fw-bold"
      style={{ ...dimensions, background: colorForUser(userId) }}
    >
      {username[0].toUpperCase()}
    </span>
  );
}