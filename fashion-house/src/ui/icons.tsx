import type { SpaceKind } from '../engine/data';

// Line icons for the board spaces, drawn in a 20×20 box.
export function SpaceIcon({ kind, color }: { kind: SpaceKind; color: string }) {
  const p = { fill: 'none', stroke: color, strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (kind) {
    case 'maison': return <g {...p}><path d="M3 10 L10 4 L17 10" /><path d="M5 9 V16 H15 V9" /><path d="M9 16 V12 H11 V16" /></g>;
    case 'inspiration': return <g {...p}><path d="M10 2 L11.6 8.4 L18 10 L11.6 11.6 L10 18 L8.4 11.6 L2 10 L8.4 8.4 Z" /></g>;
    case 'fabric': return <g {...p}><rect x="3" y="4" width="14" height="3.5" /><rect x="4" y="8.3" width="12" height="3.5" /><rect x="3" y="12.6" width="14" height="3.5" /></g>;
    case 'studio': return <g {...p}><circle cx="6" cy="14" r="2.5" /><circle cx="14" cy="14" r="2.5" /><path d="M7.5 12 L15 3 M12.5 12 L5 3" /></g>;
    case 'sampling': return <g {...p}><path d="M4 16 L16 4" /><ellipse cx="15" cy="5" rx="1.6" ry=".8" transform="rotate(-45 15 5)" /><path d="M4 16 C7 18 9 12 12 14" strokeDasharray="1.5 1.5" /></g>;
    case 'buyer': return <g {...p}><rect x="4" y="3" width="12" height="15" /><path d="M7 7 H13 M7 10 H13 M7 13 H10" /><path d="M11 15.5 L12.5 14 L14 15.5" /></g>;
    case 'celebrity': return <g {...p}><path d="M10 3 L12 8 L17 8.3 L13 11.5 L14.4 16.5 L10 13.6 L5.6 16.5 L7 11.5 L3 8.3 L8 8 Z" /></g>;
    case 'retail': return <g {...p}><path d="M3 8 L4.5 4 H15.5 L17 8 Z" /><path d="M3 8 Q4.75 10 6.5 8 Q8.25 10 10 8 Q11.75 10 13.5 8 Q15.25 10 17 8" /><path d="M5 10 V16 H15 V10" /></g>;
    case 'event': return <g {...p}><path d="M11 2 L5 11 H10 L9 18 L15 9 H10 Z" /></g>;
    case 'shoot': return <g {...p}><rect x="3" y="6" width="14" height="10" rx="1" /><circle cx="10" cy="11" r="3" /><path d="M7 6 L8 4 H12 L13 6" /></g>;
    case 'fashionWeek': return <g {...p}><path d="M8 3 H12 L16 17 H4 Z" /><path d="M10 6 V15" strokeDasharray="1.4 1.6" /></g>;
    case 'vintage': return <g {...p}><circle cx="10" cy="9" r="5" /><circle cx="10" cy="9" r="2" /><path d="M10 14 V18 M7 18 H13" /></g>;
    case 'commission': return <g {...p}><rect x="3" y="5" width="14" height="10" /><path d="M3 5 L10 11 L17 5" /><circle cx="10" cy="12.5" r="1.6" fill={color} /></g>;
    case 'gala': return <g {...p}><path d="M6 3 H10 L9.5 8 Q8 10 6.5 8 Z" /><path d="M8 9.5 V16 M6 16 H10" /><path d="M12 3 H16 L15.5 8 Q14 10 12.5 8 Z" /><path d="M14 9.5 V16 M12 16 H16" /></g>;
    case 'collab': return <g {...p}><circle cx="7.5" cy="10" r="4.5" /><circle cx="12.5" cy="10" r="4.5" /></g>;
    case 'school': return <g {...p}><path d="M2 8 L10 4 L18 8 L10 12 Z" /><path d="M5 9.5 V14 Q10 17 15 14 V9.5" /><path d="M18 8 V13" /></g>;
    case 'awards': return <g {...p}><circle cx="10" cy="11" r="3" fill={color} /><circle cx="10" cy="11" r="6.5" strokeOpacity=".45" /><path d="M10 2 V3.5 M3 4 L4 5 M17 4 L16 5" /></g>;
  }
}
