// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {console2} from "forge-std/console2.sol";

import {MockERC20} from "../src/mocks/MockERC20.sol";
import {XLayerConfig} from "./base/XLayerConfig.sol";

contract DeployMocks is XLayerConfig {
    function run() external returns (MockERC20 tokenA, MockERC20 tokenB) {
        address recipient = vm.envOr("MOCK_TOKEN_RECIPIENT", msg.sender);
        uint256 mintAmount = vm.envOr("MOCK_TOKEN_MINT", uint256(1_000_000 ether));

        logXLayerContext();

        vm.startBroadcast();
        tokenA = new MockERC20("RebalanceX Mock A", "rX-A");
        tokenB = new MockERC20("RebalanceX Mock B", "rX-B");
        tokenA.mint(recipient, mintAmount);
        tokenB.mint(recipient, mintAmount);
        vm.stopBroadcast();

        console2.log("Mock token A", address(tokenA));
        console2.log("Mock token B", address(tokenB));
        console2.log("Initial recipient", recipient);
        console2.log("Mint amount", mintAmount);
    }
}
