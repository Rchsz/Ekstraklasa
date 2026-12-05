// Logo Ekstraklasy (plik dostarczony przez właściciela projektu). Znak towarowy Ekstraklasy S.A.
export default function Logo({ size = 40, className }: { size?: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/ekstraklasa-logo.png" width={size} height={size} alt="Ekstraklasa" className={className} />;
}
