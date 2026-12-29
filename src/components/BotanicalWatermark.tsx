interface BotanicalWatermarkProps {
  className?: string;
}

export function BotanicalWatermark({ className = '' }: BotanicalWatermarkProps) {
  return (
    <svg
      className={`botanical-watermark ${className}`.trim()}
      viewBox="0 0 260 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M220 35C130 35 55 110 42 228C158 212 225 135 220 35Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M52 218C98 164 148 112 206 50"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M112 152C112 114 136 86 168 78"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M118 158C154 156 184 134 196 102"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
