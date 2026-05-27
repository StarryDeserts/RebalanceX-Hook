# RebalanceX X Layer Testnet Deployment Plan

Round 1 creates compileable script skeletons only. Do not broadcast to X Layer until Round 2 explicitly approves deployment.

## X Layer testnet constants

| Item | Value |
| --- | --- |
| Chain ID | `1952` |
| Native gas token | `OKB` |
| Foundry RPC env var | `XLAYER_RPC` |
| Official RPC | `https://testrpc.xlayer.tech/terigon` |
| Alternate official RPC | `https://xlayertestrpc.okx.com/terigon` |
| Explorer | `https://www.okx.com/web3/explorer/xlayer-test` |
| Faucet | `https://web3.okx.com/xlayer/faucet/xlayerfaucet` |

Official Uniswap v4 deployments list X Layer mainnet (`chainId 196`), but no confirmed official X Layer testnet v4 deployment was found in Round 1 research. Treat X Layer testnet as requiring a self-deployed mini v4 demo stack.

## Deployment assumptions

- Use a self-deployed `PoolManager` and test helper routers for the hackathon demo.
- Use mock ERC20 tokens only; the test helper routers are not production infrastructure.
- Seeded liquidity is owned by the public `PoolModifyLiquidityTest` helper and can be removed by any caller using the same ticks/salt. This is acceptable only for throwaway mock-token deployments.
- Deploy `RebalanceXHook` with HookMiner and the deterministic CREATE2 deployer `0x4e59b44847b379578588920cA78FbF26c0B4956C`.
- Required hook flags: `AFTER_INITIALIZE_FLAG | BEFORE_SWAP_FLAG | AFTER_SWAP_FLAG`.
- Create a dynamic-fee pool with `LPFeeLibrary.DYNAMIC_FEE_FLAG`.
- Call `setPoolConfig` before `PoolManager.initialize`.
- Requires verification in Round 2: OKLink/OKX explorer verification parameters and any chain short name required by tooling.

## Script order

1. `script/00_DeployMiniV4.s.sol` — deploy `PoolManager`, `PoolModifyLiquidityTest`, and `PoolSwapTest`.
2. `script/01_DeployMocks.s.sol` — deploy two mock ERC20 tokens and mint demo balances.
3. `script/02_DeployRebalanceXHook.s.sol` — mine and deploy the hook at a valid permission-bit address.
4. `script/03_CreatePoolAndSeedLiquidity.s.sol` — configure the hook, initialize one dynamic-fee pool, and seed liquidity.
5. `script/04_DemoSwaps.s.sol` — funds an atomic demo executor and runs three same-direction exactIn swaps plus one opposite-direction exactIn swap in a single transaction so one-block decay does not erase the demo sequence between broadcasted swaps.

## Environment variables

```bash
export XLAYER_RPC="https://testrpc.xlayer.tech/terigon"
export POOL_MANAGER="0x..."
export MODIFY_LIQUIDITY_ROUTER="0x..."
export SWAP_ROUTER="0x..."
export REBALANCEX_HOOK="0x..."
export REBALANCEX_OWNER="0x..."
export TOKEN_A="0x..."
export TOKEN_B="0x..."
export DEMO_RECIPIENT="0x..."
```

Foundry private key handling should use local environment or wallet tooling at run time. No private keys are hardcoded in scripts. `03_CreatePoolAndSeedLiquidity` approves both mock tokens for the liquidity helper. `04_DemoSwaps` transfers mock-token funding to an atomic executor, which approves the swap helper and returns leftover balances to the broadcaster.

## Round 1 dry-run commands only

```bash
forge script script/00_DeployMiniV4.s.sol:DeployMiniV4 --rpc-url "$XLAYER_RPC"
forge script script/01_DeployMocks.s.sol:DeployMocks --rpc-url "$XLAYER_RPC"
forge script script/02_DeployRebalanceXHook.s.sol:DeployRebalanceXHook --rpc-url "$XLAYER_RPC"
forge script script/03_CreatePoolAndSeedLiquidity.s.sol:CreatePoolAndSeedLiquidity --rpc-url "$XLAYER_RPC"
forge script script/04_DemoSwaps.s.sol:DemoSwaps --rpc-url "$XLAYER_RPC"
```

Add `--broadcast` only in Round 2 after reviewing addresses, funded wallet state, approvals, and explorer verification details.

## Official references

- X Layer network information: https://web3.okx.com/xlayer/docs/developer/build-on-xlayer/network-information
- X Layer RPC endpoints: https://web3.okx.com/xlayer/docs/developer/rpc-endpoints/rpc-endpoints
- X Layer faucet: https://web3.okx.com/xlayer/faucet/xlayerfaucet
- Uniswap v4 deployments: https://docs.uniswap.org/contracts/v4/deployments
- Uniswap hook deployment: https://developers.uniswap.org/docs/protocols/v4/guides/hooks/hook-deployment
- Uniswap v4-template tooling: https://developers.uniswap.org/docs/community/tooling/v4-template
- Foundry dependencies: https://getfoundry.sh/projects/dependencies
- Foundry Solidity compiler configuration: https://getfoundry.sh/config/reference/solidity-compiler
