// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Script} from "forge-std/Script.sol";
import {console2} from "forge-std/console2.sol";
import {Hooks} from "@uniswap/v4-core/src/libraries/Hooks.sol";

abstract contract XLayerConfig is Script {
    uint256 internal constant XLAYER_TESTNET_CHAIN_ID = 1952;
    address internal constant CREATE2_DEPLOYER = 0x4e59b44847b379578588920cA78FbF26c0B4956C;

    uint160 internal constant REBALANCEX_FLAGS =
        Hooks.AFTER_INITIALIZE_FLAG | Hooks.BEFORE_SWAP_FLAG | Hooks.AFTER_SWAP_FLAG;

    function logXLayerContext() internal view {
        console2.log("chainId", block.chainid);
        console2.log("expected X Layer testnet chainId", XLAYER_TESTNET_CHAIN_ID);
        console2.log("CREATE2 deployer", CREATE2_DEPLOYER);
    }
}
