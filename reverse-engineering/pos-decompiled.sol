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
    uint256 public constant obsToken = 84084352361632758490604742879788493692980554440;
    uint256 public constant CONSENT_TYPEHASH = 52192175049867608339078964055969459770937040734649023294028259216469344282853;
    uint256 public constant pqcVerifier = 112883781583921638661728599526451439637763460242;
    uint256 public constant MAX_CONSENT_WINDOW = 2592000;
    
    mapping(bytes32 => bytes32) storage_map_h;
    mapping(bytes32 => bytes32) storage_map_e;
    address public owner;
    mapping(bytes32 => bytes32) storage_map_g;
    mapping(bytes32 => bytes32) storage_map_b;
    mapping(bytes32 => bytes32) storage_map_c;
    mapping(bytes32 => bytes32) storage_map_d;
    mapping(bytes32 => bytes32) storage_map_f;
    
    event Event_a320d9ac();
    event Event_563eeb51();
    event Paused(address);
    event Unpaused(address);
    
    /// @custom:selector    0x8456cb59
    /// @custom:signature   pause() public payable
    function pause() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(!(address(owner) == msg.sender), "Not owner");
        owner = 0x010000000000000000000000000000000000000000 | (uint248(owner));
        emit Paused(msg.sender);
    }
    
    /// @custom:selector    0xb435dee1
    /// @custom:signature   getMerchantStats(address arg0) public view returns (bytes memory)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function getMerchantStats(address arg0) public view returns (bytes memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return abi.encodePacked(storage_map_b[var_a], storage_map_c[var_a]);
    }
    
    /// @custom:selector    0xee14e939
    /// @custom:signature   merchants(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function merchants(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return abi.encodePacked(!(!bytes1(storage_map_d[var_a])), storage_map_e[var_a], storage_map_b[var_a], storage_map_c[var_a], !(!bytes1(storage_map_f[var_a])), (bytes1(storage_map_f[var_a] >> 0x08)));
    }
    
    /// @custom:selector    0x6a8a6894
    /// @custom:signature   usedNonces(address arg0, uint256 arg1) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function usedNonces(address arg0, uint256 arg1) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        var_a = arg1;
        return !(!bytes1(storage_map_d[var_a]));
    }
    
    /// @custom:selector    0x22c796a5
    /// @custom:signature   Unresolved_22c796a5(address arg0, uint256 arg1) public pure
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg6 ["uint256", "bytes32", "int256"]
    function Unresolved_22c796a5(address arg0, uint256 arg1) public pure {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x32e0);
        require(arg0 - (address(arg0)));
        require(arg6 > 0xffffffffffffffff);
        require(!(arg6 + 0x23) < msg.data.length);
        require(arg6 > 0xffffffffffffffff);
        require(((arg6 + (arg6)) + 0x24) > msg.data.length);
        require(!0x0103 < msg.data.length);
        require(((var_a + 0x10a0) > 0xffffffffffffffff) | ((var_a + 0x10a0) < var_a));
        uint256 var_a = var_a + 0x10a0;
        require(0x1184 > msg.data.length);
        require(0xe4 < 0x1184);
        require(!0x11a3 < msg.data.length);
        require(((var_a + 0x10a0) > 0xffffffffffffffff) | ((var_a + 0x10a0) < var_a));
        require(0x2224 > msg.data.length);
        require(0x1184 < 0x2224);
        require(!0x2243 < msg.data.length);
    }
    
    /// @custom:selector    0x380673c8
    /// @custom:signature   registerMerchant(bytes32 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function registerMerchant(bytes32 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, "PQC root required");
        require(!arg0, "PQC root required");
        address var_a = msg.sender;
        storage_map_d[var_a] = (uint248(storage_map_d[var_a])) | 0x01;
        storage_map_e[var_a] = arg0;
        storage_map_f[var_a] = (uint248(storage_map_f[var_a])) | 0x01;
        emit Event_a320d9ac(msg.sender, arg0);
    }
    
    /// @custom:selector    0x47066932
    /// @custom:signature   Unresolved_47066932(address arg0, uint256 arg1) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_47066932(address arg0, uint256 arg1) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(arg1 - arg1);
        require(!(msg.sender == (address(owner))), "Not owner");
        address var_e = address(arg0);
        require(!(bytes1(storage_map_g[var_e])), "Merchant not registered");
        storage_map_h[var_e] = (bytes1(!arg1 << 0x08) | (uint240(storage_map_h[var_e]))) | (bytes1(arg1));
        emit Event_563eeb51(address(arg0), arg1, 0x01);
    }
    
    /// @custom:selector    0x0d824352
    /// @custom:signature   isMerchantRegistered(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function isMerchantRegistered(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return abi.encodePacked(!(!bytes1(storage_map_d[var_a])), storage_map_e[var_a], (bytes1(storage_map_f[var_a])));
    }
    
    /// @custom:selector    0xc30a0f25
    /// @custom:signature   usedProofs(bytes32 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function usedProofs(bytes32 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_d[var_a]));
    }
    
    /// @custom:selector    0x3f4ba83a
    /// @custom:signature   unpause() public payable
    function unpause() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(!(address(owner) == msg.sender), "Not owner");
        owner = uint248(owner);
        emit Unpaused(msg.sender);
    }
    
    /// @custom:selector    0xb4399f54
    /// @custom:signature   Unresolved_b4399f54(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_b4399f54(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - arg0);
        address var_a = msg.sender;
        require(!(bytes1(storage_map_d[var_a])), "Merchant frozen by admin");
        require(!(!bytes1(storage_map_f[var_a] >> 0x08)), "Merchant frozen by admin");
        require(arg0, "Merchant frozen by admin");
        storage_map_f[var_a] = (bytes1(arg0)) | (uint248(storage_map_f[var_a]));
        emit Event_563eeb51(msg.sender, arg0, 0);
    }
    
    /// @custom:selector    0x3b5e60c2
    /// @custom:signature   usedLeaves(bytes32 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function usedLeaves(bytes32 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_d[var_a]));
    }
}