// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Deploys multiple contracts in a single transaction (one MetaMask signature per batch).
/// @dev No owner, no upgrade, no stored bytecode: init codes are passed as calldata.
contract BatchDeployer {
    event BatchDeployed(address indexed contractAddress, bytes32 indexed initCodeHash, uint256 indexed index);

    function deployBatch(bytes[] calldata initCodes) external returns (address[] memory deployed) {
        uint256 n = initCodes.length;
        require(n > 0 && n <= 16, "Batch size 1..16");
        deployed = new address[](n);
        for (uint256 i = 0; i < n; ) {
            bytes calldata code = initCodes[i];
            require(code.length > 0, "Empty init code");
            address addr;
            bytes memory m = code; // copy calldata to memory
            assembly {
                addr := create(0, add(m, 0x20), mload(m))
            }
            require(addr != address(0), "CREATE failed");
            deployed[i] = addr;
            emit BatchDeployed(addr, keccak256(code), i);
            unchecked { ++i; }
        }
    }
}
