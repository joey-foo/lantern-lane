export default function PieceIcon({ type }) {
  const common = {
    viewBox: "0 0 32 32",
    fill: "none",
    "aria-hidden": true,
    focusable: "false",
  };

  switch (type) {
    case "lantern":
      return (
        <svg {...common}>
          <path
            d="M12 6.2c-3.1 3.2-3.5 9.1 0 12.2 1.1 1 2.5 1.7 4 1.7s2.9-.7 4-1.7c3.5-3.1 3.1-9 0-12.2"
            fill="currentColor"
            opacity=".16"
          />
          <path
            d="M10.8 5.3h10.4M12 6.2c-3.1 3.2-3.5 9.1 0 12.2 1.1 1 2.5 1.7 4 1.7s2.9-.7 4-1.7c3.5-3.1 3.1-9 0-12.2"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M16 20.1v3.2M13.6 25.5h4.8M14.2 28.2h3.6M13.2 10.2c-1.2 3-.8 5.8 1.1 7.9M18.8 10.2c1.2 3 .8 5.8-1.1 7.9"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity=".72"
          />
          <circle cx="14.4" cy="12.2" r="1" fill="currentColor" opacity=".7" />
        </svg>
      );

    case "tanghulu":
      return (
        <svg {...common}>
          <path
            d="M8.2 26.4 24.7 7.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity=".7"
          />
          <circle cx="10.1" cy="23.1" r="3.5" fill="currentColor" opacity=".2" />
          <circle cx="15.4" cy="17.1" r="3.5" fill="currentColor" opacity=".2" />
          <circle cx="20.7" cy="11.1" r="3.5" fill="currentColor" opacity=".2" />
          <circle cx="10.1" cy="23.1" r="3.5" stroke="currentColor" strokeWidth="1.55" />
          <circle cx="15.4" cy="17.1" r="3.5" stroke="currentColor" strokeWidth="1.55" />
          <circle cx="20.7" cy="11.1" r="3.5" stroke="currentColor" strokeWidth="1.55" />
          <circle cx="9" cy="22" r=".9" fill="currentColor" opacity=".8" />
          <circle cx="14.3" cy="16" r=".9" fill="currentColor" opacity=".8" />
          <circle cx="19.6" cy="10" r=".9" fill="currentColor" opacity=".8" />
        </svg>
      );

    case "boba":
      return (
        <svg {...common}>
          <path
            d="M9.2 12.2h13.6L21.3 27H10.7L9.2 12.2z"
            fill="currentColor"
            opacity=".13"
          />
          <path
            d="M9.2 12.2h13.6L21.3 27H10.7L9.2 12.2zM10 8.5h12M13.3 8.5 16 4.1l1.1 4.4"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.2 17.5h11.6"
            stroke="currentColor"
            strokeWidth="1.15"
            opacity=".35"
          />
          <circle cx="12.5" cy="23.5" r="1.05" fill="currentColor" />
          <circle cx="16" cy="24.2" r="1.05" fill="currentColor" />
          <circle cx="19.5" cy="23.5" r="1.05" fill="currentColor" />
          <circle cx="14.2" cy="20.8" r=".8" fill="currentColor" opacity=".7" />
          <circle cx="18.1" cy="21.2" r=".8" fill="currentColor" opacity=".7" />
        </svg>
      );

    case "firework":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="2.5" fill="currentColor" opacity=".75" />
          <path
            d="M16 3.8v6.3M16 21.9v6.3M3.8 16h6.3M21.9 16h6.3M7.4 7.4l4.5 4.5M20.1 20.1l4.5 4.5M24.6 7.4l-4.5 4.5M11.9 20.1l-4.5 4.5"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
          <circle cx="16" cy="4.3" r="1.2" fill="currentColor" />
          <circle cx="16" cy="27.7" r="1.2" fill="currentColor" />
          <circle cx="4.3" cy="16" r="1.2" fill="currentColor" />
          <circle cx="27.7" cy="16" r="1.2" fill="currentColor" />
          <circle cx="7.1" cy="7.1" r="1" fill="currentColor" opacity=".75" />
          <circle cx="24.9" cy="24.9" r="1" fill="currentColor" opacity=".75" />
          <circle cx="24.9" cy="7.1" r="1" fill="currentColor" opacity=".75" />
          <circle cx="7.1" cy="24.9" r="1" fill="currentColor" opacity=".75" />
        </svg>
      );

    case "moon":
      return (
        <svg {...common}>
          <path
            d="M23.5 20.1A8.7 8.7 0 0 1 11.9 6.7a8.9 8.9 0 1 0 11.6 13.4z"
            fill="currentColor"
            opacity=".18"
          />
          <path
            d="M23.5 20.1A8.7 8.7 0 0 1 11.9 6.7a8.9 8.9 0 1 0 11.6 13.4z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M23.1 6.3v3.6M21.3 8.1h3.6"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity=".75"
          />
          <circle cx="25.7" cy="13.4" r=".75" fill="currentColor" opacity=".7" />
        </svg>
      );

    case "fan":
      return (
        <svg {...common}>
          <path
            d="M16 25.2c-6.2 0-10.7-4.7-10.7-9.8C8.8 12.1 12.3 9 16 9s7.2 3.1 10.7 6.4c0 5.1-4.5 9.8-10.7 9.8z"
            fill="currentColor"
            opacity=".14"
          />
          <path
            d="M16 25.2c-6.2 0-10.7-4.7-10.7-9.8C8.8 12.1 12.3 9 16 9s7.2 3.1 10.7 6.4c0 5.1-4.5 9.8-10.7 9.8z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <path
            d="M16 25.2V9M16 25.2 8.4 13.5M16 25.2l7.6-11.7M16 25.2l-3.1-14.8M16 25.2l3.1-14.8"
            stroke="currentColor"
            strokeWidth="1.12"
            opacity=".62"
          />
          <circle cx="16" cy="25.2" r="1.35" fill="currentColor" />
        </svg>
      );

    default:
      return null;
  }
}