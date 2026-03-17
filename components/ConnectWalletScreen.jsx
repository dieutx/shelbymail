"use client";
import { useWallet } from "@aptos-labs/wallet-adapter-react";

export default function ConnectWalletScreen() {
  const { connect, wallets } = useWallet();
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      <div className="max-w-sm w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-6">
            <svg viewBox="0 0 32 32" className="w-10 h-10">
              <rect width="32" height="32" rx="8" fill="#2563eb"/>
              <text x="16" y="23" textAnchor="middle" fontFamily="system-ui,sans-serif" fontWeight="700" fontSize="22" fill="white">S</text>
            </svg>
          </div>
          <h1 className="text-2xl text-[#202124] mb-1">Sign in to ShelbyMail</h1>
          <p className="text-sm text-[#5f6368]">Use your Aptos wallet to continue</p>
        </div>

        {/* Card */}
        <div className="border border-[#dadce0] rounded-2xl p-10">
          <div className="space-y-3">
            {wallets?.map((w) => (
              <button key={w.name} onClick={() => connect(w.name)}
                className="flex items-center justify-center gap-3 w-full border border-[#dadce0] text-[#3c4043] px-4 py-2.5 rounded-full text-sm font-medium hover:bg-[#f6f8fc] hover:border-[#d2e3fc] transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                Continue with {w.name}
              </button>
            ))}
            {(!wallets || wallets.length === 0) && (
              <div className="text-center py-6">
                <svg className="w-12 h-12 mx-auto text-[#dadce0] mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  <path d="M9 10h.01M15 10h.01M9.5 15.5s1.5 1 3 1 3-1 3-1" />
                </svg>
                <p className="text-sm text-[#5f6368] mb-2">No Aptos wallet found</p>
                <a href="https://petra.app" target="_blank" rel="noreferrer"
                  className="text-sm text-[#1a73e8] font-medium hover:underline">
                  Install Petra Wallet
                </a>
              </div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-[#dadce0]">
            <div className="flex items-center gap-4 text-xs text-[#5f6368]">
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                E2E Encrypted
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                On-chain
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                Email Bridge
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
