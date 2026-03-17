"use client";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useMail } from "../MailContext";

export default function Header() {
  const { disconnect, connected } = useWallet();
  const { address, username, emailAddress } = useMail();

  const displayEmail = emailAddress || (address ? `${address.slice(2, 12)}...@shelmail.xyz` : "");
  const avatarLetter = username ? username[0].toUpperCase() : (address ? address.slice(2, 3).toUpperCase() : "?");

  return (
    <header className="h-16 flex items-center justify-between px-4 flex-shrink-0">
      {/* Left: Logo */}
      <div className="flex items-center gap-3 w-[256px]">
        <button className="p-2 rounded-full hover:bg-black/5 transition-colors">
          <svg className="w-6 h-6 text-[#5f6368]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 32 32" className="w-8 h-8">
            <rect width="32" height="32" rx="8" fill="#2563eb"/>
            <text x="16" y="23" textAnchor="middle" fontFamily="system-ui,sans-serif" fontWeight="700" fontSize="22" fill="white">S</text>
          </svg>
          <span className="text-[22px] text-[#5f6368] font-normal">ShelbyMail</span>
        </div>
      </div>

      {/* Center: Search */}
      <div className="flex-1 max-w-[720px] mx-4">
        <div className="flex items-center bg-[#eaf1fb] rounded-full px-4 py-2.5 hover:bg-[#d3e3fd] hover:shadow-[0_1px_3px_0_rgba(60,64,67,0.3)] transition-all group">
          <svg className="w-5 h-5 text-[#5f6368] mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" placeholder="Search in mail" className="bg-transparent text-[#202124] text-base w-full outline-none placeholder-[#5f6368]" />
        </div>
      </div>

      {/* Right: Profile */}
      <div className="flex items-center gap-3">
        {connected && (
          <>
            <span className="text-xs text-[#5f6368] hidden sm:block" title={emailAddress}>
              {displayEmail}
            </span>
            <button onClick={disconnect}
              className="w-9 h-9 rounded-full bg-[#1a73e8] text-white text-sm font-semibold flex items-center justify-center hover:shadow-md transition-shadow"
              title="Disconnect wallet">
              {avatarLetter}
            </button>
          </>
        )}
      </div>
    </header>
  );
}
