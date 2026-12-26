// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Minimal SSTORE2-style bytecode data storage.
/// @dev Stores `data` as the runtime code of a new contract. A STOP (0x00) byte is prefixed
///      so the stored data is never executed as code. Reading uses `extcodecopy`.
///      Pattern is well-known (Solady/SSTORE2); this is a small local implementation for
///      transparency (NOT an audited dependency). Verify before production use.
library SSTORE2 {
    error WriteError();
    error EmptyData();
    error InvalidPointer();
    error ReadOutOfBounds();

    /// @notice Writes data and returns the pointer contract address.
    function write(bytes memory data) internal returns (address pointer) {
        if (data.length == 0) revert EmptyData();
        // Runtime code = 0x00 (STOP) + data. Creation code copies runtime code to memory and returns it.
        // creation: 61<runtimeLen>80_600A3D393DF3  (11 bytes) then runtime: 00 + data
        bytes memory runtime = bytes.concat(hex"00", data);
        bytes memory creation = bytes.concat(
            bytes1(0x61),
            bytes2(uint16(runtime.length)),
            hex"80600a3d393df3",
            runtime
        );
        assembly {
            pointer := create(0, add(creation, 0x20), mload(creation))
        }
        if (pointer == address(0)) revert WriteError();
    }

    /// @notice Reads the full stored data from a pointer.
    function read(address pointer) internal view returns (bytes memory data) {
        if (pointer.code.length < 2) revert InvalidPointer(); // STOP + at least 1 byte
        uint256 size = pointer.code.length - 1;
        data = new bytes(size);
        assembly {
            extcodecopy(pointer, add(data, 0x20), 1, size)
        }
    }

    /// @notice Returns stored data length (excluding STOP prefix).
    function readBytecodeLength(address pointer) internal view returns (uint256) {
        uint256 codeSize = pointer.code.length;
        if (codeSize < 2) revert InvalidPointer();
        return codeSize - 1;
    }
}
