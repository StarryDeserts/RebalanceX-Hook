// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {console2} from "forge-std/console2.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";
import {PoolManager} from "@uniswap/v4-core/src/PoolManager.sol";
import {PoolModifyLiquidityTest} from "@uniswap/v4-core/src/test/PoolModifyLiquidityTest.sol";
import {PoolSwapTest} from "@uniswap/v4-core/src/test/PoolSwapTest.sol";

import {XLayerConfig} from "./base/XLayerConfig.sol";

contract DeployMiniV4 is XLayerConfig {
    function run()
        external
        returns (PoolManager manager, PoolModifyLiquidityTest modifyLiquidityRouter, PoolSwapTest swapRouter)
    {
        address initialOwner = vm.envOr("MINI_V4_OWNER", msg.sender);

        logXLayerContext();

        vm.startBroadcast();
        manager = new PoolManager(initialOwner);
        modifyLiquidityRouter = new PoolModifyLiquidityTest(IPoolManager(address(manager)));
        swapRouter = new PoolSwapTest(IPoolManager(address(manager)));
        vm.stopBroadcast();

        console2.log("PoolManager", address(manager));
        console2.log("PoolModifyLiquidityTest", address(modifyLiquidityRouter));
        console2.log("PoolSwapTest", address(swapRouter));
    }
}
