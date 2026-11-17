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

export const BagIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M5.2 8.5h13.6l-.9 11.2H6.1L5.2 8.5Z" />
    <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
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

export const ArrowUpRightIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M7.5 16.5l9-9m0 0H9m7.5 0V15" />
  </Icon>
);

export const PlusIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 5.5v13M5.5 12h13" />
  </Icon>
);

export const MinusIcon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M5.5 12h13" />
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
