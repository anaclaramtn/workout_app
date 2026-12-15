// Ícones próprios do app, desenhados para ele (traço fino, pontas retas). Sem emojis.
import { slug } from '../core/text.js';

function Svg({ children, size = 20, className, fill }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill || 'none'}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/* Navegação: setas longas e finas */
export const ChevronLeft = (p) => <Svg {...p}><path d="M20 12H4M9 7l-5 5 5 5" /></Svg>;
export const ChevronRight = (p) => <Svg {...p}><path d="M4 12h16M15 7l5 5-5 5" /></Svg>;
export const ArrowUp = (p) => <Svg {...p}><path d="M7 14l5-5 5 5" /></Svg>;
export const ArrowDown = (p) => <Svg {...p}><path d="M7 10l5 5 5-5" /></Svg>;

export const Check = (p) => <Svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>;
export const Plus = (p) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>;
export const Minus = (p) => <Svg {...p}><path d="M5 12h14" /></Svg>;
export const X = (p) => <Svg {...p}><path d="M6 6l12 12M18 6L6 18" /></Svg>;

/* Abas: tigela com vapor e kettlebell */
export const Utensils = (p) => (
  <Svg {...p}>
    <path d="M3 12h18a9 6.5 0 0 1-18 0Z" />
    <path d="M8 20h8" />
    <path d="M9 3c-1 1.3 1 2.2 0 3.5M13 3c-1 1.3 1 2.2 0 3.5" />
  </Svg>
);
export const Dumbbell = (p) => (
  <Svg {...p}>
    <path d="M8 9V7a4 4 0 0 1 8 0v2" />
    <path d="M6.5 11.5a6.5 6.5 0 0 0 11 0L19 20H5Z" />
  </Svg>
);

/* "Como fazer": quadros de um folioscópio */
export const ImageIcon = (p) => (
  <Svg {...p}>
    <path d="M7 4h13v12" />
    <rect x="4" y="8" width="12" height="12" />
    <path d="M7 17l3-4 3 4" />
  </Svg>
);

/* Descanso: lua minguante sobre o horizonte */
export const Moon = (p) => (
  <Svg {...p}>
    <path d="M14.5 3.5a7 7 0 1 0 6 10 5.5 5.5 0 0 1-6-10Z" />
    <path d="M2 21h20" />
  </Svg>
);

