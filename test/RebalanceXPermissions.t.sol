// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {BaseHook} from "@openzeppelin/uniswap-hooks/base/BaseHook.sol";
import {Hooks} from "@uniswap/v4-core/src/libraries/Hooks.sol";
import {IHooks} from "@uniswap/v4-core/src/interfaces/IHooks.sol";
import {PoolId, PoolIdLibrary} from "@uniswap/v4-core/src/types/PoolId.sol";
import {PoolKey} from "@uniswap/v4-core/src/types/PoolKey.sol";

import {RebalanceXHook} from "../src/RebalanceXHook.sol";
import {RebalanceXTestBase} from "./RebalanceXTestBase.sol";

contract RebalanceXPermissionsTest is RebalanceXTestBase {
    using PoolIdLibrary for PoolKey;

    event PoolConfigSet(bytes32 indexed poolId, uint24 baseFee, uint24 minFee, uint24 maxFee);

    function test_getHookPermissions_matchesUsedCallbacks() public view {
        Hooks.Permissions memory permissions = hook.getHookPermissions();

        assertFalse(permissions.beforeInitialize);
        assertTrue(permissions.afterInitialize);
        assertFalse(permissions.beforeAddLiquidity);
        assertFalse(permissions.afterAddLiquidity);
        assertFalse(permissions.beforeRemoveLiquidity);
        assertFalse(permissions.afterRemoveLiquidity);
        assertTrue(permissions.beforeSwap);
        assertTrue(permissions.afterSwap);
        assertFalse(permissions.beforeDonate);
        assertFalse(permissions.afterDonate);
        assertFalse(permissions.beforeSwapReturnDelta);
        assertFalse(permissions.afterSwapReturnDelta);
        assertFalse(permissions.afterAddLiquidityReturnDelta);
        assertFalse(permissions.afterRemoveLiquidityReturnDelta);
    }

    function test_hookAddress_containsExpectedPermissionFlagsOnly() public view {
        uint160 actualFlags = uint160(address(hook)) & Hooks.ALL_HOOK_MASK;
        assertEq(actualFlags, REBALANCEX_FLAGS);
        assertEq(actualFlags & Hooks.BEFORE_SWAP_RETURNS_DELTA_FLAG, 0);
        assertEq(actualFlags & Hooks.AFTER_SWAP_RETURNS_DELTA_FLAG, 0);
        assertEq(actualFlags & Hooks.AFTER_ADD_LIQUIDITY_RETURNS_DELTA_FLAG, 0);
        assertEq(actualFlags & Hooks.AFTER_REMOVE_LIQUIDITY_RETURNS_DELTA_FLAG, 0);
    }

    function test_setPoolConfig_emitsPoolConfigSet() public {
        vm.expectEmit(true, true, true, true, address(hook));
        emit PoolConfigSet(poolId, hook.BASE_FEE(), hook.MIN_FEE(), hook.MAX_FEE());

        configurePool();
        assertEq(hook.configuredPoolId(), poolId);
        assertTrue(hook.poolConfigured());
    }

    function test_afterInitialize_isRestrictedToConfiguredPool() public {
        vm.prank(poolManager);
        vm.expectRevert(abi.encodeWithSelector(RebalanceXHook.UnconfiguredPool.selector, poolId));
        hook.afterInitialize(swapper, key, uint160(1 << 96), 0);
    }

    function test_directBeforeSwapFromNonPoolManager_reverts() public {
        configurePool();
        vm.expectRevert(BaseHook.NotPoolManager.selector);
        hook.beforeSwap(swapper, key, exactInParams(true), "");
    }

    function test_setPoolConfig_rejectsNonDynamicFeePool() public {
        PoolKey memory staticFeeKey = key;
        staticFeeKey.fee = 3_000;

        vm.prank(owner);
        vm.expectRevert(abi.encodeWithSelector(RebalanceXHook.NonDynamicFeePool.selector, 3_000));
        hook.setPoolConfig(staticFeeKey);
    }

    function test_setPoolConfig_rejectsWrongHookAddress() public {
        PoolKey memory wrongHookKey = key;
        wrongHookKey.hooks = IHooks(address(0));

        vm.prank(owner);
        vm.expectRevert(abi.encodeWithSelector(RebalanceXHook.InvalidHookAddress.selector, address(hook), address(0)));
        hook.setPoolConfig(wrongHookKey);
    }

    function test_setPoolConfig_rejectsSecondDifferentPool() public {
        configurePool();

        PoolKey memory secondKey = key;
        secondKey.tickSpacing = 120;
        bytes32 secondPoolId = PoolId.unwrap(secondKey.toId());

        vm.prank(owner);
        vm.expectRevert(abi.encodeWithSelector(RebalanceXHook.DuplicatePoolConfig.selector, poolId, secondPoolId));
        hook.setPoolConfig(secondKey);
    }
}
