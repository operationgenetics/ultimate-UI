// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0;

/// @title            Decompiled Contract
/// @author           Jonathan Becker <jonathan@jbecker.dev>
/// @custom:version   heimdall-rs v0.9.2
///
/// @notice           This contract was decompiled using the heimdall-rs decompiler.
///                     It was generated directly by tracing the EVM opcodes from this contract.
///                     As a result, it may not compile or even be valid solidity code.
///                     Despite this, it should be obvious what each function does. Overall
///                     logic should have been preserved throughout decompiling.
///
/// @custom:github    You can find the open-source decompiler here:
///                       https://heimdall.rs

contract DecompiledContract {
    uint256 public constant unresolved_ba9276b9 = 1;
    uint256 public constant OK = 0;
    uint256 public constant ERR_MERKLE = 2;
    
    error CustomError_00000000();
    
    /// @custom:selector    0x0bef247f
    /// @custom:signature   Unresolved_0bef247f(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, uint256 arg4, uint256 arg5, uint256 arg6, uint256 arg7) public pure
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["uint256", "bytes32", "int256"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    /// @param              arg6 ["uint256", "bytes32", "int256"]
    /// @param              arg7 ["uint256", "bytes32", "int256"]
    function Unresolved_0bef247f(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, uint256 arg4, uint256 arg5, uint256 arg6, uint256 arg7) public pure {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x0100);
        require(arg1 > 0xffffffffffffffff);
        require(arg1 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        require(arg6 > 0xffffffffffffffff);
        require(arg6 > 0xffffffffffffffff);
        require(((var_a + 0x1020) > 0xffffffffffffffff) | ((var_a + 0x1020) < var_a), CustomError_ff8aef17());
        uint256 var_a = var_a + 0x1020;
        require(0 < 0x80, CustomError_ff8aef17());
        require(arg1 > 0xffffffffffffffff, CustomError_ff8aef17());
        require(((var_a + (uint248(((arg1 << 0x05) + 0x20) + 0x1f))) > 0xffffffffffffffff) | ((var_a + (uint248(((arg1 << 0x05) + 0x20) + 0x1f))) < var_a), CustomError_ff8aef17());
        var_a = var_a + (uint248(((arg1 << 0x05) + 0x20) + 0x1f));
        require(((0x04 + arg1) + 0x20) < (((0x04 + arg1) + 0x20) + (arg1 << 0x05)), CustomError_ff8aef17());
        require(arg2 > 0xffffffffffffffff, CustomError_ff8aef17());
        require(((var_a + (uint248(((arg2 << 0x05) + 0x20) + 0x1f))) > 0xffffffffffffffff) | ((var_a + (uint248(((arg2 << 0x05) + 0x20) + 0x1f))) < var_a), CustomError_ff8aef17());
        var_a = var_a + (uint248(((arg2 << 0x05) + 0x20) + 0x1f));
        require(((0x04 + arg2) + 0x20) < (((0x04 + arg2) + 0x20) + (arg2 << 0x05)), CustomError_ff8aef17());
        require(arg3 > 0xffffffffffffffff, CustomError_ff8aef17());
        require(((var_a + (uint248(((arg3 << 0x05) + 0x20) + 0x1f))) > 0xffffffffffffffff) | ((var_a + (uint248(((arg3 << 0x05) + 0x20) + 0x1f))) < var_a), CustomError_ff8aef17());
        var_a = var_a + (uint248(((arg3 << 0x05) + 0x20) + 0x1f));
        require(((0x04 + arg3) + 0x20) < (((0x04 + arg3) + 0x20) + (arg3 << 0x05)), CustomError_ff8aef17());
        require(var_a.length - 0x80, CustomError_ff8aef17());
        require(var_a.length - 0x85, CustomError_f752725c());
        require(var_a.length - 0x85, CustomError_f752725c());
        require(var_a.length - 0x03, CustomError_f752725c());
        require(0 < 0x80, CustomError_f752725c());
        require(0 < 0x80, CustomError_f752725c());
        require((0x03 - (var_i)) > 0x03, CustomError_f752725c());
        require(0 > (0 + (0x03 - (var_i))), CustomError_f752725c());
        require(!(var_i < 0x04), CustomError_f752725c());
    }
    
    /// @custom:selector    0x524575e3
    /// @custom:signature   Unresolved_524575e3(uint256 arg0, uint256 arg1) public pure
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_524575e3(uint256 arg0, uint256 arg1) public pure {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        if (arg0 > 0xffffffffffffffff) {
            require(arg0 > 0xffffffffffffffff);
            uint256 var_c = var_c + (uint248(((arg0 << 0x05) + 0x20) + 0x1f));
            require(((var_c + (uint248(((arg0 << 0x05) + 0x20) + 0x1f))) > 0xffffffffffffffff) | ((var_c + (uint248(((arg0 << 0x05) + 0x20) + 0x1f))) < var_c));
        }
    }
    
    /// @custom:selector    0xc3ed4ce1
    /// @custom:signature   Unresolved_c3ed4ce1(uint0 arg0) public pure returns (bytes memory)
    /// @param              arg0 ["uint0", "bytes0", "int0"]
    function Unresolved_c3ed4ce1(uint0 arg0) public pure returns (bytes memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(((var_a + 0x1020) > 0xffffffffffffffff) | ((var_a + 0x1020) < var_a));
        uint256 var_a = var_a + 0x1020;
        require(0 < 0x80);
        return ;
    }
}