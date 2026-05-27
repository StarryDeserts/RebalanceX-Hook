// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {console2} from "forge-std/console2.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";
import {HookMiner} from "@uniswap/v4-periphery/src/utils/HookMiner.sol";

import {RebalanceXHook} from "../src/RebalanceXHook.sol";
import {XLayerConfig} from "./base/XLayerConfig.sol";

contract DeployRebalanceXHook is XLayerConfig {
    function run() external returns (RebalanceXHook hook) {
        IPoolManager poolManager = IPoolManager(vm.envAddress("POOL_MANAGER"));
        address owner = vm.envOr("REBALANCEX_OWNER", msg.sender);
        bytes memory constructorArgs = abi.encode(poolManager, owner);

        (address expectedHookAddress, bytes32 salt) =
            HookMiner.find(CREATE2_DEPLOYER, REBALANCEX_FLAGS, type(RebalanceXHook).creationCode, constructorArgs);
        bytes memory initCode = abi.encodePacked(type(RebalanceXHook).creationCode, constructorArgs);

        logXLayerContext();
        console2.log("PoolManager", address(poolManager));
        console2.log("Owner", owner);
        console2.log("Expected hook", expectedHookAddress);
        console2.logBytes32(salt);

        vm.startBroadcast();
        (bool success,) = CREATE2_DEPLOYER.call(abi.encodePacked(salt, initCode));
        vm.stopBroadcast();

        require(success, "CREATE2 hook deployment failed");
        require(expectedHookAddress.code.length > 0, "hook code missing");

        hook = RebalanceXHook(expectedHookAddress);
        require(address(hook) == expectedHookAddress, "hook address mismatch");
        require((uint160(address(hook)) & REBALANCEX_FLAGS) == REBALANCEX_FLAGS, "hook flags missing");

        console2.log("RebalanceXHook", address(hook));
    }
}
