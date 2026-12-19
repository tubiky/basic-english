// 선 아이콘 모음 (디자인 시안과 같은 모양)
const P: Record<string, React.ReactNode> = {
  home: <path d="M4 11l8-7 8 7v9H4z" />,
  map: <><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" /></>,
  book: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  back: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
  sound: <><path d="M4 10v4h4l5 4V6L8 10z" /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /></>,
  fire: <path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 .8 1.6 2 2 2 2 0-3 .2-5 1-7z" />,
  star: <path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z" />,
  check: <path d="M5 12l5 5 9-10" />,
  circle: <circle cx="12" cy="12" r="7" />,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  chart: <><path d="M4 20l6-8 4 4 6-10" /><circle cx="20" cy="6" r="1.5" /></>,
  tower: <><path d="M5 21V9l7-5 7 5v12" /><path d="M9 21v-6h6v6" /></>,
  rune: <><path d="M12 3v18M7 7l10 10M17 7L7 17" /></>,
  shield: <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
};
export function Icon({ name, size = 22, color = "currentColor", width = 2 }: { name: keyof typeof P | string; size?: number; color?: string; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[name]}</svg>
  );
}
