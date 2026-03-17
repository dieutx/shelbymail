import nacl from "tweetnacl";
import { decodeUTF8, encodeUTF8, encodeBase64, decodeBase64 } from "tweetnacl-util";

export function generateKeypair() {
  const kp = nacl.box.keyPair();
  return { publicKey: encodeBase64(kp.publicKey), secretKey: encodeBase64(kp.secretKey) };
}

export function encryptMessage(plaintext, recipientPublicKeyB64, senderSecretKeyB64) {
  const nonce = nacl.randomBytes(nacl.box.nonceLength);
  const messageBytes = decodeUTF8(plaintext);
  const recipientPk = decodeBase64(recipientPublicKeyB64);
  const senderSk = decodeBase64(senderSecretKeyB64);
  const encrypted = nacl.box(messageBytes, nonce, recipientPk, senderSk);
  return { nonce: encodeBase64(nonce), ciphertext: encodeBase64(encrypted) };
}

export function decryptMessage(ciphertextB64, nonceB64, senderPublicKeyB64, recipientSecretKeyB64) {
  const ciphertext = decodeBase64(ciphertextB64);
  const nonce = decodeBase64(nonceB64);
  const senderPk = decodeBase64(senderPublicKeyB64);
  const recipientSk = decodeBase64(recipientSecretKeyB64);
  const decrypted = nacl.box.open(ciphertext, nonce, senderPk, recipientSk);
  if (!decrypted) return null;
  return encodeUTF8(decrypted);
}

export function deriveKeypairFromSignature(signatureHex) {
  const sigBytes = hexToBytes(signatureHex);
  const seed = nacl.hash(sigBytes).slice(0, 32);
  const kp = nacl.box.keyPair.fromSecretKey(seed);
  return { publicKey: encodeBase64(kp.publicKey), secretKey: encodeBase64(kp.secretKey) };
}

function hexToBytes(hex) {
  const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(clean.substr(i * 2, 2), 16);
  return bytes;
}
