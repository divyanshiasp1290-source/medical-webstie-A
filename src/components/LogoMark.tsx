export function LogoMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg
        width="44"
        height="44"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect className="logo-bg" width="64" height="64" rx="18" />
        <rect
          className="logo-inner-ring"
          x="5.5"
          y="5.5"
          width="53"
          height="53"
          rx="13.5"
          strokeWidth="1.5"
        />
        <path
          className="logo-cross"
          d="M27.5 14C27.5 12.6193 28.6193 11.5 30 11.5H34C35.3807 11.5 36.5 12.6193 36.5 14V27.5H50C51.3807 27.5 52.5 28.6193 52.5 30V34C52.5 35.3807 51.3807 36.5 50 36.5H36.5V50C36.5 51.3807 35.3807 52.5 34 52.5H30C28.6193 52.5 27.5 51.3807 27.5 50V36.5H14C12.6193 36.5 11.5 35.3807 11.5 34V30C11.5 28.6193 12.6193 27.5 14 27.5H27.5V14Z"
        />
        <path
          className="logo-leaf"
          d="M41.5 22.5C33.5 22.5 24.5 27.5 22.5 41.5C36.5 39.5 41.5 30.5 41.5 22.5Z"
        />
        <path
          className="logo-vein"
          d="M24 40C28.5 35 33.5 30 39.5 24.5"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
