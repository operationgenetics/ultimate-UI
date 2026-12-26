// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {SSTORE2} from "./SSTORE2.sol";

/// @notice Helper that writes a data chunk as an SSTORE2 pointer contract and emits the address.
/// @dev Useful for deployment scripts. Anyone can write chunks; the registry records which pointers are canonical.
contract SSTORE2Writer {
    event ChunkWritten(address indexed pointer, uint256 size, bytes32 dataHash);

    function write(bytes calldata data) external returns (address pointer) {
        pointer = SSTORE2.write(bytes(data));
        emit ChunkWritten(pointer, data.length, keccak256(data));
    }
}
