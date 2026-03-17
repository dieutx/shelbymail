"use client";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import AppProviders from "./AppProviders";
import Sidebar from "./layout/Sidebar";
import Header from "./layout/Header";
import ConnectWalletScreen from "./ConnectWalletScreen";
import UsernameSetup from "./UsernameSetup";
import { useMail } from "./MailContext";

function ShellInner({ children }) {
  const { connected } = useWallet();
  const { username, usernameLoading } = useMail();

  if (!connected) return <ConnectWalletScreen />;

  return (
    <div className="flex flex-col h-screen bg-[#f6f8fc]">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto pr-6 pb-6 pt-2">
          <div className="bg-white rounded-2xl min-h-full shadow-[0_1px_3px_0_rgba(60,64,67,0.15)]">
            {children}
          </div>
        </main>
      </div>
      {!usernameLoading && !username && <UsernameSetup />}
    </div>
  );
}

export default function AppShell({ children }) {
  return <AppProviders><ShellInner>{children}</ShellInner></AppProviders>;
}
