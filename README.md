# x402 Web + Agent Demo

This project gives you:

- A public webpage (`/`) you can later host behind DNS.
- A paid API endpoint (`/api/premium-content`) protected with `x402`.
- An agent script that probes the endpoint and then tries to pay automatically.

## 1) Install

```bash
npm install
```

## 2) Configure

```bash
cp .env.example .env
```

Set at minimum:

- `PAY_TO_ADDRESS`: receiver wallet for payments.
- `AGENT_EVM_PRIVATE_KEY`: funded agent wallet private key (Abstract testnet for default network).

Default paid requirement is configured as:

- `X402_NETWORK=eip155:11124` (Abstract testnet)
- `X402_ASSET=0xbd28bd5a3ef540d1582828ce2a1a657353008c61` (USDC on Abstract testnet)
- `X402_AMOUNT=10000` (0.01 USDC with 6 decimals)

## 3) Run server

```bash
npm start
```

Open http://localhost:4021 and click the button.
You should see a `402` response plus a decoded `payment-required` object.

## 4) Run agent

In another terminal:

```bash
npm run agent
```

Expected behavior:

- First it probes without payment and prints the `402` challenge.
- If `AGENT_EVM_PRIVATE_KEY` is set and funded, it attempts the paid request and prints:
  - paid response body
  - `payment-response` settlement metadata

## Hosting later on DNS

You can deploy this Express app anywhere and point your DNS at it.

- Keep the paid route path stable (`/api/premium-content`) so agent configs do not break.
- Set `RESOURCE_SERVER_URL` in agents to your public domain, e.g. `https://api.yourdomain.com`.

## Notes

- Default network is `eip155:11124` (Abstract testnet) with the demo facilitator URL.
- For production, run your own facilitator and secure key/ops handling.
