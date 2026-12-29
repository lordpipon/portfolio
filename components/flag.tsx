/** The Czech flag, drawn because Windows has no flag emoji. */
export function CzechFlag() {
  return (
    <svg className="flag" viewBox="0 0 6 4" role="img" aria-label="Czech flag">
      <path fill="#fff" d="M0 0h6v2H0z" />
      <path fill="#d7141a" d="M0 2h6v2H0z" />
      <path fill="#11457e" d="m0 0 3 2-3 2z" />
    </svg>
  );
}
