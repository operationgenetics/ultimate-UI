// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {OnchainAssetRegistry} from "../src/OnchainAssetRegistry.sol";
import {SSTORE2Writer} from "../src/SSTORE2Writer.sol";

interface Vm {
    function envAddress(string calldata) external returns (address);
    function startBroadcast() external;
    function stopBroadcast() external;
}

/// @notice Deploys OnchainAssetRegistry + SSTORE2Writer.
/// @dev REQUIRES explicit user-supplied env and a manual broadcast flag.
///      Example (LOCAL ANVIL ONLY):
///        forge script script/DeployOnchainUI.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
///      Do NOT use against Arbitrum One without explicit user confirmation and cost review.
contract DeployOnchainUI {
    Vm constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    function run() external returns (OnchainAssetRegistry registry, SSTORE2Writer writer) {
        address owner = vm.envAddress("OWNER");
        vm.startBroadcast();
        registry = new OnchainAssetRegistry(owner);
        writer = new SSTORE2Writer();
        vm.stopBroadcast();
    }
}
