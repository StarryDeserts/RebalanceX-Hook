// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {console2} from "forge-std/console2.sol";
import {IHooks} from "@uniswap/v4-core/src/interfaces/IHooks.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";
import {IERC20Minimal} from "@uniswap/v4-core/src/interfaces/external/IERC20Minimal.sol";
import {LPFeeLibrary} from "@uniswap/v4-core/src/libraries/LPFeeLibrary.sol";
import {Currency} from "@uniswap/v4-core/src/types/Currency.sol";
import {PoolId, PoolIdLibrary} from "@uniswap/v4-core/src/types/PoolId.sol";
import {PoolKey} from "@uniswap/v4-core/src/types/PoolKey.sol";
import {ModifyLiquidityParams} from "@uniswap/v4-core/src/types/PoolOperation.sol";
import {PoolModifyLiquidityTest} from "@uniswap/v4-core/src/test/PoolModifyLiquidityTest.sol";

import {RebalanceXHook} from "../src/RebalanceXHook.sol";
import {XLayerConfig} from "./base/XLayerConfig.sol";

contract CreatePoolAndSeedLiquidity is XLayerConfig {
    using PoolIdLibrary for PoolKey;

    uint160 internal constant SQRT_PRICE_1_1 = 79228162514264337593543950336;

    function run() external returns (PoolId poolId) {
        IPoolManager poolManager = IPoolManager(vm.envAddress("POOL_MANAGER"));
        PoolModifyLiquidityTest modifyLiquidityRouter =
            PoolModifyLiquidityTest(vm.envAddress("MODIFY_LIQUIDITY_ROUTER"));
        RebalanceXHook hook = RebalanceXHook(vm.envAddress("REBALANCEX_HOOK"));
        (Currency currency0, Currency currency1) = orderedCurrencies(vm.envAddress("TOKEN_A"), vm.envAddress("TOKEN_B"));

        PoolKey memory key = PoolKey({
            currency0: currency0,
            currency1: currency1,
            fee: LPFeeLibrary.DYNAMIC_FEE_FLAG,
            tickSpacing: 60,
            hooks: IHooks(address(hook))
        });
        ModifyLiquidityParams memory params =
            ModifyLiquidityParams({tickLower: -60, tickUpper: 60, liquidityDelta: int256(1 ether), salt: bytes32(0)});

        logXLayerContext();

        vm.startBroadcast();
        IERC20Minimal(Currency.unwrap(currency0)).approve(address(modifyLiquidityRouter), type(uint256).max);
        IERC20Minimal(Currency.unwrap(currency1)).approve(address(modifyLiquidityRouter), type(uint256).max);
        hook.setPoolConfig(key);
        poolManager.initialize(key, SQRT_PRICE_1_1);
        modifyLiquidityRouter.modifyLiquidity(key, params, "");
        vm.stopBroadcast();

        poolId = key.toId();
        console2.log("PoolManager", address(poolManager));
        console2.log("RebalanceXHook", address(hook));
        console2.log("Token0", Currency.unwrap(currency0));
        console2.log("Token1", Currency.unwrap(currency1));
        console2.logBytes32(PoolId.unwrap(poolId));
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
