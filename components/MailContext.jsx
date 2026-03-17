"use client";
import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { deriveKeypairFromSignature, encryptMessage, decryptMessage } from "../lib/crypto";
import {
  saveKeypair, getKeypair, getInbox, getSent, addToInbox, addToSent,
  markAsRead, deleteMessage as delMsg, getMessage, registerPublicKey, getPublicKeyForAddress,
} from "../lib/store";

const MailContext = createContext(null);

export function MailProvider({ children }) {
  const { account, signMessage, connected } = useWallet();
  const [keypair, setKeypair] = useState(null);
  const [inbox, setInbox] = useState([]);
  const [sent, setSent] = useState([]);
  const [ready, setReady] = useState(false);
  const address = account?.address?.toString() || null;

  const initKeys = useCallback(async () => {
    if (!address || !signMessage) return;
    const existing = getKeypair(address);
    if (existing && existing.secretKey) {
      setKeypair(existing);
      registerPublicKey(address, existing.publicKey);
      setReady(true);
      return;
    }
    try {
      const response = await signMessage({ message: "ShelbyMail key derivation", nonce: "shelbymail-v1" });
      const sig = typeof response === "string" ? response : response.signature || response.fullMessage || "";
      const kp = deriveKeypairFromSignature(sig);
      saveKeypair(address, kp);
      registerPublicKey(address, kp.publicKey);
      setKeypair(kp);
      setReady(true);
    } catch (err) { console.error("Failed to derive keypair:", err); }
  }, [address, signMessage]);

  useEffect(() => {
    if (connected && address) initKeys();
    else { setKeypair(null); setReady(false); }
  }, [connected, address, initKeys]);

  const refreshMail = useCallback(() => {
    if (!address) return;
    setInbox(getInbox(address));
    setSent(getSent(address));
  }, [address]);

  useEffect(() => { refreshMail(); }, [refreshMail, ready]);

  const sendMail = useCallback(({ to, subject, body }) => {
    if (!keypair || !address) throw new Error("Not ready");
    const recipientPk = getPublicKeyForAddress(to);
    const id = crypto.randomUUID();
    const timestamp = Date.now();
    const messageObj = { id, from: address, to, subject, timestamp, read: false };
    if (recipientPk) {
      const encrypted = encryptMessage(body, recipientPk, keypair.secretKey);
      messageObj.body = encrypted.ciphertext;
      messageObj.nonce = encrypted.nonce;
      messageObj.senderPublicKey = keypair.publicKey;
      messageObj.encrypted = true;
    } else { messageObj.body = body; messageObj.encrypted = false; }
    addToInbox(to, messageObj);
    addToSent(address, { ...messageObj, body, encrypted: false, read: true });
    refreshMail();
    return id;
  }, [keypair, address, refreshMail]);

  const readMail = useCallback((id) => {
    if (!address) return null;
    const msg = getMessage(address, id);
    if (!msg) return null;
    if (!msg.read) { markAsRead(address, id); refreshMail(); }
    if (msg.encrypted && msg.nonce && keypair) {
      try {
        const plaintext = decryptMessage(msg.body, msg.nonce, msg.senderPublicKey, keypair.secretKey);
        return { ...msg, body: plaintext || "[Decryption failed]", read: true };
      } catch { return { ...msg, body: "[Decryption failed]", read: true }; }
    }
    return { ...msg, read: true };
  }, [address, keypair, refreshMail]);

  const removeMail = useCallback((id) => {
    if (!address) return;
    delMsg(address, id);
    refreshMail();
  }, [address, refreshMail]);

  return (
    <MailContext.Provider value={{ address, keypair, inbox, sent, ready, sendMail, readMail, removeMail, refreshMail }}>
      {children}
    </MailContext.Provider>
  );
}

export function useMail() {
  const ctx = useContext(MailContext);
  if (!ctx) throw new Error("useMail must be used within MailProvider");
  return ctx;
}
