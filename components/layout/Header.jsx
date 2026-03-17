"use client";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useMail } from "../MailContext";

export default function Header() {
  const { connect, disconnect, connected, wallets } = useWallet();
  const { address } = useMail();
  const shortAddr = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "";
  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div className="text-sm text-gray-500">
        {connected && address && <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">{shortAddr}</span>}
      </div>
      <div>
        {connected ? (
          <button onClick={disconnect} className="text-sm text-red-600 hover:text-red-700 font-medium">Disconnect</button>
        ) : (
          <div className="flex gap-2">
            {wallets?.map((w) => (
              <button key={w.name} onClick={() => connect(w.name)}
                className="text-sm bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700 transition-colors">Connect {w.name}</button>
            ))}
            {(!wallets || wallets.length === 0) && <span className="text-sm text-gray-400">Install Petra wallet to connect</span>}
          </div>
        )}
      </div>
    </header>
  );
}
