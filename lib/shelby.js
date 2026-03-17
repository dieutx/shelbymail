import { ShelbyBlob } from "@shelby-protocol/sdk/browser";

const SHELBY_NETWORK = "testnet";

export async function storeMessage(messageObj) {
  const json = JSON.stringify(messageObj);
  const blob = new ShelbyBlob(new TextEncoder().encode(json));
  return await blob.store({ network: SHELBY_NETWORK });
}

export async function loadMessage(blobId) {
  const blob = await ShelbyBlob.load(blobId, { network: SHELBY_NETWORK });
  return JSON.parse(new TextDecoder().decode(blob.data));
}
