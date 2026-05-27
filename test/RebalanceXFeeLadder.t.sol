// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {RebalanceXTestBase} from "./RebalanceXTestBase.sol";

contract RebalanceXFeeLadderTest is RebalanceXTestBase {
    function setUp() public override {
        super.setUp();
        configurePool();
        initializePool();
    }

    function test_previewFee_returnsNeutralBaseFee() public view {
        (uint24 fee, int8 currentScore, int8 projectedScore) = hook.previewFee(key, true, -1 ether);

        assertEq(fee, 3_000);
        assertEq(currentScore, 0);
        assertEq(projectedScore, 1);
    }

    function test_feeLadder_forPositiveFlow() public {
        assertEq(beforeSwapFee(true), 3_000);
        afterSwap(true);

        (uint24 sameFee1, int8 score1, int8 projected1) = hook.previewFee(key, true, -1 ether);
        (uint24 oppositeFee1,,) = hook.previewFee(key, false, -1 ether);
        assertEq(score1, 1);
        assertEq(projected1, 2);
        assertEq(sameFee1, 5_000);
        assertEq(oppositeFee1, 2_000);
        assertEq(beforeSwapFee(true), 5_000);

        afterSwap(true);
        (uint24 sameFee2, int8 score2,) = hook.previewFee(key, true, -1 ether);
        (uint24 oppositeFee2,,) = hook.previewFee(key, false, -1 ether);
        assertEq(score2, 2);
        assertEq(sameFee2, 8_000);
        assertEq(oppositeFee2, 1_000);

        afterSwap(true);
        (uint24 sameFee3, int8 score3,) = hook.previewFee(key, true, -1 ether);
        (uint24 oppositeFee3,,) = hook.previewFee(key, false, -1 ether);
        assertEq(score3, 3);
        assertEq(sameFee3, 10_000);
        assertEq(oppositeFee3, 500);
    }

    function test_feeLadder_forNegativeFlow() public {
        afterSwap(false);

        (uint24 sameFee1, int8 score1, int8 projected1) = hook.previewFee(key, false, -1 ether);
        (uint24 oppositeFee1,,) = hook.previewFee(key, true, -1 ether);
        assertEq(score1, -1);
        assertEq(projected1, -2);
        assertEq(sameFee1, 5_000);
        assertEq(oppositeFee1, 2_000);
        assertEq(beforeSwapFee(false), 5_000);

        afterSwap(false);
        (uint24 sameFee2, int8 score2,) = hook.previewFee(key, false, -1 ether);
        (uint24 oppositeFee2,,) = hook.previewFee(key, true, -1 ether);
        assertEq(score2, -2);
        assertEq(sameFee2, 8_000);
        assertEq(oppositeFee2, 1_000);

        afterSwap(false);
        (uint24 sameFee3, int8 score3,) = hook.previewFee(key, false, -1 ether);
        (uint24 oppositeFee3,,) = hook.previewFee(key, true, -1 ether);
        assertEq(score3, -3);
        assertEq(sameFee3, 10_000);
        assertEq(oppositeFee3, 500);
    }
}
