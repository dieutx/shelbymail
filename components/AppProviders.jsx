"use client";
import WalletProvider from "./WalletProvider";
import { MailProvider } from "./MailContext";

export default function AppProviders({ children }) {
  return (
    <WalletProvider>
      <MailProvider>{children}</MailProvider>
    </WalletProvider>
  );
}
