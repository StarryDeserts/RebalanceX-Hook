# RebalanceX Hook Demo Recording Plan

Target length: 1–3 minutes. Recommended target: about 2:45.

## Recording setup checklist

- Use MetaMask for the live demo.
- Connect MetaMask to X Layer Testnet.
- Confirm the wallet has test OKB for gas.
- Run the frontend locally and keep the browser on the local app URL.
- Confirm MetaMask is connected to the local frontend origin.
- Keep an OKLink/X Layer explorer tab ready.
- Keep terminal windows, `.env.local`, private keys, and unrelated accounts out of frame.
- Use a clean browser window with only the landing page, console page, wallet popup, and explorer tab visible.

Recommended X Layer Testnet settings:

| Field | Value |
| --- | --- |
| Network name | X Layer Testnet |
| RPC URL | `https://testrpc.xlayer.tech` |
| Chain ID | `1952` |
| Currency symbol | `OKB` |
| Explorer | `https://www.okx.com/web3/explorer/xlayer-test` |

## Pre-demo reset and preparation

- Open the landing page at `/`.
- Open the console at `/console` in another tab or be ready to click Launch Demo Console.
- Make sure the Hook State card is visible on the console.
- Make sure `flowScore`, current fee, next same-side fee, and next rebalancing fee are visible.
- Connect MetaMask and verify the wallet is on X Layer Testnet.
- Refresh balances and allowances in Swap Lab.
- If needed, run Mint & Approve before recording or be ready to show it quickly.
- Keep a completed transaction hash ready as backup: `0x5b4816402b9cf46aa41af836e52153e39bc91f72652372bceb596bd0268568c6`.

## Exact video flow

### 0:00–0:15 — Introduce RebalanceX Hook

Say:

> RebalanceX Hook is a Uniswap v4 dynamic-fee Hook on X Layer. It makes crowded same-side swaps pay higher LP fees and gives rebalancing swaps a discount.

Highlight:

- Project name and hero tagline.
- X Layer / Uniswap v4 Hook positioning.

### 0:15–0:30 — Show landing page and core idea

Say:

> The goal is to help pools self-stabilize when short-term order flow becomes one-sided. Instead of using a frontend warning, the rule is enforced directly by the Hook.

Highlight:

- “Crowded same-side swaps pay higher LP fees.”
- “Rebalancing swaps get discounted fees.”
- Launch Demo Console CTA.

### 0:30–0:45 — Show deployed X Layer testnet proof

Say:

> This is deployed on X Layer Testnet, chain ID 1952. The demo uses valueless rX-A and rX-B mock tokens and a live RebalanceXHook contract.

Highlight:

- X Layer Testnet badge.
- Deployment cards or README/deployment section.
- Hook address: `0x5D38dc5aB586c2Eb96d7545eb694f50A29C650C0`.
- Pool ID: `0x3d90487c852a832f51c06f198bb1df30ddb9a42edaa52dc9894d4729c598a862`.

### 0:45–1:15 — Explain console flowScore and fee ladder

Say:

> The Hook tracks a bounded flowScore from -3 to 3. Positive pressure means swaps in the same direction become more expensive, while opposite-direction swaps become cheaper. The score also decays over blocks so stale pressure fades.

Highlight:

- Swap Lab direction toggle.
- Hook State card.
- 7-cell flowScore meter.
- Current fee state.
- Estimated next same-side fee and next rebalancing fee.

### 1:15–1:45 — Connect wallet and execute a swap

Say:

> I’m using MetaMask on X Layer Testnet. The console checks balances and PoolSwapTest allowance before opening the wallet, then simulates the swap before sending it.

Highlight:

- Connected wallet state.
- X Layer Testnet network state.
- rX-A/rX-B balances and allowances.
- Primary action button: Approve token if allowance is missing, otherwise Execute Swap.
- MetaMask confirmation for the swap.

### 1:45–2:10 — Show tx status, OKLink link, and Hook state refresh

Say:

> After confirmation, the UI links to the transaction on OKLink and refreshes the Hook state. The fee preview changes because the Hook updated flowScore onchain.

Highlight:

- Confirmed transaction status.
- OKLink transaction link.
- Refreshed `flowScore` and fee preview.
- If needed, open the explorer tab.

### 2:10–2:30 — Explain why this must be a Uniswap v4 Hook

Say:

> This has to be a Hook because the fee override happens inside beforeSwap, and the flow state update happens inside afterSwap. Any caller of the pool sees the same behavior; it is not just a frontend route or UI hint.

Highlight:

- Hook lifecycle explanation.
- beforeSwap / afterSwap wording in README or UI.

### 2:30–2:45 — Close with use cases and GitHub

Say:

> RebalanceX is a prototype for adaptive LP fees in new or volatile pools where order flow can become crowded. The code, deployment data, frontend, and recording notes are all in the GitHub repository.

Highlight:

- GitHub button/link.
- README if open.
- Final CTA / repository URL: `https://github.com/StarryDeserts/RebalanceX-Hook`.

## What not to show

- Private key.
- `.env.local`.
- Seed phrase or wallet recovery phrase.
- Long terminal logs.
- Irrelevant wallet accounts.
- Unfinished debug tabs or local tool folders.
- Any production-wallet balances or unrelated assets.

## Backup plan if live wallet interaction fails

If RPC, wallet popup, or block confirmation is slow during recording:

1. Show the already completed demo transaction: `0x5b4816402b9cf46aa41af836e52153e39bc91f72652372bceb596bd0268568c6`.
2. Open the OKLink/X Layer explorer proof for that tx.
3. Show the console Hook State card and event timeline/proof section.
4. Explain that the live flow was already executed on X Layer Testnet and the current UI uses the same deployed addresses.
5. Keep the narrative focused on the Hook mechanism rather than wallet troubleshooting.
