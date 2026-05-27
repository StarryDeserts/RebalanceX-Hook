# RebalanceX Hook

A Uniswap v4 dynamic-fee Hook on X Layer that makes crowded same-side swaps more expensive and rebalancing swaps cheaper.

## Quick facts

- Network: X Layer Testnet
- Chain ID: `1952`
- Protocol: Uniswap v4 Hook
- Contracts: Solidity + Foundry
- Frontend: Next.js + TypeScript + viem
- Tests: 25/25 Foundry tests passing
- Repository: https://github.com/StarryDeserts/RebalanceX-Hook

## Problem

New, thin, or volatile liquidity pools can become fragile when short-term order flow is one-sided. If many users push the pool in the same direction, LPs absorb more inventory risk while the fee stays static. A normal frontend can warn users, but it cannot enforce pool-level behavior across every caller.

## Solution

RebalanceX Hook tracks short-term directional pressure as a bounded `flowScore`. Crowded same-side swaps pay a higher LP fee, while swaps that rebalance the pool receive a discount. The rule is enforced inside the Uniswap v4 swap lifecycle, so it is onchain pool behavior rather than a UI hint.

## How it works

- `beforeSwap` decays the current `flowScore`, previews the incoming direction, and returns the dynamic LP fee override.
- `afterSwap` updates `flowScore` after the swap is applied.
- `flowScore` is clamped to `[-3, 3]`.
- Block-based decay moves stale pressure back toward neutral.
- Same-direction pressure increases the fee.
- Rebalancing flow decreases the fee.

## Fee ladder

| Pool pressure | Same-side swap fee | Rebalancing swap fee |
| --- | ---: | ---: |
| Neutral | 0.30% | 0.30% |
| `abs(flowScore) = 1` | 0.50% | 0.20% |
| `abs(flowScore) = 2` | 0.80% | 0.10% |
| `abs(flowScore) = 3` | 1.00% | 0.05% |

## Why Uniswap v4 Hook

This needs to happen at the pool level. RebalanceX is not routing advice, points, an offchain oracle, or a frontend-only warning. The Hook can observe swap direction, override the pool fee during `beforeSwap`, and update state during `afterSwap`, so every caller receives the same enforced dynamic-fee behavior.

## Why X Layer

X Layer Testnet gives the project a low-cost environment for deployed swaps, explorer proof, and fast iteration. The current demo stack is deployed on X Layer Testnet with valueless mock tokens for hackathon evaluation.

## Deployed contracts

Source of truth: `deployments/xlayer-testnet-1952.json`

| Item | Value |
| --- | --- |
| Network | X Layer Testnet |
| Chain ID | `1952` |
| Explorer | `https://www.okx.com/web3/explorer/xlayer-test` |
| PoolManager | `0x9cA04A8d79dFd4Ec967708E1a6335E2995Db6ace` |
| PoolModifyLiquidityTest | `0xF66c4Eb2a30409a494FBACb9521a513aD793048A` |
| PoolSwapTest | `0x4124D427b6644F9e800Be587189b369fA607B8E7` |
| MockERC20 rX-A | `0x9Be0ad966B54E35546C65ba3727175e64636A857` |
| MockERC20 rX-B | `0x9940Dd1Ac0Dd4ca3D96D74FeFb9A9D957BF97314` |
| RebalanceXHook | `0x5D38dc5aB586c2Eb96d7545eb694f50A29C650C0` |
| AtomicDemoSwapExecutor | `0x2FF2BF302F81F06a998195c35aEdAA48244289Dd` |
| Pool ID | `0x3d90487c852a832f51c06f198bb1df30ddb9a42edaa52dc9894d4729c598a862` |
| Recorded demo tx | `0x5b4816402b9cf46aa41af836e52153e39bc91f72652372bceb596bd0268568c6` |

The recorded demo transaction runs 3 same-direction swaps followed by 1 opposite-direction swap and leaves `flowScore = 2`.

## Frontend

Routes:

- `/` — landing page
- `/console` — live demo console
- `/demo` — redirects to `/console`

Local run:

```bash
pnpm --dir frontend install
pnpm --dir frontend dev
```

Open the local Next.js URL, connect MetaMask, and switch to X Layer Testnet.

Recommended MetaMask network settings:

| Field | Value |
| --- | --- |
| Network name | X Layer Testnet |
| RPC URL | `https://testrpc.xlayer.tech` |
| Chain ID | `1952` |
| Currency symbol | `OKB` |
| Explorer | `https://www.okx.com/web3/explorer/xlayer-test` |

## Demo walkthrough

1. Open `/` and show the core idea: crowded flow pays more, rebalancing flow pays less.
2. Open `/console` and show `flowScore`, current fee state, next same-side fee, and next rebalancing fee.
3. Connect MetaMask on X Layer Testnet.
4. Mint and approve valueless rX-A/rX-B mock tokens if needed.
5. Execute a single exact-in pool swap through `PoolSwapTest`.
6. Confirm the transaction status, open the OKLink explorer link, and observe the refreshed Hook state.

MetaMask is recommended for the live demo. OKX Wallet may show mock-token metadata or approval UI issues for these custom test tokens, even when chain state updates correctly.

## Development setup

```bash
pnpm --dir frontend install
pnpm --dir frontend typecheck
pnpm --dir frontend build
forge build
forge test -vvv
```

Expected core test result: 25 Foundry tests pass.

## Security boundaries and limitations

- Testnet mock-token demo only.
- Not production-ready liquidity infrastructure.
- No oracle.
- No custom accounting.
- No Universal Router integration.
- Single demo pool.
- Exact-in, single-pool swaps only.
- Event timeline may be partially static if live indexing is not enabled.
- No private keys or `.env.local` contents should be committed.

## Future work

- Live event indexing.
- Production router integration.
- Multiple pools.
- Richer analytics.
- Independent audit.
- Mainnet deployment using official X Layer Uniswap v4 addresses.

## Disclaimer

This is a testnet mock-token hackathon demo. It is not financial advice and is not production infrastructure.
