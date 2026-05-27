// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Test} from "forge-std/Test.sol";

import {BaseHook} from "@openzeppelin/uniswap-hooks/base/BaseHook.sol";
import {BeforeSwapDelta, BeforeSwapDeltaLibrary} from "@uniswap/v4-core/src/types/BeforeSwapDelta.sol";
import {BalanceDelta, BalanceDeltaLibrary} from "@uniswap/v4-core/src/types/BalanceDelta.sol";
import {Currency} from "@uniswap/v4-core/src/types/Currency.sol";
import {Hooks} from "@uniswap/v4-core/src/libraries/Hooks.sol";
import {IHooks} from "@uniswap/v4-core/src/interfaces/IHooks.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";
import {LPFeeLibrary} from "@uniswap/v4-core/src/libraries/LPFeeLibrary.sol";
import {PoolId, PoolIdLibrary} from "@uniswap/v4-core/src/types/PoolId.sol";
import {PoolKey} from "@uniswap/v4-core/src/types/PoolKey.sol";
import {SwapParams} from "@uniswap/v4-core/src/types/PoolOperation.sol";

import {RebalanceXHook} from "../src/RebalanceXHook.sol";

abstract contract RebalanceXTestBase is Test {
    using LPFeeLibrary for uint24;
    using PoolIdLibrary for PoolKey;

    uint160 internal constant REBALANCEX_FLAGS =
        Hooks.AFTER_INITIALIZE_FLAG | Hooks.BEFORE_SWAP_FLAG | Hooks.AFTER_SWAP_FLAG;

    address internal owner = makeAddr("owner");
    address internal poolManager = makeAddr("poolManager");
    address internal swapper = makeAddr("swapper");

    RebalanceXHook internal hook;
    PoolKey internal key;
    bytes32 internal poolId;

    function setUp() public virtual {
        address hookAddress = address(uint160(REBALANCEX_FLAGS) | (uint160(0x4444) << 144));
        deployCodeTo("RebalanceXHook.sol:RebalanceXHook", abi.encode(IPoolManager(poolManager), owner), hookAddress);
        hook = RebalanceXHook(hookAddress);

        key = PoolKey({
            currency0: Currency.wrap(address(0x1000)),
            currency1: Currency.wrap(address(0x2000)),
            fee: LPFeeLibrary.DYNAMIC_FEE_FLAG,
            tickSpacing: 60,
            hooks: IHooks(address(hook))
        });
        poolId = PoolId.unwrap(key.toId());
    }

    function configurePool() internal {
        vm.prank(owner);
        hook.setPoolConfig(key);
    }

    function initializePool() internal {
        vm.prank(poolManager);
        bytes4 selector = hook.afterInitialize(swapper, key, uint160(1 << 96), 0);
        assertEq(selector, hook.afterInitialize.selector);
    }

    function exactInParams(bool zeroForOne) internal pure returns (SwapParams memory) {
        return SwapParams({zeroForOne: zeroForOne, amountSpecified: -1 ether, sqrtPriceLimitX96: 0});
    }

    function exactOutParams(bool zeroForOne) internal pure returns (SwapParams memory) {
        return SwapParams({zeroForOne: zeroForOne, amountSpecified: 1 ether, sqrtPriceLimitX96: 0});
    }

    function beforeSwapFee(bool zeroForOne) internal returns (uint24 unflaggedFee) {
        vm.prank(poolManager);
        (bytes4 selector, BeforeSwapDelta delta, uint24 feeOverride) =
            hook.beforeSwap(swapper, key, exactInParams(zeroForOne), "");

        assertEq(selector, hook.beforeSwap.selector);
        assertEq(BeforeSwapDelta.unwrap(delta), BeforeSwapDelta.unwrap(BeforeSwapDeltaLibrary.ZERO_DELTA));
        assertTrue(feeOverride.isOverride());

        unflaggedFee = feeOverride.removeOverrideFlag();
        assertLe(unflaggedFee, LPFeeLibrary.MAX_LP_FEE);
    }

    function afterSwap(bool zeroForOne) internal {
        vm.prank(poolManager);
        (bytes4 selector, int128 hookDelta) =
            hook.afterSwap(swapper, key, exactInParams(zeroForOne), BalanceDeltaLibrary.ZERO_DELTA, "");

        assertEq(selector, hook.afterSwap.selector);
        assertEq(hookDelta, 0);
    }

    function flowScore() internal view returns (int8 score) {
        (score,) = hook.getFlowState(key);
    }

    function assertFlowState(int8 expectedScore, uint256 expectedLastBlock) internal view {
        (int8 score, uint256 lastBlock) = hook.getFlowState(key);
        assertEq(score, expectedScore);
        assertEq(lastBlock, expectedLastBlock);
    }
}
