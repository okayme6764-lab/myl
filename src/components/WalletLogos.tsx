import type { WalletProviderId } from '../types/airdrop';

export function WalletLogo({ id, className = 'h-10 w-10' }: { id: WalletProviderId; className?: string }) {
  switch (id) {
    case 'walletconnect':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#3B99FC" />
          <path
            d="M12.9 16.1c3.9-3.8 10.3-3.8 14.2 0l.5.5c.2.2.2.5 0 .7l-1.6 1.6c-.1.1-.3.1-.4 0l-.7-.6c-2.7-2.7-7.1-2.7-9.8 0l-.7.7c-.1.1-.3.1-.4 0l-1.6-1.6c-.2-.2-.2-.5 0-.7l.5-.6zm17.5 3.3l1.4 1.4c.2.2.2.5 0 .7l-6.4 6.3c-.2.2-.5.2-.7 0l-4.5-4.5c-.1-.1-.2-.1-.2 0l-4.5 4.5c-.2.2-.5.2-.7 0L8.4 21.5c-.2-.2-.2-.5 0-.7l1.4-1.4c.2-.2.5-.2.7 0l4.5 4.5c.1.1.2.1.2 0l4.5-4.5c.2-.2.5-.2.7 0l4.5 4.5c.1.1.2.1.2 0l4.5-4.5c.2-.2.6-.2.8 0z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'pinetwork':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#4E2A7F" />
          <circle cx="20" cy="20" r="13.5" fill="none" stroke="#F4B41A" strokeWidth="2.1" />
          <circle cx="17.2" cy="13.1" r="1.45" fill="#F4B41A" />
          <circle cx="22.8" cy="13.1" r="1.45" fill="#F4B41A" />
          <path
            d="M12.8 18.6c0-1.6 1.2-2.6 2.9-2.6h9.6c1.2 0 1.9-.6 2.1-1.5"
            fill="none"
            stroke="#F4B41A"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17.2 16v10.2M22.8 16v10.2"
            fill="none"
            stroke="#F4B41A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'metamask':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#1B1F2A" />
          <path d="M31.6 8.5L21.9 15.7l1.8-4.2 7.9-3z" fill="#E2761B" stroke="#E2761B" strokeWidth="0.4" />
          <path d="M8.4 8.5l9.6 7.3-1.7-4.3-7.9-3z" fill="#E4761B" stroke="#E4761B" strokeWidth="0.4" />
          <path d="M28.1 25.4l-2.6 4 5.5 1.5 1.6-5.4-4.5-.1z" fill="#E4761B" />
          <path d="M7.4 25.5L9 30.9l5.5-1.5-2.6-4-4.5.1z" fill="#E4761B" />
          <path d="M14.2 18.6l-1.5 2.3 5.4.2-.2-5.8-3.7 3.3z" fill="#E4761B" />
          <path d="M25.8 18.6l-3.8-3.4-.1 5.9 5.4-.2-1.5-2.3z" fill="#E4761B" />
          <path d="M14.5 29.4l3.3-1.6-2.9-2.2-.4 3.8z" fill="#E4761B" />
          <path d="M22.2 27.8l3.3 1.6-.4-3.8-2.9 2.2z" fill="#E4761B" />
          <path d="M25.5 29.4l-3.3-1.6.3 2.1v.9l3-1.4zM14.5 29.4l3 1.4v-.9l.3-2.1-3.3 1.6z" fill="#D7C1B3" />
          <path d="M17.6 24.4l-2.7-.8 1.9-.9.8 1.7zM22.4 24.4l.8-1.7 1.9.9-2.7.8z" fill="#233447" />
          <path d="M14.5 29.4l.4-4-3 .1 2.6 3.9zM25.1 25.4l.4 4 2.6-3.9-3-.1z" fill="#CD6116" />
          <path d="M27.3 20.9l-5.4.2.5 3.3.8-1.7 1.9.9 2.2-2.7zM14.9 23.6l1.9-.9.8 1.7.5-3.3-5.4-.2 2.2 2.7z" fill="#CD6116" />
          <path d="M12.7 20.9l2.3 4.4-.1-2.2-2.2-2.2zM25.1 23.1l-.1 2.2 2.3-4.4-2.2 2.2z" fill="#E4751F" />
          <path d="M18.1 21.1l-.5 3.3.6 3.3.1-4.4-.2-2.2zM21.9 21.1l-.2 2.2.1 4.4.6-3.3-.5-3.3z" fill="#F6851B" />
          <path d="M22.4 24.4l-.6 3.3.4.3 2.9-2.2.1-2.2-2.8.8zM14.9 23.6l.1 2.2 2.9 2.2.4-.3-.6-3.3-2.8-.8z" fill="#F6851B" />
          <path d="M22.5 30.8v-.9l-.2-.2h-4.6l-.2.2v.9l-3-1.4 1.1.9 2.2 1.5h4.4l2.2-1.5 1.1-.9-3 1.4z" fill="#C0AD9E" />
          <path d="M22.2 27.8l-.4-.3h-3.6l-.4.3-.3 2.1.2-.2h4.6l.2.2-.3-2.1z" fill="#161616" />
          <path d="M32 16.1l.8-4L31.6 8.5l-9.4 7 3.6 3 5.1 1.5 1.1-1.3-.5-.4.8-.7-.6-.5.8-.6-.5-.4zM7.2 12.1l.8 4-.5.4.8.6-.6.5.8.7-.5.4 1.1 1.3 5.1-1.5 3.6-3-9.4-7-1.2 3.6z" fill="#763D16" />
          <path d="M30.9 20.1l-5.1-1.5 1.5 2.3-2.3 4.4 3.1-.1h4.5l-1.7-5.1zM14.2 18.6l-5.1 1.5-1.7 5.1h4.5l3.1.1-2.3-4.4 1.5-2.3zM21.9 21.1l.3-5.9 1.7-4.5h-7.8l1.7 4.5.3 5.9.1 2.3v4.3h3.6v-4.3l.1-2.3z" fill="#F6851B" />
        </svg>
      );

    case 'trust':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#0B1221" />
          <defs>
            <linearGradient id="trustGrad" x1="10" y1="8" x2="30" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0500FF" />
              <stop offset="100%" stopColor="#00FF94" />
            </linearGradient>
          </defs>
          <path
            d="M20 7.5L9.5 11.4v8.8c0 6.5 4.4 11.8 10.5 13.3 6.1-1.5 10.5-6.8 10.5-13.3v-8.8L20 7.5z"
            fill="url(#trustGrad)"
          />
          <path
            d="M20 10.6l7.5 2.8v6.8c0 4.9-3.1 8.9-7.5 10.2-4.4-1.3-7.5-5.3-7.5-10.2v-6.8l7.5-2.8z"
            fill="#0B1221"
          />
          <path
            d="M20 10.6l7.5 2.8v6.8c0 4.9-3.1 8.9-7.5 10.2V10.6z"
            fill="url(#trustGrad)"
            opacity="0.9"
          />
        </svg>
      );

    case 'tonkeeper':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#101A2B" />
          <path d="M20 8.5L8.5 14.3 20 20.1l11.5-5.8L20 8.5z" fill="#45AEF5" />
          <path d="M8.5 14.3L20 31.8V20.1L8.5 14.3z" fill="#328FD3" />
          <path d="M31.5 14.3L20 31.8V20.1l11.5-5.8z" fill="#1F71B2" />
        </svg>
      );

    case 'coinbase':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#0052FF" />
          <circle cx="20" cy="20" r="11.5" fill="#FFFFFF" />
          <rect x="16.2" y="16.2" width="7.6" height="7.6" rx="1.6" fill="#0052FF" />
        </svg>
      );

    case 'phantom':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="phantomBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#534BB1" />
              <stop offset="100%" stopColor="#551BF9" />
            </linearGradient>
          </defs>
          <rect width="40" height="40" rx="10" fill="url(#phantomBg)" />
          <path
            d="M29.8 18.2c0-5.4-4.2-9.2-9.4-9.2-5.9 0-11 4.9-11 11.4 0 5.4 3.4 9.9 6.6 9.9 1.9 0 2.6-1.4 3.6-1.4.9 0 1.4 1.1 2.7 1.1 1.7 0 2.6-1.5 3.6-1.5 1.1 0 1.6 1 2.5 1 1.2 0 1.4-2.1 1.4-11.3z"
            fill="#FFFFFF"
          />
          <ellipse cx="18.2" cy="17.8" rx="1.5" ry="2.2" fill="#3C315B" />
          <ellipse cx="23.6" cy="17.8" rx="1.5" ry="2.2" fill="#3C315B" />
        </svg>
      );

    case 'binance':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#181A20" />
          <path d="M20 9.5l3.8 3.8-7.4 7.4-3.8-3.8L20 9.5z" fill="#F3BA2F" />
          <path d="M25.8 15.3l3.8 3.8L20 28.7l-3.8-3.8 9.6-9.6z" fill="#F3BA2F" />
          <path d="M10.4 19.1l3.8 3.8-3.8 3.8-3.8-3.8 3.8-3.8z" fill="#F3BA2F" />
          <path d="M29.6 19.1l3.8 3.8-3.8 3.8-3.8-3.8 3.8-3.8z" fill="#F3BA2F" />
          <path d="M20 23.8l3.8 3.8L20 31.4l-3.8-3.8L20 23.8z" fill="#F3BA2F" />
        </svg>
      );

    case 'okx':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#0B0B0B" />
          <rect x="9.5" y="9.5" width="6.5" height="6.5" rx="1.1" fill="#FFFFFF" />
          <rect x="24" y="9.5" width="6.5" height="6.5" rx="1.1" fill="#FFFFFF" />
          <rect x="16.75" y="16.75" width="6.5" height="6.5" rx="1.1" fill="#FFFFFF" />
          <rect x="9.5" y="24" width="6.5" height="6.5" rx="1.1" fill="#FFFFFF" />
          <rect x="24" y="24" width="6.5" height="6.5" rx="1.1" fill="#FFFFFF" />
        </svg>
      );

    case 'rainbow':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#174299" />
          <path d="M9 28a11 11 0 0 1 22 0" fill="none" stroke="#FF494A" strokeWidth="4" strokeLinecap="round" />
          <path d="M12.5 28a7.5 7.5 0 0 1 15 0" fill="none" stroke="#FFCB16" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M16 28a4 4 0 0 1 8 0" fill="none" stroke="#28C98F" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'ledger':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#141414" />
          <path d="M11 16v-5h5M24 11h5v5M29 24v5h-5M16 29h-5v-5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="square" />
          <path d="M16.5 14.5v11h7" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="square" />
        </svg>
      );

    case 'exodus':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="exodusGrad" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect width="40" height="40" rx="10" fill="#15122B" />
          <path
            d="M29.8 14.1L21.5 8.5v4.2l4.8 3.2-1.8 4.1 1.8 4.1-4.8 3.2v4.2l8.3-5.6-2.4-5.9 2.4-5.9zM10.2 25.9l8.3 5.6v-4.2l-4.8-3.2 1.8-4.1-1.8-4.1 4.8-3.2V8.5l-8.3 5.6 2.4 5.9-2.4 5.9z"
            fill="url(#exodusGrad)"
          />
        </svg>
      );

    case 'safepal':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#4A21EF" />
          <path
            d="M25.8 11.5H15.2l-4.7 4.7v4.3h12.8l-3.1 3.1h-9.7v4.9h11.3l4.7-4.7v-4.3H13.7l3.1-3.1h9v-4.9z"
            fill="#FFFFFF"
          />
        </svg>
      );
  }
}
