"use client";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import AppProviders from "./AppProviders";
import Sidebar from "./layout/Sidebar";
import Header from "./layout/Header";
import ConnectWalletScreen from "./ConnectWalletScreen";

function ShellInner({ children }) {
  const { connected } = useWallet();
  if (!connected) return <ConnectWalletScreen />;
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}

export default function AppShell({ children }) {
  return <AppProviders><ShellInner>{children}</ShellInner></AppProviders>;
}
