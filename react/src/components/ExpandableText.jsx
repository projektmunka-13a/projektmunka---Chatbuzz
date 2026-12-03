// Hosszú szöveg összecsukva: ha kilóg a keretből, a nyílra kattintva kinyitható és újra összecsukható.
import { useLayoutEffect, useRef, useState } from "react";
import Icon from "./Icon";

const COLLAPSED_MAX_HEIGHT = "9rem";
const CHEVRON_SIZE = 18;

export default function ExpandableText({ text, className = "", style }) {
  const textRef = useRef(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  // Csak összecsukott állapotban mérünk: ekkor látszik, hogy a szöveg kilóg-e a keretből.
  useLayoutEffect(() => {
    if (isExpanded) return;

    const element = textRef.current;
    setIsOverflowing(element.scrollHeight > element.clientHeight);
  }, [text, isExpanded]);

  const collapsedStyle = isExpanded ? {} : { maxHeight: COLLAPSED_MAX_HEIGHT, overflow: "hidden" };

  return (
    <div className={className}>
      <p ref={textRef} className="mb-0" style={{ ...style, ...collapsedStyle }}>
        {text}
      </p>

      {isOverflowing && (
        <button
          type="button"
          className="btn btn-link p-0 mt-1 d-flex align-items-center gap-1 text-decoration-none"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <span className="d-flex" style={{ transform: isExpanded ? "rotate(180deg)" : "none" }}>
            <Icon name="chevron" size={CHEVRON_SIZE} />
          </span>
          {isExpanded ? "Kevesebb" : "Tovább olvasom"}
        </button>
      )}
    </div>
  );
}