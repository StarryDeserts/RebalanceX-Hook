# RebalanceX Hook Submission Copy

## Project name

RebalanceX Hook

## One-line description

RebalanceX Hook is a Uniswap v4 dynamic-fee Hook on X Layer that makes crowded same-side swaps pay higher LP fees and gives rebalancing swaps a discount.

## Short description

A deployed Uniswap v4 Hook on X Layer Testnet that tracks short-term directional flow and dynamically adjusts LP fees to help pools self-stabilize.

## Longer description

RebalanceX Hook addresses a common problem for new, thin, or volatile liquidity pools: short-term order flow can become crowded in one direction, increasing LP inventory risk while static fees remain unchanged.

The Hook tracks directional pressure as a bounded `flowScore` from `-3` to `3`. In `beforeSwap`, it applies a dynamic LP fee override: swaps that continue the crowded direction pay more, while swaps that rebalance the pool receive a discount. In `afterSwap`, it updates the score onchain, with block-based decay so stale pressure fades over time.

This is pool-level behavior enforced by Uniswap v4 Hooks, not a frontend hint. The demo is deployed on X Layer Testnet with mock rX-A/rX-B tokens, a live Next.js console, wallet connection, token mint/approval, swap execution, explorer links, and live Hook-state refresh.

## Technical highlights

- Uniswap v4 dynamic-fee Hook.
- `beforeSwap` returns a fee override based on projected flow pressure.
- `afterSwap` updates onchain `flowScore`.
- `flowScore` is bounded to `[-3, 3]`.
- Block-based decay pulls stale flow back toward neutral.
- Same-direction swaps pay higher LP fees.
- Rebalancing swaps receive lower LP fees.
- Foundry test suite covers fee ladder, decay, permissions, invalid pools, afterSwap updates, and integration flow.
- Next.js demo console reads live Hook state and executes testnet swaps with MetaMask.

## Deployment summary

- Network: X Layer Testnet
- Chain ID: `1952`
- Explorer: `https://www.okx.com/web3/explorer/xlayer-test`
- PoolManager: `0x9cA04A8d79dFd4Ec967708E1a6335E2995Db6ace`
- PoolModifyLiquidityTest: `0xF66c4Eb2a30409a494FBACb9521a513aD793048A`
- PoolSwapTest: `0x4124D427b6644F9e800Be587189b369fA607B8E7`
- MockERC20 rX-A: `0x9Be0ad966B54E35546C65ba3727175e64636A857`
- MockERC20 rX-B: `0x9940Dd1Ac0Dd4ca3D96D74FeFb9A9D957BF97314`
- RebalanceXHook: `0x5D38dc5aB586c2Eb96d7545eb694f50A29C650C0`
- AtomicDemoSwapExecutor: `0x2FF2BF302F81F06a998195c35aEdAA48244289Dd`
- Pool ID: `0x3d90487c852a832f51c06f198bb1df30ddb9a42edaa52dc9894d4729c598a862`
- Recorded demo transaction: `0x5b4816402b9cf46aa41af836e52153e39bc91f72652372bceb596bd0268568c6`
- Recorded demo result: `flowScore = 2` after 3 same-direction swaps plus 1 opposite-direction swap.

## GitHub URL

https://github.com/StarryDeserts/RebalanceX-Hook

## Demo video

Demo video URL: pending final recording.

## Suggested submission form copy

**Short:**

RebalanceX Hook is a deployed Uniswap v4 dynamic-fee Hook on X Layer Testnet that makes crowded same-side swaps more expensive and rebalancing swaps cheaper.

**Long:**

RebalanceX Hook helps liquidity pools respond to short-term one-sided order flow. It tracks a bounded `flowScore` onchain and uses Uniswap v4's Hook lifecycle to adjust the pool LP fee dynamically. Crowded same-direction swaps pay more, while swaps that rebalance the pool get a discount. The project includes Foundry contracts and tests, an X Layer Testnet deployment, and a Next.js demo console with MetaMask wallet connection, mock-token mint/approval, real swap execution through `PoolSwapTest`, OKLink transaction links, and live Hook-state refresh.

## X/Twitter post draft

RebalanceX Hook is a Uniswap v4 dynamic-fee Hook on X Layer that makes crowded same-side swaps pay higher LP fees and gives rebalancing swaps a discount.

Built for #BuildX with @XLayerOfficial, @Uniswap, and @flapdotsh.

Demo stack is live on X Layer Testnet with Foundry contracts, Next.js console, wallet swaps, OKLink proof, and 25/25 tests passing.

GitHub: https://github.com/StarryDeserts/RebalanceX-Hook

Demo video: pending final recording.

## Boundaries

- Testnet mock-token demo only.
- Not production-ready liquidity infrastructure.
- No oracle.
- No custom accounting.
- No Universal Router integration.
- Single demo pool.
- Exact-in, single-pool swaps only.
- Not financial advice.
