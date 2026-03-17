"use client";
import { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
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
  const [incomingMail, setIncomingMail] = useState([]);
  const [ready, setReady] = useState(false);
  const [username, setUsernameState] = useState(null);
  const [usernameLoading, setUsernameLoading] = useState(true);
  const address = account?.address?.toString() || null;
  const pollRef = useRef(null);

  // Fetch username from server
  useEffect(() => {
    if (!address) { setUsernameState(null); setUsernameLoading(false); return; }
    setUsernameLoading(true);
    fetch(`/api/username?address=${encodeURIComponent(address)}`)
      .then(r => r.json())
      .then(data => { setUsernameState(data.username || null); })
      .catch(() => { setUsernameState(null); })
      .finally(() => { setUsernameLoading(false); });
  }, [address]);

  const emailAddress = username ? `${username}@shelmail.xyz` : null;

  // Fetch incoming emails from server
  const fetchIncoming = useCallback(async () => {
    if (!username) return;
    try {
      const res = await fetch(`/api/incoming?username=${encodeURIComponent(username)}`);
      const data = await res.json();
      if (data.messages) {
        setIncomingMail(data.messages.map(m => ({
          id: m.id,
          from: m.from_email,
          to: m.to_email,
          subject: m.subject,
          body: m.body_text,
          timestamp: m.created_at,
          read: !!m.is_read,
          encrypted: false,
          type: "incoming",
        })));
      }
    } catch (err) { console.error("Failed to fetch incoming mail:", err); }
  }, [username]);

  // Poll incoming mail every 15 seconds
  useEffect(() => {
    if (!username) { setIncomingMail([]); return; }
    fetchIncoming();
    pollRef.current = setInterval(fetchIncoming, 15000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [username, fetchIncoming]);

  // Merge on-chain inbox + incoming emails
  const mergedInbox = [...inbox, ...incomingMail].sort((a, b) => b.timestamp - a.timestamp);

  const claimUsername = useCallback(async (name) => {
    if (!address) throw new Error("Wallet not connected");
    const res = await fetch("/api/username", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address, username: name }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setUsernameState(data.username);
    return data.username;
  }, [address]);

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
    fetchIncoming();
  }, [address, fetchIncoming]);

  useEffect(() => { refreshMail(); }, [refreshMail, ready]);

  const sendMail = useCallback(({ to, subject, body }) => {
    if (!address) throw new Error("Wallet not connected");
    const recipientPk = getPublicKeyForAddress(to);
    const id = crypto.randomUUID();
    const timestamp = Date.now();
    const messageObj = { id, from: address, to, subject, timestamp, read: false };
    if (recipientPk && keypair) {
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
    // Check local store first
    const msg = getMessage(address, id);
    if (msg) {
      if (!msg.read) { markAsRead(address, id); refreshMail(); }
      if (msg.encrypted && msg.nonce && keypair) {
        try {
          const plaintext = decryptMessage(msg.body, msg.nonce, msg.senderPublicKey, keypair.secretKey);
          return { ...msg, body: plaintext || "[Decryption failed]", read: true };
        } catch { return { ...msg, body: "[Decryption failed]", read: true }; }
      }
      return { ...msg, read: true };
    }
    // Check incoming mail
    const incoming = incomingMail.find(m => m.id === id);
    if (incoming) return { ...incoming, read: true };
    return null;
  }, [address, keypair, refreshMail, incomingMail]);

  const saveSentEmail = useCallback(({ to, subject, body, messageId }) => {
    if (!address) return;
    const id = messageId || crypto.randomUUID();
    addToSent(address, { id, from: emailAddress || address, to, subject, body, timestamp: Date.now(), read: true, encrypted: false, type: "email" });
    refreshMail();
    return id;
  }, [address, emailAddress, refreshMail]);

  const removeMail = useCallback(async (id) => {
    if (!address) return;
    // Try local delete
    delMsg(address, id);
    // Try incoming delete
    try { await fetch(`/api/incoming?id=${id}`, { method: "DELETE" }); } catch {}
    refreshMail();
  }, [address, refreshMail]);

  return (
    <MailContext.Provider value={{ address, keypair, inbox: mergedInbox, sent, ready, username, emailAddress, usernameLoading, claimUsername, sendMail, readMail, removeMail, refreshMail, saveSentEmail }}>
      {children}
    </MailContext.Provider>
  );
}

export function useMail() {
  const ctx = useContext(MailContext);
  if (!ctx) throw new Error("useMail must be used within MailProvider");
  return ctx;
}
