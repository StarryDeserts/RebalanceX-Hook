// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {console2} from "forge-std/console2.sol";
import {IHooks} from "@uniswap/v4-core/src/interfaces/IHooks.sol";
import {IERC20Minimal} from "@uniswap/v4-core/src/interfaces/external/IERC20Minimal.sol";
import {LPFeeLibrary} from "@uniswap/v4-core/src/libraries/LPFeeLibrary.sol";
import {TickMath} from "@uniswap/v4-core/src/libraries/TickMath.sol";
import {Currency} from "@uniswap/v4-core/src/types/Currency.sol";
import {PoolId, PoolIdLibrary} from "@uniswap/v4-core/src/types/PoolId.sol";
import {PoolKey} from "@uniswap/v4-core/src/types/PoolKey.sol";
import {SwapParams} from "@uniswap/v4-core/src/types/PoolOperation.sol";
import {PoolSwapTest} from "@uniswap/v4-core/src/test/PoolSwapTest.sol";

import {RebalanceXHook} from "../src/RebalanceXHook.sol";
import {XLayerConfig} from "./base/XLayerConfig.sol";

contract DemoSwaps is XLayerConfig {
    using PoolIdLibrary for PoolKey;

    function run() external returns (PoolId poolId) {
        PoolSwapTest swapRouter = PoolSwapTest(vm.envAddress("SWAP_ROUTER"));
        RebalanceXHook hook = RebalanceXHook(vm.envAddress("REBALANCEX_HOOK"));
        (Currency currency0, Currency currency1) = orderedCurrencies(vm.envAddress("TOKEN_A"), vm.envAddress("TOKEN_B"));

        PoolKey memory key = PoolKey({
            currency0: currency0,
            currency1: currency1,
            fee: LPFeeLibrary.DYNAMIC_FEE_FLAG,
            tickSpacing: 60,
            hooks: IHooks(address(hook))
        });
        int256 amountSpecified = vm.envOr("DEMO_SWAP_AMOUNT", int256(-0.0001 ether));
        uint256 fundingAmount = vm.envOr("DEMO_TOKEN_FUNDING", uint256(1 ether));
        address recipient = vm.envOr("DEMO_RECIPIENT", msg.sender);
        require(amountSpecified < 0, "demo requires exactIn");

        logXLayerContext();

        vm.startBroadcast();
        AtomicDemoSwapExecutor executor = new AtomicDemoSwapExecutor();
        require(
            IERC20Minimal(Currency.unwrap(currency0)).transfer(address(executor), fundingAmount),
            "currency0 funding failed"
        );
        require(
            IERC20Minimal(Currency.unwrap(currency1)).transfer(address(executor), fundingAmount),
            "currency1 funding failed"
        );
        executor.run(swapRouter, key, amountSpecified, recipient);
        vm.stopBroadcast();

        poolId = key.toId();
        (int8 score, uint256 lastBlock) = hook.getFlowState(key);
        console2.log("PoolSwapTest", address(swapRouter));
        console2.log("RebalanceXHook", address(hook));
        console2.log("AtomicDemoSwapExecutor", address(executor));
        console2.logBytes32(PoolId.unwrap(poolId));
        console2.logInt(score);
        console2.log("Last block", lastBlock);
    }

    function orderedCurrencies(address tokenA, address tokenB)
        internal
        pure
        returns (Currency currency0, Currency currency1)
    {
        require(tokenA != tokenB, "identical tokens");
        (address ordered0, address ordered1) = uint160(tokenA) < uint160(tokenB) ? (tokenA, tokenB) : (tokenB, tokenA);
        currency0 = Currency.wrap(ordered0);
        currency1 = Currency.wrap(ordered1);
    }
}

contract AtomicDemoSwapExecutor {
    function run(PoolSwapTest swapRouter, PoolKey memory key, int256 amountSpecified, address recipient) external {
        require(
            IERC20Minimal(Currency.unwrap(key.currency0)).approve(address(swapRouter), type(uint256).max),
            "currency0 approval failed"
        );
        require(
            IERC20Minimal(Currency.unwrap(key.currency1)).approve(address(swapRouter), type(uint256).max),
            "currency1 approval failed"
        );

        PoolSwapTest.TestSettings memory settings =
            PoolSwapTest.TestSettings({takeClaims: false, settleUsingBurn: false});
        runSwap(swapRouter, key, settings, true, amountSpecified);
        runSwap(swapRouter, key, settings, true, amountSpecified);
        runSwap(swapRouter, key, settings, true, amountSpecified);
        runSwap(swapRouter, key, settings, false, amountSpecified);

        sweep(key.currency0, recipient);
        sweep(key.currency1, recipient);
    }

    function runSwap(
        PoolSwapTest swapRouter,
        PoolKey memory key,
        PoolSwapTest.TestSettings memory settings,
        bool zeroForOne,
        int256 amountSpecified
    ) internal {
        SwapParams memory params = SwapParams({
            zeroForOne: zeroForOne,
            amountSpecified: amountSpecified,
            sqrtPriceLimitX96: zeroForOne ? TickMath.MIN_SQRT_PRICE + 1 : TickMath.MAX_SQRT_PRICE - 1
        });
        swapRouter.swap(key, params, settings, "");
    }

    function sweep(Currency currency, address recipient) internal {
        IERC20Minimal token = IERC20Minimal(Currency.unwrap(currency));
        uint256 balance = token.balanceOf(address(this));
        if (balance != 0) require(token.transfer(recipient, balance), "sweep failed");
    }
}
