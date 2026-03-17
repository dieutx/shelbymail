const STORE_KEY = "shelbymail";

function getStore() {
  if (typeof window === "undefined") return { inbox: {}, sent: {}, keys: {} };
  const raw = localStorage.getItem(STORE_KEY);
  return raw ? JSON.parse(raw) : { inbox: {}, sent: {}, keys: {} };
}
function saveStore(store) { localStorage.setItem(STORE_KEY, JSON.stringify(store)); }

export function getKeypair(address) { return getStore().keys[address] || null; }
export function saveKeypair(address, keypair) {
  const store = getStore(); store.keys[address] = keypair; saveStore(store);
}
export function getPublicKeyForAddress(address) { return getStore().keys[address]?.publicKey || null; }

export function addToInbox(address, message) {
  const store = getStore();
  if (!store.inbox[address]) store.inbox[address] = [];
  store.inbox[address].unshift(message); saveStore(store);
}
export function getInbox(address) { return getStore().inbox[address] || []; }

export function addToSent(address, message) {
  const store = getStore();
  if (!store.sent[address]) store.sent[address] = [];
  store.sent[address].unshift(message); saveStore(store);
}
export function getSent(address) { return getStore().sent[address] || []; }

export function getMessage(address, id) {
  const inbox = getInbox(address);
  const sent = getSent(address);
  return inbox.find((m) => m.id === id) || sent.find((m) => m.id === id) || null;
}
export function markAsRead(address, id) {
  const store = getStore();
  const msg = (store.inbox[address] || []).find((m) => m.id === id);
  if (msg) { msg.read = true; saveStore(store); }
}
export function deleteMessage(address, id) {
  const store = getStore();
  store.inbox[address] = (store.inbox[address] || []).filter((m) => m.id !== id);
  store.sent[address] = (store.sent[address] || []).filter((m) => m.id !== id);
  saveStore(store);
}
export function registerPublicKey(address, publicKey) {
  const store = getStore();
  if (!store.keys[address]) store.keys[address] = {};
  store.keys[address].publicKey = publicKey;
  saveStore(store);
}