/* Refeições: o sol ao longo do dia */
export const Coffee = (p) => ( // nascer do sol
  <Svg {...p}>
    <path d="M2 18h20M6 18a6 6 0 0 1 12 0" />
    <path d="M12 6v2.5M4.5 10.5l1.8 1.3M19.5 10.5l-1.8 1.3" />
  </Svg>
);
export const Sun = (p) => ( // sol a pino
  <Svg {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" />
  </Svg>
);
export const Glass = (p) => ( // noite: lua com estrela
  <Svg {...p}>
    <path d="M13 4a8 8 0 1 0 7 11.5A6.5 6.5 0 0 1 13 4Z" />
    <path d="M19 3v4M17 5h4" />
  </Svg>
);
export const Apple = (p) => ( // gomo de cítrico
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="6" />
    <path d="M12 6v12M6.8 9l10.4 6M6.8 15l10.4-6" />
  </Svg>
);
export const AppleFruit = (p) => ( // maçã com folha
  <Svg {...p}>
    <path d="M12 7.5c-1.6-1.2-4.4-1.4-6 .4-1.9 2.1-1.5 6 .3 8.9 1.2 1.9 2.6 3.2 4 2.9.7-.2 1.1-.5 1.7-.5s1 .3 1.7.5c1.4.3 2.8-1 4-2.9 1.8-2.9 2.2-6.8.3-8.9-1.6-1.8-4.4-1.6-6-.4Z" />
    <path d="M12 7.5c0-1.6.4-3 1.4-4" />
    <path d="M13.4 5.2c1.6-.9 3.4-.6 4.3.4-1.2 1.1-3 1.2-4.3-.4Z" />
  </Svg>
);
export const Plate = Utensils;
export const Cloud = (p) => ( // nuvem: dados na conta
  <Svg {...p}>
    <path d="M7 18.5h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 9.5a4.5 4.5 0 0 0 0 9Z" />
  </Svg>
);
/** Logo do Google (colorido) para o botão de login, como pedem as regras de marca do Google. */
export const GoogleG = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

/** Ícone da refeição pelo id ou pelo nome (café, almoço, jantar, frutas...). */
export function MealIcon({ id, titulo = '', ...p }) {
  const k = id + ' ' + slug(titulo);
  if (/cafe|lanche|manha/.test(k)) return <Coffee {...p} />;
  if (/jantar|shake|ceia|noite/.test(k)) return <Glass {...p} />;
  if (/fruta/.test(k)) return <Apple {...p} />;
  if (/almoco/.test(k)) return <Sun {...p} />;
  return <Utensils {...p} />;
}

/* Edição */
export const Info = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 7.5v.5" />
  </Svg>
);
export const Pulse = (p) => ( // coração com linha de batimento: cardio
  <Svg {...p}>
    <path d="M12 19.5s-7.5-4.4-7.5-10A4 4 0 0 1 12 7a4 4 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z" />
    <path d="M3 12.5h4.5l1.5-2.5 2.5 5 2-3.5h7.5" />
  </Svg>
);
export const Stretch = (p) => ( // pessoa alongando: mobilidade
  <Svg {...p}>
    <circle cx="14" cy="4.5" r="1.8" />
    <path d="M14 7.5l-2 6 4 2.5 1 5" />
    <path d="M12 13.5l-4.5 1.5-3 5" />
    <path d="M13.3 9.5L19 6.5" />
    <path d="M13 9.8L7 7" />
  </Svg>
);
export const Droplet = (p) => ( // gota de água
  <Svg {...p}>
    <path d="M12 3.5c3.2 4 5.5 7.2 5.5 10a5.5 5.5 0 0 1-11 0c0-2.8 2.3-6 5.5-10z" />
    <path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" />
  </Svg>
);
export const ShareIOS = (p) => ( // compartilhar do iPhone: quadrado com seta para cima
  <Svg {...p}>
    <path d="M12 3v12M8 7l4-4 4 4" />
    <path d="M8 10H6v10h12V10h-2" />
  </Svg>
);
export const MoreVertical = (p) => (
  <Svg {...p}>
    <path d="M12 5h.01M12 12h.01M12 19h.01" strokeWidth="3" />
  </Svg>
);
export const Calculator = (p) => (
  <Svg {...p}>
    <rect x="5" y="3" width="14" height="18" rx="2" />
    <path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" />
  </Svg>
);
export const Calendar = (p) => ( // folha de calendário
  <Svg {...p}>
    <rect x="4" y="5" width="16" height="15" rx="2" />
    <path d="M4 10h16M9 3v4M15 3v4" />
  </Svg>
);
export const Pencil = (p) => ( // pena de caneta tinteiro
  <Svg {...p}>
    <path d="M12 21l-5-8 5-10 5 10Z" />
    <path d="M12 21v-7" />
    <circle cx="12" cy="12" r="1.4" />
  </Svg>
);
export const Trash = (p) => (
  <Svg {...p}>
    <path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5l1 14h10l1-14" />
  </Svg>
);
export const Search = (p) => (
  <Svg {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L21 21" />
  </Svg>
);
export const Download = (p) => ( // para dentro da gaveta
  <Svg {...p}>
    <path d="M12 3v11M7.5 9.5L12 14l4.5-4.5" />
    <path d="M3 15v5h18v-5" />
  </Svg>
);
export const Upload = (p) => (
  <Svg {...p}>
    <path d="M12 14V3M7.5 7.5L12 3l4.5 4.5" />
    <path d="M3 15v5h18v-5" />
  </Svg>
);
export const Undo = (p) => (
  <Svg {...p}>
    <path d="M9 5L4 10l5 5" />
    <path d="M4 10h10a6 6 0 0 1 0 12h-3" />
  </Svg>
);
export const Copy = (p) => ( // folhas empilhadas
  <Svg {...p}>
    <path d="M8 3h12v14" />
    <rect x="4" y="7" width="12" height="14" />
  </Svg>
);
/* Configurações: botão giratório com marcações */
export const Sliders = (p) => ( // ajustes: três controles deslizantes
  <Svg {...p}>
    <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
    <circle cx="15" cy="6" r="2" />
    <circle cx="9" cy="12" r="2" />
    <circle cx="17" cy="18" r="2" />
  </Svg>
);
export const Settings = (p) => ( // engrenagem
  <Svg {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </Svg>
);
