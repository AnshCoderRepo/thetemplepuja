import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  /** Use "dark" when placed on a dark backdrop (hero top / footer), "light" on light/cream backgrounds. */
  variant?: "light" | "dark";
  size?: "sm" | "md";
  showTagline?: boolean;
  className?: string;
}

/**
 * Transparent TemplePujaSewa brand mark (temple icon + wordmark + tagline)
 * with no white box or card background.
 */
export default function BrandLogo({
  variant = "light",
  size = "md",
  showTagline = true,
  className,
}: BrandLogoProps) {
  const isDarkBg = variant === "dark";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 sm:gap-2.5 select-none",
        className
      )}
    >
      {/* Temple Dome + Diya Emblem (transparent, no white background) */}
      <svg
        viewBox="0 0 100 96"
        aria-hidden="true"
        className={cn(
          "shrink-0 transition-transform duration-300 group-hover:scale-105",
          size === "sm"
            ? "h-8 w-8 sm:h-10 sm:w-10"
            : "h-8 w-8 sm:h-11 sm:w-11 md:h-12 md:w-12"
        )}
        fill="none"
      >
        {/* Golden circular halo arc */}
        <path
          d="M 13 78 A 40 40 0 1 1 87 78"
          stroke="#EAB308"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Flag pole + waving flag */}
        <path
          d="M 49.5 11 L 49.5 27 M 50 11.5 C 55 10.5 60 13.5 66 11.8 L 63.5 18.2 C 58.5 19.8 54 17.2 50 18.5 Z"
          fill="#F97D14"
          stroke="#F97D14"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Stepped Temple Shikhara with transparent inner arch cutout */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="#F97D14"
          d="
            M 50 24
            C 52 27 54 29 56 31
            L 60 33 L 60 37
            L 66 39 L 66 44
            L 71 46 L 71 52
            L 75 54 L 75 61
            L 79 63 L 79 77
            L 83 77 L 83 80
            L 17 80 L 17 77
            L 21 77 L 21 63
            L 25 61 L 25 54
            L 29 52 L 29 46
            L 34 44 L 34 39
            L 40 37 L 40 33
            L 44 31
            C 46 29 48 27 50 24
            Z
            M 50 43
            C 44 50 37 56 37 66
            L 37 77
            L 63 77
            L 63 66
            C 63 56 56 50 50 43
            Z
          "
        />

        {/* Inner doorway subtle highlight border */}
        <path
          d="M 38.5 76 L 38.5 66 C 38.5 57.5 44.5 51.5 50 45 C 55.5 51.5 61.5 57.5 61.5 66 L 61.5 76"
          stroke="#FDBA74"
          strokeWidth="1.2"
          strokeOpacity="0.65"
          fill="none"
        />

        {/* Sacred Diya bowl */}
        <path
          d="M 40 69 C 42.5 74.5 57.5 74.5 60 69 Z"
          fill="#F97D14"
        />
        <rect x="44" y="74.5" width="12" height="2" rx="1" fill="#F97D14" />

        {/* Glowing Diya flame */}
        <path
          d="M 50 56 C 53 60 53.5 65 50 67.5 C 46.5 65 47 60 50 56 Z"
          fill="#FACC15"
        />
        <path
          d="M 50 59.5 C 51.8 62 52 65 50 66.5 C 48 65 48.2 62 50 59.5 Z"
          fill="#F97D14"
        />
      </svg>

      {/* Wordmark + Tagline */}
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-sans font-extrabold tracking-tight",
            size === "sm"
              ? "text-base sm:text-xl"
              : "text-[15px] sm:text-xl md:text-2xl"
          )}
        >
          <span className={isDarkBg ? "text-white" : "text-ink"}>Temple</span>
          <span className={isDarkBg ? "text-saffron-400" : "text-saffron-600"}>
            puja
          </span>
          <span className={isDarkBg ? "text-white" : "text-ink"}>sewa</span>
        </span>

        {showTagline && (
          <span
            className={cn(
              "mt-0.5 flex items-center gap-1 font-devanagari font-medium tracking-wide",
              size === "sm"
                ? "text-[9px] sm:text-[10px]"
                : "text-[8px] sm:text-[10px] md:text-[11px]",
              isDarkBg ? "text-amber-100/90" : "text-ink-soft"
            )}
          >
            <span
              className={cn(
                "hidden sm:inline-block h-[1.5px] w-2.5 sm:w-3.5 rounded-full",
                isDarkBg ? "bg-saffron-400" : "bg-saffron-500"
              )}
            />
            <span>|| आपकी आस्था, हमारी सेवा ||</span>
            <span
              className={cn(
                "hidden sm:inline-block h-[1.5px] w-2.5 sm:w-3.5 rounded-full",
                isDarkBg ? "bg-saffron-400" : "bg-saffron-500"
              )}
            />
          </span>
        )}
      </span>
    </span>
  );
}
