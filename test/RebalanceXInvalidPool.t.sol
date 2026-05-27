// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {BalanceDeltaLibrary} from "@uniswap/v4-core/src/types/BalanceDelta.sol";

import {RebalanceXHook} from "../src/RebalanceXHook.sol";
import {RebalanceXTestBase} from "./RebalanceXTestBase.sol";

contract RebalanceXInvalidPoolTest is RebalanceXTestBase {
    function test_previewFee_revertsForUnconfiguredPool() public {
        vm.expectRevert(abi.encodeWithSelector(RebalanceXHook.UnconfiguredPool.selector, poolId));
        hook.previewFee(key, true, -1 ether);
    }

    function test_beforeSwap_revertsForUnconfiguredPool() public {
        vm.prank(poolManager);
        vm.expectRevert(abi.encodeWithSelector(RebalanceXHook.UnconfiguredPool.selector, poolId));
        hook.beforeSwap(swapper, key, exactInParams(true), "");
    }

    function test_afterSwap_revertsForUnconfiguredPool() public {
        vm.prank(poolManager);
        vm.expectRevert(abi.encodeWithSelector(RebalanceXHook.UnconfiguredPool.selector, poolId));
        hook.afterSwap(swapper, key, exactInParams(true), BalanceDeltaLibrary.ZERO_DELTA, "");
    }

    function test_previewFee_rejectsExactOut() public {
        configurePool();

        vm.expectRevert(RebalanceXHook.ExactOutNotSupported.selector);
        hook.previewFee(key, true, 1 ether);
    }

    function test_beforeSwap_rejectsExactOut() public {
        configurePool();

        vm.prank(poolManager);
        vm.expectRevert(RebalanceXHook.ExactOutNotSupported.selector);
        hook.beforeSwap(swapper, key, exactOutParams(true), "");
    }
}
