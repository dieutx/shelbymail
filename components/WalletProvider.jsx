"use client";
import { AptosWalletAdapterProvider } from "@aptos-labs/wallet-adapter-react";

export default function WalletProvider({ children }) {
  return (
    <AptosWalletAdapterProvider autoConnect={true} optInWallets={["Petra"]}
      dappConfig={{ network: "testnet", aptosApiKey: undefined }}>
      {children}
    </AptosWalletAdapterProvider>
  );
}
