// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {BalanceDeltaLibrary} from "@uniswap/v4-core/src/types/BalanceDelta.sol";

import {RebalanceXHook} from "../src/RebalanceXHook.sol";
import {RebalanceXTestBase} from "./RebalanceXTestBase.sol";

contract RebalanceXAfterSwapTest is RebalanceXTestBase {
    event FlowStateUpdated(
        bytes32 indexed poolId,
        int8 oldScore,
        int8 decayedScore,
        int8 newScore,
        bool zeroForOne,
        uint256 amountAbs,
        uint24 appliedFee
    );

    function setUp() public override {
        super.setUp();
        configurePool();
        initializePool();
    }

    function test_afterSwap_updatesAndClampsPositiveFlowScore() public {
        afterSwap(true);
        assertFlowState(1, block.number);

        afterSwap(true);
        assertFlowState(2, block.number);

        afterSwap(true);
        assertFlowState(3, block.number);

        afterSwap(true);
        assertFlowState(3, block.number);
    }

    function test_afterSwap_updatesAndClampsNegativeFlowScore() public {
        afterSwap(false);
        assertFlowState(-1, block.number);

        afterSwap(false);
        assertFlowState(-2, block.number);

        afterSwap(false);
        assertFlowState(-3, block.number);

        afterSwap(false);
        assertFlowState(-3, block.number);
    }

    function test_afterSwap_oppositeDirectionMovesScoreTowardNeutral() public {
        afterSwap(true);
        afterSwap(true);
        assertFlowState(2, block.number);

        afterSwap(false);
        assertFlowState(1, block.number);
    }

    function test_afterSwap_emitsFlowStateUpdated() public {
        afterSwap(true);

        vm.expectEmit(true, true, true, true, address(hook));
        emit FlowStateUpdated(poolId, 1, 1, 2, true, 1 ether, 5_000);

        afterSwap(true);
    }

    function test_afterSwap_rejectsExactOut() public {
        vm.prank(poolManager);
        vm.expectRevert(RebalanceXHook.ExactOutNotSupported.selector);
        hook.afterSwap(swapper, key, exactOutParams(true), BalanceDeltaLibrary.ZERO_DELTA, "");
    }
}
