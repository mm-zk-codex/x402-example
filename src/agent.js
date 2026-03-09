import { config } from "dotenv";
import { x402Client, wrapFetchWithPayment, x402HTTPClient } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

config();

const baseUrl = process.env.RESOURCE_SERVER_URL || "http://localhost:4021";
const paidPath = process.env.PAID_PATH || "/api/premium-content";
const url = `${baseUrl}${paidPath}`;
const privateKey = process.env.AGENT_EVM_PRIVATE_KEY;

function decodeB64Json(value) {
  if (!value) return null;
  try {
    return JSON.parse(Buffer.from(value, "base64").toString("utf8"));
  } catch {
    return null;
  }
}

async function probeUnpaid() {
  const res = await fetch(url);
  const header = res.headers.get("payment-required");
  console.log("[probe] status:", res.status);
  if (header) {
    const decoded = decodeB64Json(header);
    console.log("[probe] payment-required:", JSON.stringify(decoded, null, 2));
  }
}

async function tryPaidFetch() {
  if (!privateKey) {
    console.log("[agent] AGENT_EVM_PRIVATE_KEY not set. Skipping paid attempt.");
    return;
  }

  const account = privateKeyToAccount(privateKey);
  const client = new x402Client();
  client.register("eip155:*", new ExactEvmScheme(account));

  const fetchWithPayment = wrapFetchWithPayment(fetch, client);

  console.log(`[agent] trying paid request to ${url}`);
  const response = await fetchWithPayment(url, { method: "GET" });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Paid request failed (${response.status}): ${text.slice(0, 300)}`);
  }

  const body = await response.json();
  console.log("[agent] paid response body:", JSON.stringify(body, null, 2));

  const settle = new x402HTTPClient(client).getPaymentSettleResponse(name =>
    response.headers.get(name),
  );
  console.log("[agent] payment settle response:", JSON.stringify(settle, null, 2));
}

async function main() {
  await probeUnpaid();
  await tryPaidFetch();
}

main().catch(err => {
  console.error(err?.message || err);
  process.exit(1);
});
