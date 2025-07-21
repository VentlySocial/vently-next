import * as React from "react";

interface HintProps {
  text: string;
  direction?: "left" | "right";
  className?: string;
}

/**
 * Hint component: displays a text box with an arrow pointing left or right.
 * Uses Tailwind for styling and SVG for the arrow.
 */
export function Hint({
  text,
  direction = "right",
  className = "",
}: HintProps) {
  const [isDismissed, setIsDismissed] = React.useState(false);
  // Arrow SVGs for both directions
  function Arrow() {
    if (direction === "right")
      return (
        <svg
          className="h-8 w-12 min-w-12"
          viewBox="0 0 60 32"
          fill="none"
          aria-hidden="true"
        >
          <line
            x1="0"
            y1="16"
            x2="48"
            y2="16"
            stroke="#fff085cc"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <polyline
            points="36,6 48,16 36,26"
            fill="none"
            stroke="#fff085cc"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      );
    return (
      <svg
        className="h-8 w-12 min-w-12 rotate-180"
        viewBox="0 0 60 32"
        fill="none"
        aria-hidden="true"
      >
        <line
          x1="0"
          y1="16"
          x2="48"
          y2="16"
          stroke="#292524"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <polyline
          points="36,6 48,16 36,26"
          fill="none"
          stroke="#292524"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  setTimeout(() => {
    setIsDismissed(true);
  }, 15000);

  return isDismissed ? null : (<div
      className={`flex items-center gap-2 w-fit ${
        direction === "right" ? "" : "flex-row-reverse"
      } ${className}`}
      data-testid="hint"
    >
      <div
        onClick={() => {
          setIsDismissed(true);
        }}
        className="bg-yellow-200/80 border border-yellow-200 rounded-lg px-4 py-2 font-bold text-lg text-black shadow-md flex items-center animate-grow-shrink"
        style={{ minWidth: 80 }}
      >
        {text}
      </div>
      <Arrow />
      <style jsx global>{`
        @keyframes grow-shrink {
          0% {
            transform: scale(1);
          }
          30% {
            transform: scale(1.08);
          }
          60% {
            transform: scale(1);
          }
          100% {
            transform: scale(1);
          }
        }
        .animate-grow-shrink {
          animation: grow-shrink .7s cubic-bezier(0.4,0,0.2,1) 2;
        }
      `}</style>
    </div>
  );
}
