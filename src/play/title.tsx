export function TitleArt() {
  const notes = [["N", 70, 150, -10, "#ffe27a"], ["O", 132, 136, 6, "#ffb3c7"], ["T", 192, 152, -5, "#a8e0ff"], ["E", 250, 138, 9, "#b9f0b0"]] as const;
  return <svg viewBox="0 0 320 260" role="img" aria-label="">
    <rect x="30" y="18" width="260" height="214" rx="8" fill="#000" opacity=".28" transform="translate(5 8)" />
    <rect x="30" y="18" width="260" height="214" rx="8" fill="#fff9ef" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={"M30 " + (50 + i * 20) + "H290"} stroke="#a9c8e6" strokeWidth="1.6" />)}
    <path d="M62 18V232" stroke="#e58a8a" strokeWidth="2" />
    {Array.from({ length: 6 }, (_, i) => <circle key={i} cx="44" cy={42 + i * 34} r="5" fill="#7a3f33" opacity=".6" />)}
    <path d="M78 66h120" stroke="#ffe34d" strokeWidth="14" strokeLinecap="round" opacity=".75" />
    <text x="80" y="72" fontSize="17" fontWeight="800" fill="#3e1f21" fontFamily="'Bradley Hand', 'Segoe Print', cursive">Put the letters in order</text>
    {notes.map(([letter, x, y, r, c]) => <g key={letter} transform={"translate(" + x + " " + y + ") rotate(" + r + ")"}>
      <rect x="-26" y="-24" width="54" height="54" rx="3" fill="#000" opacity=".25" transform="translate(3 5)" />
      <rect x="-26" y="-26" width="54" height="54" rx="3" fill={c} /><path d="M10 28l18-18v18z" fill="#000" opacity=".12" />
      <text y="14" textAnchor="middle" fontSize="38" fontWeight="900" fill="#3e1f21">{letter}</text>
    </g>)}
    <g transform="translate(94 206) rotate(-4)"><rect width="140" height="16" rx="3" fill="var(--signal)" stroke="#c46a72" strokeWidth="2" /><rect x="140" y="2" width="14" height="12" rx="2" fill="#3e1f21" /></g>
    <g transform="translate(228 218) rotate(-10)"><text fontSize="22" fontWeight="900" fill="#c2303b" stroke="#c2303b" strokeWidth=".8" letterSpacing="2">✓ A+</text></g>
  </svg>;
}
