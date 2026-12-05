// Własny znak zastępczy. Celowo NIE używamy oficjalnego logo Ekstraklasy (znak towarowy).
export default function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="var(--navy)" stroke="var(--gold)" strokeWidth="3" />
      <rect x="20" y="17" width="24" height="6" rx="3" fill="#fff" />
      <rect x="20" y="29" width="18" height="6" rx="3" fill="var(--gold)" />
      <rect x="20" y="41" width="24" height="6" rx="3" fill="#fff" />
      <rect x="20" y="17" width="6" height="30" rx="3" fill="#fff" />
    </svg>
  );
}
