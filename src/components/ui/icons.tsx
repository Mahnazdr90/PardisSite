import type { ReactNode, SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

export function HeartIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <Icon {...props}>
      <path
        d="M12 20.2s-7.2-4.4-7.2-9.9a4.1 4.1 0 0 1 7.2-2.7a4.1 4.1 0 0 1 7.2 2.7c0 5.5-7.2 9.9-7.2 9.9Z"
        fill={filled ? 'currentColor' : 'none'}
      />
    </Icon>
  );
}

export const SearchIcon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="10.8" cy="10.8" r="6.3" />
    <path d="M15.4 15.4L20 20" />
  </Icon>
);

export const CloseIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M6.5 6.5l11 11m0-11l-11 11" />
  </Icon>
);

export const ArrowLeftIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M19 12H5.5m0 0L11 6.5M5.5 12l5.5 5.5" />
  </Icon>
);

export const ArrowDownIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 4.5v15m0 0l-5-5m5 5l5-5" />
  </Icon>
);

/** A chevron pointing left; flip it for right. */
export const ChevronLeftIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M14.5 6.5L9 12l5.5 5.5" />
  </Icon>
);

/** Media controls keep their direction in right-to-left layouts: play always points right. */
export const PlayIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M8 5.8v12.4a.6.6 0 0 0 .9.5l9.7-6.2a.6.6 0 0 0 0-1L8.9 5.3a.6.6 0 0 0-.9.5Z" fill="currentColor" />
  </Icon>
);

export const PauseIcon = (props: IconProps) => (
  <Icon strokeWidth="2.2" {...props}>
    <path d="M9 6.5v11m6-11v11" />
  </Icon>
);

export const EyeIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M2.8 12S6.2 6 12 6s9.2 6 9.2 6s-3.4 6-9.2 6s-9.2-6-9.2-6Z" />
    <circle cx="12" cy="12" r="2.6" />
  </Icon>
);

export const TurnIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 12c0-2.5 3.6-4.5 8-4.5s8 2 8 4.5s-3.6 4.5-8 4.5c-1.2 0-2.3-.1-3.3-.4" />
    <path d="M10.8 13.8L8.5 16.2l2.6 2.1" />
  </Icon>
);

/** A person: the account. */
export const UserIcon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="12" cy="8.2" r="3.7" />
    <path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6" />
  </Icon>
);
