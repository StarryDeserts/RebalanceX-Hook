# RebalanceX Contract Integration

Round 1 provides the Solidity/Foundry contract foundation only. UI/UX design and frontend implementation will be handled later through open-design.

## Deployed addresses (X Layer Testnet, chain 1952)

| Item | Address |
| --- | --- |
| Hook contract | `REBALANCEX_HOOK=0x5D38dc5aB586c2Eb96d7545eb694f50A29C650C0` |
| PoolId | `REBALANCEX_POOL_ID=0x3d90487c852a832f51c06f198bb1df30ddb9a42edaa52dc9894d4729c598a862` |
| PoolManager | `POOL_MANAGER=0x9cA04A8d79dFd4Ec967708E1a6335E2995Db6ace` |
| Modify liquidity helper | `MODIFY_LIQUIDITY_ROUTER=0xF66c4Eb2a30409a494FBACb9521a513aD793048A` |
| Swap helper | `SWAP_ROUTER=0x4124D427b6644F9e800Be587189b369fA607B8E7` |
| Mock token A (rX-A) | `TOKEN_A=0x9Be0ad966B54E35546C65ba3727175e64636A857` |
| Mock token B (rX-B) | `TOKEN_B=0x9940Dd1Ac0Dd4ca3D96D74FeFb9A9D957BF97314` |

## Scope

- One configured dynamic-fee pool.
- ExactIn swaps only; exactOut reverts.
- No multihop, Universal Router integration, user-level state, points, cooldowns, oracle, or custom accounting.
- Hook permissions enabled: `afterInitialize`, `beforeSwap`, `afterSwap`.
- Return-delta permissions disabled.

## Read surface

- `poolConfigured() -> bool`
- `configuredPoolId() -> bytes32`
- `getFlowState(PoolKey key) -> (int8 flowScore, uint256 lastBlock)`
- `previewFee(PoolKey key, bool zeroForOne, int256 amountSpecified) -> (uint24 fee, int8 currentScore, int8 projectedScore)`
- Constants: `MIN_FLOW_SCORE`, `MAX_FLOW_SCORE`, `BASE_FEE`, `MIN_FEE`, `MAX_FEE`

`previewFee` expects exactIn sign convention (`amountSpecified < 0`) and returns unflagged display fees.

## Write/demo surface

- Owner setup: `setPoolConfig(PoolKey key)` before pool initialization.
- Pool setup script: `script/03_CreatePoolAndSeedLiquidity.s.sol` creates the dynamic-fee pool, approves both mock tokens for the liquidity helper, and seeds liquidity.
- Demo script: `script/04_DemoSwaps.s.sol` funds an atomic executor and runs three same-direction exactIn swaps plus one opposite-direction exactIn swap in one transaction.

## Events

```solidity
event PoolConfigSet(bytes32 indexed poolId, uint24 baseFee, uint24 minFee, uint24 maxFee);
event FlowStateUpdated(
    bytes32 indexed poolId,
    int8 oldScore,
    int8 decayedScore,
    int8 newScore,
    bool zeroForOne,
    uint256 amountAbs,
    uint24 appliedFee
);
```

## Fee units and ladder

Uniswap v4 LP fee units are hundredths of a bip: `3000 = 0.30%`, `10000 = 1.00%`, `500 = 0.05%`.

| Current score | Swap direction | Fee |
| --- | --- | ---: |
| `0` | either | `3000` / 0.30% |
| `abs(score) = 1` | same direction | `5000` / 0.50% |
| `abs(score) = 1` | opposite direction | `2000` / 0.20% |
| `abs(score) = 2` | same direction | `8000` / 0.80% |
| `abs(score) = 2` | opposite direction | `1000` / 0.10% |
| `abs(score) = 3` | same direction | `10000` / 1.00% |
| `abs(score) = 3` | opposite direction | `500` / 0.05% |

`zeroForOne` moves `flowScore` up by one step; `oneForZero` moves it down by one step. Elapsed blocks decay the stored score toward zero before the next fee quote/update.

## Expected frontend demo flow

1. Connect wallet.
2. Switch to X Layer testnet.
3. Show current `flowScore` from `getFlowState`.
4. Show current and projected fee from `previewFee`.
5. Execute a same-direction exactIn swap through the demo swap helper.
6. Execute an opposite-direction exactIn swap through the demo swap helper.
7. Show `FlowStateUpdated` events and updated `flowScore`.

## Official references

- Uniswap v4 Hooks: https://developers.uniswap.org/docs/protocols/v4/concepts/hooks
- Uniswap v4 swap hooks: https://developers.uniswap.org/docs/protocols/v4/guides/hooks/swap-hooks
- Uniswap v4 dynamic fees: https://developers.uniswap.org/docs/protocols/v4/concepts/dynamic-fees
- Hook deployment and address flags: https://developers.uniswap.org/docs/protocols/v4/guides/hooks/hook-deployment
- OpenZeppelin Uniswap Hooks: https://docs.openzeppelin.com/uniswap-hooks
- OpenZeppelin Hook fee APIs: https://docs.openzeppelin.com/uniswap-hooks/api/fee
