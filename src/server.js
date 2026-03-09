import { config } from "dotenv";
import express from "express";
import { paymentMiddleware, x402ResourceServer } from "@x402/express";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { ExactEvmScheme } from "@x402/evm/exact/server";

config();

const port = Number(process.env.PORT || 4021);
const facilitatorUrl = process.env.FACILITATOR_URL || "https://facilitator.x402.abs.xyz";
const network = process.env.X402_NETWORK || "eip155:11124";
const asset = process.env.X402_ASSET || "0xbd28bd5a3ef540d1582828ce2a1a657353008c61";
const amount = process.env.X402_AMOUNT || "10000";
const payTo = process.env.PAY_TO_ADDRESS;

if (!payTo) {
  console.error("Missing PAY_TO_ADDRESS in environment");
  process.exit(1);
}

const app = express();

app.use(express.json());
app.use(express.static("public"));

const facilitatorClient = new HTTPFacilitatorClient({ url: facilitatorUrl });
const resourceServer = new x402ResourceServer(facilitatorClient).register(
  network,
  new ExactEvmScheme(),
);

app.use(
  paymentMiddleware(
    {
      "GET /api/premium-content": {
        accepts: [
          {
            scheme: "exact",
            network,
            price: {
              asset,
              amount,
              extra: {
                name: "USD Coin",
                version: "2",
              },
            },
            payTo,
          },
        ],
        description: "Premium research note",
        mimeType: "application/json",
      },
    },
    resourceServer,
  ),
);

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/premium-content", (_req, res) => {
  res.json({
    title: "Premium Signal",
    summary: "Agents that can settle x402 can pull this payload automatically.",
    generatedAt: new Date().toISOString(),
    data: {
      market: "ABSTRACT_TESTNET",
      signal: "BUILD",
      confidence: 0.74,
    },
  });
});

app.listen(port, () => {
  console.log(`x402 demo server running on http://localhost:${port}`);
  console.log(`Paid endpoint: http://localhost:${port}/api/premium-content`);
  console.log(`Facilitator: ${facilitatorUrl}`);
  console.log(`Network: ${network}`);
  console.log(`Asset: ${asset}`);
  console.log(`Amount: ${amount}`);
});
