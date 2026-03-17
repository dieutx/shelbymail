"use client";
import { useWallet } from "@aptos-labs/wallet-adapter-react";

export default function ConnectWalletScreen() {
  const { connect, wallets } = useWallet();
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-2">ShelbyMail</h1>
        <p className="text-gray-400 mb-8">Decentralized mail on Aptos + Shelby</p>
        <div className="space-y-3">
          {wallets?.map((w) => (
            <button key={w.name} onClick={() => connect(w.name)}
              className="block w-64 mx-auto bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors">
              Connect {w.name}
            </button>
          ))}
          {(!wallets || wallets.length === 0) && (
            <div className="text-gray-500 text-sm">
              <p>No wallet detected.</p>
              <a href="https://petra.app" target="_blank" rel="noreferrer" className="text-blue-400 underline mt-2 inline-block">Install Petra Wallet</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
