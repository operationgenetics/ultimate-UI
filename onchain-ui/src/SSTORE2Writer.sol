// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {SSTORE2} from "./SSTORE2.sol";

/// @notice Helper that writes data chunks as SSTORE2 pointer contracts and emits addresses.
/// @dev Useful for deployment scripts. Anyone can write chunks; the registry records which pointers are canonical.
contract SSTORE2Writer {
    event ChunkWritten(address indexed pointer, uint256 size, bytes32 dataHash);

    function write(bytes calldata data) external returns (address pointer) {
        pointer = SSTORE2.write(bytes(data));
        emit ChunkWritten(pointer, data.length, keccak256(data));
    }

    /// @notice Writes multiple chunks in one transaction (lower gas/tx overhead than separate txs).
    function writeBatch(bytes[] calldata data) external returns (address[] memory pointers) {
        uint256 n = data.length;
        pointers = new address[](n);
        for (uint256 i = 0; i < n; i++) {
            bytes calldata d = data[i];
            address pointer = SSTORE2.write(bytes(d));
            pointers[i] = pointer;
            emit ChunkWritten(pointer, d.length, keccak256(d));
        }
    }
}
