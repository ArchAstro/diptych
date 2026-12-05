// Minimal 20px stroke icon set (Lucide-style geometry, hand-written paths).
const P: Record<string, string> = {
  search: "M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm8 2-3.8-3.8",
  plus: "M10 4v12M4 10h12",
  minus: "M4 10h12",
  x: "M5 5l10 10M15 5 5 15",
  check: "m4 10.5 4 4 8-9",
  "chevron-down": "m5 8 5 5 5-5",
  "chevron-up": "m5 12 5-5 5 5",
  "chevron-right": "m8 5 5 5-5 5",
  "chevron-left": "m12 5-5 5 5 5",
  "more-h": "M4.5 10h.01M10 10h.01M15.5 10h.01",
  "more-v": "M10 4.5v.01M10 10v.01M10 15.5v.01",
  menu: "M3 6h14M3 10h14M3 14h14",
  home: "M3 9.5 10 3l7 6.5V17H12v-5H8v5H3Z",
  inbox: "M3 11h4l1.5 2h3L13 11h4M3 11l2-6h10l2 6v5H3Z",
  bell: "M5 14V9a5 5 0 0 1 10 0v5l1.5 1.5h-13Zm3.5 2.5a1.5 1.5 0 0 0 3 0",
  settings: "M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM10 2v2m0 12v2m8-8h-2M4 10H2m13.66-5.66-1.42 1.42M5.76 14.24l-1.42 1.42m11.32 0-1.42-1.42M5.76 5.76 4.34 4.34",
  user: "M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 7a6 6 0 0 1 12 0",
  users: "M7.5 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 16.5a5.5 5.5 0 0 1 11 0M13 3.6a3 3 0 0 1 0 5.8M15.5 11.5a5.5 5.5 0 0 1 2.5 5",
  trash: "M4 6h12M8 6V4h4v2m-6 0 .7 10h6.6L14 6",
  edit: "M12.5 4.5 15.5 7.5 7 16H4v-3Z",
  filter: "M3 5h14M6 10h8M8.5 15h3",
  sort: "M6 4v12m0 0-3-3m3 3 3-3M14 16V4m0 0-3 3m3-3 3 3",
  share: "M10 3v10M6 7l4-4 4 4M4 12v4h12v-4",
  lock: "M5.5 9h9v8h-9ZM7.5 9V6.5a2.5 2.5 0 0 1 5 0V9",
  globe: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM3 10h14M10 3c2 2 2.8 4.3 2.8 7S12 15 10 17c-2-2-2.8-4.3-2.8-7S8 5 10 3Z",
  link: "M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-.8.8M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l.8-.8",
  calendar: "M4 5h12v11H4ZM4 8.5h12M7.5 3v3M12.5 3v3",
  clock: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm0-10v3.5l2.5 1.5",
  star: "m10 3 2.1 4.5 4.9.6-3.6 3.3 1 4.8L10 13.8 5.6 16.2l1-4.8L3 8.1l4.9-.6Z",
  folder: "M3 6V15h14V7.5H9.5L8 5.5H3Z",
  file: "M5 3h6.5L15 6.5V17H5Zm6 0v4h4",
  upload: "M10 13V4m-4 4 4-4 4 4M4 14v2h12v-2",
  download: "M10 4v9m-4-4 4 4 4-4M4 14v2h12v-2",
  eye: "M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10Zm8 2.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z",
  "eye-off": "M3 3l14 14M8.3 5A7.6 7.6 0 0 1 10 4.5c5 0 8 5.5 8 5.5a14 14 0 0 1-2.2 2.8M5.4 6.6A13.7 13.7 0 0 0 2 10s3 5.5 8 5.5a7.4 7.4 0 0 0 3.6-.9",
  alert: "M10 3 18 16.5H2Zm0 5.5v3.5m0 2.2v.01",
  info: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm0-7.5V14m0-7.5v.01",
  "arrow-left": "M16 10H4m0 0 5-5m-5 5 5 5",
  "arrow-right": "M4 10h12m0 0-5-5m5 5-5 5",
  "arrow-up": "M10 16V4m0 0-5 5m5-5 5 5",
  copy: "M7 7h9v9H7ZM4 13V4h9",
  archive: "M3 4h14v3.5H3ZM4.5 7.5V16h11V7.5M8 10.5h4",
  command: "M7 7h6v6H7ZM7 7V5.5A1.5 1.5 0 1 0 5.5 7H7Zm6 0V5.5A1.5 1.5 0 1 1 14.5 7H13Zm0 6v1.5a1.5 1.5 0 1 0 1.5-1.5H13Zm-6 0v1.5A1.5 1.5 0 1 1 5.5 13H7Z",
  logout: "M8 4H4v12h4m5-9 3 3-3 3m3-3H8",
  sun: "M10 13.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM10 1.5v2m0 13v2m8.5-8.5h-2m-13 0h-2m14.5-6-1.4 1.4M5 15l-1.4 1.4m12.8 0L15 15M5 5 3.6 3.6",
  moon: "M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5Z",
  message: "M3 4h14v10H8l-4 3v-3H3Z",
  at: "M13 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 0v1.3a2.2 2.2 0 0 0 4.4 0V10A7.4 7.4 0 1 0 14 16.3",
  hash: "M4 7.5h13M3 12.5h13M8.5 3 7 17M13 3l-1.5 14",
  grid: "M3.5 3.5h5v5h-5Zm8 0h5v5h-5Zm-8 8h5v5h-5Zm8 0h5v5h-5Z",
  list: "M7 5h10M7 10h10M7 15h10M3.5 5h.01M3.5 10h.01M3.5 15h.01",
  board: "M3 4h4v12H3Zm5 0h4v8H8Zm5 0h4v10h-4Z",
  layers: "m10 3 7 4-7 4-7-4Zm-7 7 7 4 7-4m-14 3 7 4 7-4",
  refresh: "M16 10a6 6 0 1 1-1.8-4.3M16 4v3.5h-3.5",
  cloud: "M6 15.5a3.5 3.5 0 0 1-.4-7A5 5 0 0 1 15 7.5a3.8 3.8 0 0 1-.5 8Z",
  "cloud-off": "M3 3l14 14M6 15.5a3.5 3.5 0 0 1-.4-7l.4-.1m3-2.7A5 5 0 0 1 15 7.5a3.8 3.8 0 0 1 2 6.2",
  send: "M17 3 9 11M17 3l-5 14-3-6-6-3Z",
  pin: "M10 17v-4m-4-1h8l-1.5-3V4h-5v5Z",
  shield: "M10 2.5 16 5v5c0 4-3 6.5-6 7.5C7 16.5 4 14 4 10V5Z",
  undo: "M7 8H13a4 4 0 0 1 0 8H8M7 8l3-3M7 8l3 3",
  image: "M3 4h14v12H3Zm0 9 4-4 3 3 2-2 5 5M13 7.5h.01",
  paperclip: "M15.5 9.5 10 15a3.5 3.5 0 0 1-5-5l6-6a2.3 2.3 0 0 1 3.3 3.3L8.6 13a1.2 1.2 0 0 1-1.6-1.6l5-5",
  "external": "M11 4h5v5M16 4l-7 7M14 11.5V16H4V6h4.5",
  drag: "M7.5 5h.01M12.5 5h.01M7.5 10h.01M12.5 10h.01M7.5 15h.01M12.5 15h.01",
  sparkle: "M10 3v4m0 6v4M3 10h4m6 0h4",
};

export type IconName = keyof typeof P;

export function Icon({
  name,
  size = 18,
  stroke = 1.6,
  className,
  title,
}: {
  name: string;
  size?: number;
  stroke?: number;
  className?: string;
  title?: string;
}) {
  const d = P[name] ?? P.info;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}

export const ICON_NAMES = Object.keys(P);
