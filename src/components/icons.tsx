import type { ReactNode, SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function make(children: ReactNode) {
  return function Icon({ size = 16, ...props }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        {...props}
      >
        {children}
      </svg>
    );
  };
}

export const Zap = make(<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />);

export const Gauge = make(
  <>
    <path d="M4 15a8 8 0 1 1 16 0" />
    <path d="M12 15l4-5" />
    <path d="M4.5 19h15" />
  </>,
);

export const Tower = make(
  <>
    <path d="M9.5 21 12 3l2.5 18" />
    <path d="M7.5 9h9" />
    <path d="M5.5 15h13" />
    <path d="M7 21h10" />
  </>,
);

export const Leaf = make(
  <>
    <path d="M6 21C6 13 10 7 19 6c.5 9-4.5 14-12 13.5" />
    <path d="M6 21c2.5-5 6-8 10-10" />
  </>,
);

export const Sun = make(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </>,
);

export const Wind = make(
  <>
    <path d="M9.8 4.4A2 2 0 1 1 11.3 8H2" />
    <path d="M17.5 8a2.5 2.5 0 1 1 2 4H2" />
    <path d="M12.8 19.6A2 2 0 1 0 14.3 16H2" />
  </>,
);

export const Droplet = make(
  <path d="M12 3s6 6.2 6 10.2a6 6 0 0 1-12 0C6 9.2 12 3 12 3z" />,
);

export const Flame = make(
  <path d="M12 3c1.5 3.5-3 5-3 8.5a3 3 0 0 0 6 .3c0-1-.4-1.9-1-2.8 2.4 1.2 4 3.4 4 6a6 6 0 0 1-12 0c0-5.5 5-7.5 6-12z" />,
);

export const Atom = make(
  <>
    <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(45 12 12)" />
    <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-45 12 12)" />
  </>,
);

export const Factory = make(
  <>
    <path d="M3 21V10l6 3.5V10l6 3.5V4h6v17H3z" />
    <path d="M7 17h1.5M11.5 17H13M16.5 17H18" />
  </>,
);

export const Activity = make(<path d="M3 12h4l3 7 4-14 3 7h4" />);

export const BarChart = make(
  <>
    <path d="M6 20V10" />
    <path d="M12 20V4" />
    <path d="M18 20v-7" />
  </>,
);

export const GridIcon = make(
  <>
    <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
  </>,
);

export const Sliders = make(
  <>
    <path d="M4 7h10M18 7h2M4 12h2M10 12h10M4 17h7M15 17h5" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="12" r="2" />
    <circle cx="13" cy="17" r="2" />
  </>,
);

export const Pie = make(
  <>
    <path d="M12 3a9 9 0 1 0 9 9" />
    <path d="M12 3v9h9a9 9 0 0 0-9-9z" />
  </>,
);

export const Target = make(
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
  </>,
);

export const Layers = make(
  <>
    <path d="M12 3l9 5-9 5-9-5 9-5z" />
    <path d="M3 13l9 5 9-5" />
  </>,
);

export const FileDoc = make(
  <>
    <path d="M6 3h8l4 4v14H6V3z" />
    <path d="M14 3v4h4" />
    <path d="M9 12h6M9 16h6" />
  </>,
);

export const Download = make(
  <>
    <path d="M12 4v10" />
    <path d="m7 10 5 5 5-5" />
    <path d="M4 19h16" />
  </>,
);

export const Cog = make(
  <>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
  </>,
);

export const ArrowRight = make(
  <>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </>,
);

export const Close = make(<path d="M6 6l12 12M18 6L6 18" />);

export const Refresh = make(
  <>
    <path d="M20 12a8 8 0 1 1-2.5-5.8" />
    <path d="M20 3v4h-4" />
  </>,
);

export const Battery = make(
  <>
    <rect x="2" y="8" width="17" height="8" rx="2" />
    <path d="M22 11v2" />
    <path d="M6 11v2M10 11v2M14 11v2" />
  </>,
);

export const Headset = make(
  <>
    <path d="M4 18v-5a8 8 0 0 1 16 0v5" />
    <rect x="3" y="14" width="4" height="6" rx="1.5" />
    <rect x="17" y="14" width="4" height="6" rx="1.5" />
  </>,
);

export const Help = make(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.4a2.6 2.6 0 1 1 3.7 2.4c-.9.4-1.2 1-1.2 1.9" />
    <circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none" />
  </>,
);

export const Dots = make(
  <>
    <circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </>,
);

export const TrendingUp = make(
  <>
    <path d="M3 17l6-6 4 4 8-8" />
    <path d="M15 7h6v6" />
  </>,
);

export const Shield = make(
  <path d="M12 3l7 3v5.5c0 4.8-3.4 7.7-7 9.5-3.6-1.8-7-4.7-7-9.5V6l7-3z" />,
);

export const Globe = make(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3c2.5 2.5 3.8 5.6 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.6-3.8-9S9.5 5.5 12 3z" />
  </>,
);

export const Home = make(
  <>
    <path d="M3 11l9-7 9 7" />
    <path d="M5 10v10h14V10" />
  </>,
);

export const Logo = ({ size = 26 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <rect width="24" height="24" rx="6" fill="#12211d" />
    <path d="M13.5 4 6.5 13h4.5l-.8 7 7.3-9.5h-4.8l.8-6.5z" fill="#2dd4bf" />
  </svg>
);
