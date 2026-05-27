// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {RebalanceXTestBase} from "./RebalanceXTestBase.sol";

contract RebalanceXDecayTest is RebalanceXTestBase {
    function setUp() public override {
        super.setUp();
        configurePool();
        initializePool();
    }

    function test_decayMovesPositiveScoreTowardZeroBeforeUpdate() public {
        afterSwap(true);
        afterSwap(true);
        afterSwap(true);
        assertFlowState(3, block.number);

        vm.roll(block.number + 2);

        (uint24 fee, int8 currentScore, int8 projectedScore) = hook.previewFee(key, true, -1 ether);
        assertEq(currentScore, 1);
        assertEq(projectedScore, 2);
        assertEq(fee, 5_000);

        afterSwap(false);
        assertFlowState(0, block.number);
    }

    function test_decayMovesNegativeScoreTowardZeroBeforeUpdate() public {
        afterSwap(false);
        afterSwap(false);
        assertFlowState(-2, block.number);

        vm.roll(block.number + 1);

        (uint24 fee, int8 currentScore, int8 projectedScore) = hook.previewFee(key, false, -1 ether);
        assertEq(currentScore, -1);
        assertEq(projectedScore, -2);
        assertEq(fee, 5_000);

        afterSwap(true);
        assertFlowState(0, block.number);
    }

    function test_decayDoesNotOvershootZero() public {
        afterSwap(true);
        assertFlowState(1, block.number);

        vm.roll(block.number + 10);

        (uint24 fee, int8 currentScore, int8 projectedScore) = hook.previewFee(key, true, -1 ether);
        assertEq(currentScore, 0);
        assertEq(projectedScore, 1);
        assertEq(fee, 3_000);
    }
}
