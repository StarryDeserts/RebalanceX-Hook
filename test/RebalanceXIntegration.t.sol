// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Deployers} from "@uniswap/v4-core/test/utils/Deployers.sol";
import {Hooks} from "@uniswap/v4-core/src/libraries/Hooks.sol";
import {IHooks} from "@uniswap/v4-core/src/interfaces/IHooks.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";
import {LPFeeLibrary} from "@uniswap/v4-core/src/libraries/LPFeeLibrary.sol";
import {PoolId, PoolIdLibrary} from "@uniswap/v4-core/src/types/PoolId.sol";
import {PoolKey} from "@uniswap/v4-core/src/types/PoolKey.sol";

import {RebalanceXHook} from "../src/RebalanceXHook.sol";

contract RebalanceXIntegrationTest is Deployers {
    using PoolIdLibrary for PoolKey;

    uint160 internal constant REBALANCEX_FLAGS =
        Hooks.AFTER_INITIALIZE_FLAG | Hooks.BEFORE_SWAP_FLAG | Hooks.AFTER_SWAP_FLAG;

    address internal owner = makeAddr("owner");
    RebalanceXHook internal hook;
    PoolKey internal rebalanceXKey;

    function setUp() public {
        deployFreshManagerAndRouters();
        deployMintAndApprove2Currencies();

        address hookAddress = address(uint160(REBALANCEX_FLAGS) | (uint160(0x4444) << 144));
        deployCodeTo("RebalanceXHook.sol:RebalanceXHook", abi.encode(IPoolManager(manager), owner), hookAddress);
        hook = RebalanceXHook(hookAddress);

        rebalanceXKey = PoolKey({
            currency0: currency0,
            currency1: currency1,
            fee: LPFeeLibrary.DYNAMIC_FEE_FLAG,
            tickSpacing: 60,
            hooks: IHooks(address(hook))
        });

        vm.prank(owner);
        hook.setPoolConfig(rebalanceXKey);

        manager.initialize(rebalanceXKey, SQRT_PRICE_1_1);
        modifyLiquidityRouter.modifyLiquidity(rebalanceXKey, LIQUIDITY_PARAMS, ZERO_BYTES);
    }

    function test_demoFlow_createPoolAddLiquidityAndSwapThroughPoolManager() public {
        assertPreview(true, 3_000, 0, 1);

        swap(rebalanceXKey, true, -100, ZERO_BYTES);
        assertFlowState(1);
        assertPreview(true, 5_000, 1, 2);

        swap(rebalanceXKey, true, -100, ZERO_BYTES);
        assertFlowState(2);
        assertPreview(true, 8_000, 2, 3);

        swap(rebalanceXKey, true, -100, ZERO_BYTES);
        assertFlowState(3);
        assertPreview(false, 500, 3, 2);

        swap(rebalanceXKey, false, -100, ZERO_BYTES);
        assertFlowState(2);
        assertPreview(false, 1_000, 2, 1);
    }

    function assertFlowState(int8 expectedScore) internal view {
        (int8 score, uint256 lastBlock) = hook.getFlowState(rebalanceXKey);
        assertEq(score, expectedScore);
        assertEq(lastBlock, block.number);
    }

    function assertPreview(bool zeroForOne, uint24 expectedFee, int8 expectedCurrentScore, int8 expectedProjectedScore)
        internal
        view
    {
        (uint24 fee, int8 currentScore, int8 projectedScore) = hook.previewFee(rebalanceXKey, zeroForOne, -100);
        assertEq(fee, expectedFee);
        assertEq(currentScore, expectedCurrentScore);
        assertEq(projectedScore, expectedProjectedScore);
    }
}
