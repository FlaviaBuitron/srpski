// Avatares ilustrados sencillos para los personajes de los diálogos.
const CHARACTERS = {
  Ana: { hair: '#5b3a1e', long: true, bg: '#efe8ff', skin: '#f2c9a5' },
  Marko: { hair: '#2b2b2b', long: false, bg: '#e3eeff', skin: '#e8b48c' },
  Jelena: { hair: '#d9a441', long: true, bg: '#fff1dc', skin: '#f5d0b0' },
  Nikola: { hair: '#6b4423', long: false, bg: '#e2f5ec', skin: '#f0c19c' },
  Milica: { hair: '#1f1f1f', long: true, bg: '#ffe6ee', skin: '#efc4a0' },
  Stefan: { hair: '#c99a4b', long: false, bg: '#e8f0fb', skin: '#f3cdaa' },
  Lucía: { hair: '#3a2416', long: true, bg: '#f3e9ff', skin: '#e2ad85' },
  Konobar: { hair: '#444', long: false, bg: '#eef1f5', skin: '#e9b993', tie: true },
  Prodavačica: { hair: '#8a4b2a', long: true, bg: '#fdf0e6', skin: '#f1c7a3' },
  Recepcionar: { hair: '#333', long: false, bg: '#eef1f5', skin: '#dba985', tie: true },
};

function hash(s) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export default function Avatar({ name = '', size = 56 }) {
  const c =
    CHARACTERS[name] ||
    (() => {
      const h = hash(name);
      const hairs = ['#2b2b2b', '#5b3a1e', '#c99a4b', '#7a3d1c'];
      const bgs = ['#e3eeff', '#efe8ff', '#e2f5ec', '#fff1dc'];
      return { hair: hairs[h % 4], long: h % 2 === 0, bg: bgs[(h >> 2) % 4], skin: '#efc4a0' };
    })();
  return (
    <svg className="avatar" width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={name}>
      <circle cx="32" cy="32" r="32" fill={c.bg} />
      {c.long && <path d="M14 34c0-14 8-22 18-22s18 8 18 22v16H14z" fill={c.hair} />}
      <path d="M16 64c1-11 8-16 16-16s15 5 16 16z" fill={c.tie ? '#1d3b70' : '#1d6ff2'} opacity="0.9" />
      {c.tie && <path d="M30 49h4l-1 9h-2z" fill="#fff" />}
      <circle cx="32" cy="31" r="12.5" fill={c.skin} />
      <path d={c.long ? 'M19.5 30c0-9 5.5-13.5 12.5-13.5S44.5 21 44.5 30c-4-1-9-4-11-8-2 4-7 7-13.5 8z' : 'M19.5 29c0-8 5.5-12 12.5-12s12.5 4 12.5 12c-3-3-7-5-12.5-5s-9.5 2-12.5 5z'} fill={c.hair} />
      <circle cx="27.5" cy="32" r="1.4" fill="#2a2a2a" />
      <circle cx="36.5" cy="32" r="1.4" fill="#2a2a2a" />
      <path d="M28.5 37c2 1.6 5 1.6 7 0" stroke="#9a4d3a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
