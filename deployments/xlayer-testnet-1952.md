# RebalanceX — X Layer Testnet Deployment

**Network:** X Layer Testnet (chain 1952)
**Deployed:** 2026-05-27
**Explorer:** https://www.okx.com/web3/explorer/xlayer-test
**Note:** Valueless mock-token hackathon demo. Not production infrastructure.

## Contracts

| Contract | Address | Tx Hash |
|----------|---------|---------|
| PoolManager | `0x9cA04A8d79dFd4Ec967708E1a6335E2995Db6ace` | `0xa209...dfb7` |
| PoolModifyLiquidityTest | `0xF66c4Eb2a30409a494FBACb9521a513aD793048A` | `0x6222...6845` |
| PoolSwapTest | `0x4124D427b6644F9e800Be587189b369fA607B8E7` | `0x0b43...a6ac` |
| MockERC20 (rX-A) | `0x9Be0ad966B54E35546C65ba3727175e64636A857` | `0x7357...eb36` |
| MockERC20 (rX-B) | `0x9940Dd1Ac0Dd4ca3D96D74FeFb9A9D957BF97314` | `0x65f0...9339` |
| RebalanceXHook | `0x5D38dc5aB586c2Eb96d7545eb694f50A29C650C0` | `0x0604...9a85` |
| AtomicDemoSwapExecutor | `0x2FF2BF302F81F06a998195c35aEdAA48244289Dd` | `0x23b0...1075` |

## Pool

- **Pool ID:** `0x3d90487c852a832f51c06f198bb1df30ddb9a42edaa52dc9894d4729c598a862`
- **Currency 0:** `0x9940Dd1Ac0Dd4ca3D96D74FeFb9A9D957BF97314` (rX-B)
- **Currency 1:** `0x9Be0ad966B54E35546C65ba3727175e64636A857` (rX-A)
- **Fee:** DYNAMIC_FEE_FLAG
- **Tick Spacing:** 60
- **Hook:** `0x5D38dc5aB586c2Eb96d7545eb694f50A29C650C0`

## Hook Permissions

afterInitialize, beforeSwap, afterSwap enabled. No return-delta permissions.

## Demo Swap Results

| Item | Value |
|------|-------|
| Executor `run()` tx | `0x5b4816402b9cf46aa41af836e52153e39bc91f72652372bceb596bd0268568c6` |
| Swap pattern | 3 same-direction (zeroForOne) + 1 opposite |
| Flow score after | **2** (expected: 3 - 1 = 2) |
| Last block | 31409654 |

## Deployment Scripts

All 5 scripts in `script/` were broadcast sequentially with `--slow` flag:

| Script | Description | Tx count |
|--------|-------------|----------|
| `00_DeployMiniV4.s.sol` | PoolManager + test routers | 3 |
| `01_DeployMocks.s.sol` | Mock ERC20 tokens + mints | 4 |
| `02_DeployRebalanceXHook.s.sol` | Hook via CREATE2 | 1 |
| `03_CreatePoolAndSeedLiquidity.s.sol` | Approvals + pool init + liquidity | 5 |
| `04_DemoSwaps.s.sol` | Executor deploy + funding + swaps | 4 |

## Build Configuration

PoolManager required `via_ir = true` with `optimizer_runs = 44444444` (matching v4-core's production settings) to fit within the EIP-170 24576-byte contract size limit. Runtime bytecode: 24009 bytes.
