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
    uint256 public constant unresolved_1c5ff566 = 3;
    uint256 public constant unresolved_be63f8ad = 100000000000000000000;
    uint256 public constant unresolved_be58dd54 = 5000000000000000000000000000;
    uint256 public constant unresolved_9cbd783b = 5184000;
    uint256 public constant QUORUM_BPS = 500;
    uint256 public constant MAX_MILESTONES = 24;
    uint256 public constant unresolved_e4b8ec82 = 30;
    uint256 public constant unresolved_0eab6770 = 250;
    uint256 public constant VAULT_TOKEN = 84084352361632758490604742879788493692980554440;
    bytes public constant unresolved_919eb254 = 0xBytes([49, 48, 48, 37, 32, 111, 102, 102, 45, 103, 114, 105, 100, 58, 32, 115, 111, 108, 97, 114, 32, 97, 114, 114, 97, 121, 115, 44, 32, 105, 110, 100, 117, 115, 116, 114, 105, 97, 108, 32, 98, 97, 116, 116, 101, 114, 121, 32, 115, 116, 111, 114, 97, 103, 101, 44, 32, 97, 116, 109, 111, 115, 112, 104, 101, 114, 105, 99, 32, 119, 97, 116, 101, 114, 32, 103, 101, 110, 101, 114, 97, 116, 105, 111, 110]);
    uint256 public constant unresolved_c49460c9 = 1001014672556140418273971261330510456146752568206;
    uint256 public constant unresolved_6bc53470 = 112883781583921638661728599526451439637763460242;
    uint256 public constant unresolved_d0b88358 = 1500;
    uint256 public constant PROPOSAL_COST = 50000000000000000000;
    uint256 public constant MONTH = 2592000;
    bytes public constant unresolved_ffeee430 = 0xBytes([84, 117, 99, 115, 111, 110, 44, 32, 65, 114, 105, 122, 111, 110, 97, 32, 45, 32, 108, 97, 114, 103, 101, 115, 116, 32, 99, 111, 114, 97, 108, 32, 102, 97, 99, 105, 108, 105, 116, 121, 32, 111, 110, 32, 101, 97, 114, 116, 104]);
    bytes public constant unresolved_7fa89bc8 = 0xBytes([77, 101, 109, 98, 101, 114, 115, 32, 99, 97, 110, 32, 110, 101, 118, 101, 114, 32, 98, 101, 32, 107, 105, 99, 107, 101, 100, 46, 32, 65, 32, 109, 101, 109, 98, 101, 114, 32, 109, 97, 121, 32, 111, 110, 108, 121, 32, 98, 117, 114, 110, 32, 116, 104, 101, 105, 114, 32, 111, 119, 110, 32, 115, 101, 97, 116, 32, 116, 111, 32, 102, 114, 101, 101, 32, 105, 116, 32, 102, 111, 114, 32, 97, 110, 111, 116, 104, 101, 114, 46]);
    uint256 public constant CURVE = 84084352361632758490604742879788493692980554440;
    uint256 public constant MAX_MEMBERS = 20000;
    bytes public constant unresolved_e550c26d = 0xBytes([65, 73, 32, 43, 32, 113, 117, 97, 110, 116, 117, 109, 45, 115, 105, 109, 32, 101, 99, 111, 45, 102, 114, 105, 101, 110, 100, 108, 121, 32, 117, 110, 100, 101, 114, 119, 97, 116, 101, 114, 32, 103, 108, 117, 101, 44, 32, 99, 111, 114, 97, 108, 32, 73, 86, 70, 32, 108, 97, 114, 118, 97, 108, 32, 115, 101, 101, 100, 105, 110, 103, 44, 32, 111, 102, 102, 45, 103, 114, 105, 100, 32, 114, 101, 103, 105, 111, 110, 97, 108, 32, 110, 111, 100, 101, 115]);
    uint256 public constant OBS_TOKEN = 84084352361632758490604742879788493692980554440;
    uint256 public constant unresolved_ff03eb3b = 1209600;
    bytes public constant unresolved_3d326c33 = 0xBytes([65, 117, 116, 111, 110, 111, 109, 111, 117, 115, 32, 84, 101, 115, 108, 97, 32, 83, 101, 109, 105, 115, 44, 32, 116, 101, 109, 112, 101, 114, 97, 116, 117, 114, 101, 45, 99, 111, 110, 116, 114, 111, 108, 108, 101, 100, 44, 32, 99, 111, 97, 115, 116, 45, 116, 111, 45, 99, 111, 97, 115, 116, 32, 85, 83, 32, 114, 101, 101, 102, 32, 100, 101, 108, 105, 118, 101, 114, 121]);
    uint256 public constant unresolved_3627390e = 100000000000000000000;
    
    uint256 public unresolved_2048ce42;
    mapping(bytes32 => bytes32) storage_map_ah;
    mapping(bytes32 => bytes32) storage_map_w;
    uint256 public quorumRequired;
    uint256 public proposalCount;
    uint256 public windowSpent;
    mapping(bytes32 => bytes32) storage_map_m;
    uint256 public unresolved_8e74e661;
    mapping(bytes32 => bytes32) storage_map_e;
    bool public fundsUnlocked;
    address public unresolved_500d0c35;
    mapping(bytes32 => bytes32) storage_map_y;
    bytes32 store_z;
    mapping(bytes32 => bytes32) storage_map_x;
    uint256 public totalDisbursed;
    mapping(bytes32 => bytes32) storage_map_d;
    uint256 public projectCount;
    mapping(bytes32 => bytes32) storage_map_k;
    mapping(bytes32 => bytes32) storage_map_l;
    mapping(bytes32 => bytes32) storage_map_a;
    uint256 public unresolved_a232b1d6;
    mapping(bytes32 => bytes32) storage_map_i;
    mapping(bytes32 => bytes32) storage_map_r;
    mapping(bytes32 => bytes32) storage_map_ab;
    uint256 public remainingWindowAllowance;
    mapping(bytes32 => bytes32) storage_map_af;
    mapping(bytes32 => bytes32) storage_map_f;
    mapping(bytes32 => bytes32) storage_map_j;
    mapping(bytes32 => bytes32) storage_map_aa;
    mapping(bytes32 => bytes32) storage_map_ag;
    mapping(bytes32 => bytes32) storage_map_n;
    bool public unresolved_b1dcac0a;
    uint256 public memberCount;
    bytes32 store_g;
    mapping(bytes32 => bytes32) storage_map_o;
    bool public unresolved_61bbac4b;
    uint256 public deploymentCount;
    
    event Event_e461d09d();
    event Event_bc945c54();
    event Event_4ab5e312();
    event ProposalFinalized(uint256, bool, uint256, uint256, uint256);
    error VotingOpen();
    event ProposalCreated(uint256, address, uint8, uint256, uint256);
    event Event_be26af8e();
    event Event_c9bf5cb0();
    event Event_24ac68b1();
    event Voted(uint256, address, bool, uint256);
    event VaultDeposit(address, uint256);
    event Event_942f04d6();
    event Event_12284a24();
    event MemberJoined(address);
    
    /// @custom:selector    0xb03f8504
    /// @custom:signature   Unresolved_b03f8504(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_b03f8504(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_019af637());
        require(!arg0, CustomError_019af637());
        uint256 var_a = arg0;
        require(storage_map_a[var_a], CustomError_019af637());
        storage_map_a[var_a] = block.number;
        emit Event_12284a24(arg0, block.number);
    }
    
    /// @custom:selector    0xbc99109c
    /// @custom:signature   Unresolved_bc99109c(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_bc99109c(uint256 arg0) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x20, CustomError_d2c24290());
        address var_a = msg.sender;
        require(!(!bytes1(storage_map_a[var_a])), CustomError_d2c24290());
        require(!(bytes1(storage_map_a[var_a] >> 0x08)), CustomError_d2c24290());
        var_a = arg0;
        require(!(bytes1(storage_map_d[var_a] >> 0xa8)), CustomError_d2c24290());
        require(!(bytes1(storage_map_d[var_a] >> 0xb0)), CustomError_d2c24290());
        var_a = msg.sender;
        require(!(bytes1(storage_map_a[var_a] >> 0x10)), CustomError_d2c24290());
        var_a = msg.sender;
        require(bytes1(storage_map_a[var_a]), CustomError_d2c24290());
        var_a = arg0;
        require(!(uint32(storage_map_e[var_a]) > storage_map_a[var_a]), CustomError_f591ad63());
        var_a = msg.sender;
        storage_map_a[var_a] = 0x01 | (uint248(storage_map_a[var_a]));
        var_a = arg0;
        require(!(storage_map_a[var_a] < 0x010000000000000000), CustomError_f591ad63());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_a[var_a] = storage_map_a[var_a] + 0x01;
        require(!(storage_map_a[var_a] < storage_map_a[var_a]), CustomError_f591ad63());
        var_a = keccak256(var_a);
        storage_map_f[var_a] = (uint96(storage_map_f[var_a])) | (msg.sender << 0);
        var_a = arg0;
        emit Event_bc945c54(arg0, msg.sender, storage_map_a[var_a]);
    }
    
    /// @custom:selector    0xabdf429e
    /// @custom:signature   Unresolved_abdf429e(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_abdf429e(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x80);
        require(arg1 > 0xffffffffffffffff);
        require(arg1 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        require(store_g - 0x01, CustomError_4bd574ec());
        store_g = 0x02;
        require(((var_m + (uint248((((0x1f + (arg1)) + (var_m + 0x0120) + 0x20) - var_m) + 0x1f))) > 0xffffffffffffffff) | ((var_m + (uint248((((0x1f + (arg1)) + (var_m + 0x0120) + 0x20) - var_m) + 0x1f))) < var_m), CustomError_4bd574ec());
        uint256 var_m = var_m + (uint248((((0x1f + (arg1)) + (var_m + 0x0120) + 0x20) - var_m) + 0x1f));
        require(!(bytes1(unresolved_b1dcac0a)), CustomError_4bd574ec());
        require(!(address(unresolved_500d0c35)), CustomError_4bd574ec());
        require(unresolved_a232b1d6 - arg2, CustomError_4bd574ec());
        require(arg3 < 0x45, CustomError_5cd5d233());
        require(((var_m + 0x60) > 0xffffffffffffffff) | ((var_m + 0x60) < var_m), CustomError_5cd5d233());
        require(0x20 > (arg3), CustomError_5cd5d233());
        require(0x40 > (arg3), CustomError_5cd5d233());
        require(!(0x40 < (arg3)), CustomError_5cd5d233());
        require(((arg3 + 0x20) + 0x20) > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_5cd5d233());
        require(!((0x40 + (arg3 + 0x20)) >> 0xf8) == 0x1b);
        require(!((0x40 + (arg3 + 0x20)) >> 0xf8) == 0x1b);
        address var_n = ecrecover(keccak256(var_r), (0x40 + (arg3 + 0x20)) >> 0xf8, (arg3 + 0x20), ((arg3 + 0x20) + 0x20));
        require(!var_w);
        require(!(!address(var_n)), CustomError_5cd5d233());
        require(!(address(var_n) == (address(unresolved_500d0c35))), CustomError_5cd5d233());
        var_n = address(unresolved_500d0c35);
        require(!bytes1(storage_map_i[var_n]));
        require(0x43 > (arg3));
        require(0x43 > (0x43 + (((arg3 + 0x20) + 0x41) >> 0xf0)));
        require((0x43 + (((arg3 + 0x20) + 0x41) >> 0xf0)) > ((((arg3 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require(arg3 < ((((arg3 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require((0x43 + (((arg3 + 0x20) + 0x41) >> 0xf0)) > (arg3));
        require((0x43 + (((arg3 + 0x20) + 0x41) >> 0xf0)) > ((((arg3 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require(((((arg3 + 0x20) + 0x41) >> 0xf0) + 0x45) > (arg3));
        require(((((arg3 + 0x20) + 0x41) >> 0xf0) + 0x45) - (0x43 + (((arg3 + 0x20) + 0x41) >> 0xf0)) < 0x02);
        require(((((arg3 + 0x20) + 0x41) >> 0xf0) + 0x45) > (((((arg3 + 0x20) + 0x41) >> 0xf0) + 0x45) + (uint16((0xffff000000000000000000000000000000000000000000000000000000000000 << ((0x02 - (((((arg3 + 0x20) + 0x41) >> 0xf0) + 0x45) - (0x43 + (((arg3 + 0x20) + 0x41) >> 0xf0)))) << 0x03)) & ((0x43 + (((arg3 + 0x20) + 0x41) >> 0xf0)) + (arg3 + 0x20))) >> 0xf0)));
        var_n = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(address(var_n)), CustomError_5cd5d233());
    }
    
    /// @custom:selector    0x6a62a4c0
    /// @custom:signature   Unresolved_6a62a4c0(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_6a62a4c0(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_1b2d71eb());
        require(bytes1(unresolved_b1dcac0a), CustomError_1b2d71eb());
        unresolved_b1dcac0a = (address(arg0 << 0x10)) | (uint96(unresolved_b1dcac0a));
        emit Event_e461d09d(address(arg0));
    }
    
    /// @custom:selector    0x08ae4b0c
    /// @custom:signature   members(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function members(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return abi.encodePacked(!(!bytes1(storage_map_a[var_a])), !(!bytes1(storage_map_a[var_a] >> 0x08)), !(!bytes1(storage_map_a[var_a] >> 0x10)), uint64(storage_map_a[var_a] >> 0x18));
    }
    
    /// @custom:selector    0xbf70287d
    /// @custom:signature   Unresolved_bf70287d(address arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_bf70287d(address arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(((var_i + 0x0100) > 0xffffffffffffffff) | ((var_i + 0x0100) < var_i), CustomError_4bd574ec());
        uint256 var_i = var_i + 0x0100;
        require(!(bytes1(unresolved_b1dcac0a)), CustomError_4bd574ec());
        require(!(address(unresolved_500d0c35)), CustomError_4bd574ec());
        require(unresolved_a232b1d6 - arg1, CustomError_4bd574ec());
        require(arg2 < 0x45, CustomError_5cd5d233());
        require(((var_i + 0x60) > 0xffffffffffffffff) | ((var_i + 0x60) < var_i), CustomError_5cd5d233());
        require(0x20 > (arg2), CustomError_5cd5d233());
        require(0x40 > (arg2), CustomError_5cd5d233());
        require(!(0x40 < (arg2)), CustomError_5cd5d233());
        require(((arg2 + 0x20) + 0x20) > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_5cd5d233());
        require(!((0x40 + (arg2 + 0x20)) >> 0xf8) == 0x1b);
        require(!((0x40 + (arg2 + 0x20)) >> 0xf8) == 0x1b);
        address var_j = ecrecover(keccak256(var_o), (0x40 + (arg2 + 0x20)) >> 0xf8, (arg2 + 0x20), ((arg2 + 0x20) + 0x20));
        require(!var_t);
        require(!(!address(var_j)), CustomError_5cd5d233());
        require(!(address(var_j) == (address(unresolved_500d0c35))), CustomError_5cd5d233());
        var_j = address(unresolved_500d0c35);
        require(!bytes1(storage_map_j[var_j]));
        require(0x43 > (arg2));
        require(0x43 > (0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)));
        require((0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)) > ((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require(arg2 < ((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require((0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)) > (arg2));
        require((0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)) > ((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require(((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45) > (arg2));
        require(((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45) - (0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)) < 0x02);
        require(((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45) > (((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45) + (uint16((0xffff000000000000000000000000000000000000000000000000000000000000 << ((0x02 - (((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45) - (0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)))) << 0x03)) & ((0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)) + (arg2 + 0x20))) >> 0xf0)));
        var_j = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(address(var_j)), CustomError_5cd5d233());
    }
    
    /// @custom:selector    0x013cf08b
    /// @custom:signature   proposals(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function proposals(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x20);
        uint256 var_a = arg0;
        require(!bytes1(storage_map_k[var_a]));
        require(((storage_map_k[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_k[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(0 == (bytes1(storage_map_k[var_a])));
        require(0x01 == (bytes1(storage_map_k[var_a])));
        var_a = keccak256(var_a) + 0x07;
        require(0 < (storage_map_k[var_a] >> 0x01));
        require(((var_e + (uint248(((0x20 + (var_e + 0)) - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248(((0x20 + (var_e + 0)) - var_e) + 0x1f))) < var_e));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint248 var_e = var_e + (uint248(((0x20 + (var_e + 0)) - var_e) + 0x1f));
        require(!(bytes1(storage_map_d[var_a] >> 0xa0)) < 0x06);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return abi.encodePacked(address(storage_map_a[var_a]), address(storage_map_d[var_a]), bytes1(storage_map_d[var_a] >> 0xa0), !(!bytes1(storage_map_d[var_a] >> 0xa8)), !(!bytes1(storage_map_d[var_a] >> 0xb0)), uint64(storage_map_d[var_a] >> 0xb8), uint32(storage_map_e[var_a]), uint32(storage_map_e[var_a] >> 0x20), bytes1(storage_map_e[var_a] >> 0x40), storage_map_l[var_a], storage_map_m[var_a], storage_map_n[var_a], storage_map_o[var_a], 0x01c0, var_e.length);
        require(((var_e + (uint248((0 - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((0 - var_e) + 0x1f))) < var_e));
        var_a = address(storage_map_a[var_a]);
        require(!(bytes1(storage_map_d[var_a] >> 0xa0)) < 0x06);
    }
    
    /// @custom:selector    0x5652077c
    /// @custom:signature   finalizeProposal(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function finalizeProposal(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_8089789a());
        uint256 var_a = arg0;
        require(!(uint64(storage_map_d[var_a] >> 0xb8)), CustomError_8089789a());
        require(block.timestamp < (uint64(storage_map_d[var_a] >> 0xb8)), CustomError_8089789a());
        require(bytes1(storage_map_d[var_a] >> 0xa8), CustomError_475a2535());
        require(storage_map_n[var_a] > (storage_map_o[var_a]), CustomError_019af637());
        storage_map_d[var_a] = (uint240(storage_map_d[var_a]) | (bytes1((!(storage_map_n[var_a]) < (storage_map_m[var_a])) << 0xb0))) | 0x01000000000000000000000000000000000000000000;
        emit ProposalFinalized(arg0, !(storage_map_n[var_a] < (storage_map_m[var_a])), storage_map_n[var_a], storage_map_o[var_a], storage_map_m[var_a]);
        storage_map_d[var_a] = (uint240(storage_map_d[var_a]) | (bytes1((storage_map_n[var_a] > (storage_map_o[var_a])) << 0xb0))) | 0x01000000000000000000000000000000000000000000;
        emit ProposalFinalized(arg0, !(!(storage_map_n[var_a]) > (storage_map_o[var_a])), storage_map_n[var_a], storage_map_o[var_a], storage_map_m[var_a]);
    }
    
    /// @custom:selector    0x49045e16
    /// @custom:signature   isAuthorizedSigner(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function isAuthorizedSigner(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0xf63d13d7
    /// @custom:signature   joinDAO() public payable
    function joinDAO() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_a = msg.sender;
        require(bytes1(storage_map_a[var_a]), CustomError_810074be());
        require(!(quorumRequired < 0x4e20), CustomError_a290ecfa());
        require(((var_d + 0x80) > 0xffffffffffffffff) | ((var_d + 0x80) < var_d), CustomError_646cf558());
        uint256 var_d = var_d + 0x80;
        var_a = msg.sender;
        storage_map_a[var_a] = (bytes1(var_d.length)) | (uint248(storage_map_a[var_a]));
        storage_map_a[var_a] = (uint176(storage_map_a[var_a]) | (bytes1((var_i) << 0x08)) | (bytes1((var_j) << 0x10))) | (uint64(var_k << 0x18));
        require(!(memberCount < 0x010000000000000000), CustomError_646cf558());
        memberCount = memberCount + 0x01;
        require(!(memberCount < (memberCount + 0x01)), CustomError_646cf558());
        var_a = 0x01;
        storage_map_r[var_a] = (uint96(storage_map_r[var_a])) | msg.sender;
        quorumRequired = quorumRequired + 0x01;
        emit MemberJoined(msg.sender);
        var_a = block.timestamp / 0x278d00;
        require(bytes1(storage_map_a[var_a]), CustomError_646cf558());
        var_a = block.timestamp / 0x278d00;
        storage_map_a[var_a] = (uint248(storage_map_a[var_a])) | 0x01;
        var_a = block.timestamp / 0x278d00;
        storage_map_a[var_a] = 0x056bc75e2d63100000;
        emit Event_4ab5e312(address(msg.sender), block.timestamp / 0x278d00, 0x056bc75e2d63100000);
    }
    
    /// @custom:selector    0x862a4d47
    /// @custom:signature   currentMonth() public view returns (uint256)
    function currentMonth() public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        return block.timestamp / 0x278d00;
    }
    
    /// @custom:selector    0xa3cc2e90
    /// @custom:signature   Unresolved_a3cc2e90() public payable returns (bool)
    function Unresolved_a3cc2e90() public payable returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(bytes1(fundsUnlocked));
        return 0x01;
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).totalRaisedDAI(); // staticcall
        return 0;
        require(0 < 0x1027e72f1f12813088000000);
        fundsUnlocked = 0x01 | (uint248(fundsUnlocked));
        emit Event_be26af8e(0);
        return 0x01;
        return 0;
        require(0x20 > ret0.length);
        require(((var_b + 0x20) > 0xffffffffffffffff) | ((var_b + 0x20) < var_b));
        uint256 var_b = var_b + 0x20;
        require(((var_b + 0x20) - var_b) < 0x20);
        return 0;
        if (var_b.length < 0x1027e72f1f12813088000000) {
            return 0;
            fundsUnlocked = 0x01 | (uint248(fundsUnlocked));
            emit Event_be26af8e(var_b.length);
            return 0x01;
        }
    }
    
    /// @custom:selector    0x45aec48f
    /// @custom:signature   Unresolved_45aec48f(address arg0, uint256 arg1, uint256 arg2) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_45aec48f(address arg0, uint256 arg1, uint256 arg2) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg1 > 0xffffffffffffffff);
        require(arg1 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_1b2d71eb());
        require(bytes1(unresolved_b1dcac0a), CustomError_1b2d71eb());
        require(!(!address(arg0)), CustomError_019af637());
        require(!(!(arg1) == 0x40), CustomError_019af637());
        require(!(arg2), CustomError_019af637());
        require(arg1 > 0xffffffffffffffff, CustomError_019af637());
        require(((var_d + (uint248((0x20 + (0x1f + (arg1))) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((0x20 + (0x1f + (arg1))) + 0x1f))) < var_d), CustomError_019af637());
        var_e = msg.data[36:36];
        require(address(keccak256(var_e)) - (address(arg0)), CustomError_019af637());
        require(address(unresolved_500d0c35), CustomError_019af637());
        address var_b = address(unresolved_500d0c35);
        storage_map_w[var_b] = uint248(storage_map_w[var_b]);
        storage_map_w[var_b] = 0;
        require(!(0 < storage_map_w[var_b]), CustomError_019af637());
        require(!(0 < storage_map_w[var_b]), CustomError_019af637());
        var_b = keccak256(var_b);
        require(bytes1(storage_map_x[0 + keccak256(var_b)] >> 0x40), CustomError_019af637());
        require(!(0 < storage_map_w[var_b]), CustomError_019af637());
    }
    
    /// @custom:selector    0x76a4da90
    /// @custom:signature   Unresolved_76a4da90(uint256 arg0, uint256 arg1, uint32 arg2, uint256 arg3, uint256 arg4) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint32", "bytes4", "int32"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["uint256", "bytes32", "int256"]
    function Unresolved_76a4da90(uint256 arg0, uint256 arg1, uint32 arg2, uint256 arg3, uint256 arg4) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0xa0);
        require(arg2 - (uint32(arg2)));
        require(arg4 > 0xffffffffffffffff);
        require(arg4 > 0xffffffffffffffff);
        require(((var_k + 0x0140) > 0xffffffffffffffff) | ((var_k + 0x0140) < var_k), CustomError_4bd574ec());
        uint256 var_k = var_k + 0x0140;
        require(!(bytes1(unresolved_b1dcac0a)), CustomError_4bd574ec());
        require(!(address(unresolved_500d0c35)), CustomError_4bd574ec());
        require(unresolved_a232b1d6 - arg3, CustomError_4bd574ec());
        require(arg4 < 0x45, CustomError_5cd5d233());
        require(((var_k + 0x60) > 0xffffffffffffffff) | ((var_k + 0x60) < var_k), CustomError_5cd5d233());
        require(0x20 > (arg4), CustomError_5cd5d233());
        require(0x40 > (arg4), CustomError_5cd5d233());
        require(!(0x40 < (arg4)), CustomError_5cd5d233());
        require(((arg4 + 0x20) + 0x20) > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_5cd5d233());
        require(!((0x40 + (arg4 + 0x20)) >> 0xf8) == 0x1b);
        require(!((0x40 + (arg4 + 0x20)) >> 0xf8) == 0x1b);
        address var_l = ecrecover(keccak256(var_q), (0x40 + (arg4 + 0x20)) >> 0xf8, (arg4 + 0x20), ((arg4 + 0x20) + 0x20));
        require(!var_v);
        require(!(!address(var_l)), CustomError_5cd5d233());
        require(!(address(var_l) == (address(unresolved_500d0c35))), CustomError_5cd5d233());
        var_l = address(unresolved_500d0c35);
        require(!bytes1(storage_map_y[var_l]));
        require(0x43 > (arg4));
        require(0x43 > (0x43 + (((arg4 + 0x20) + 0x41) >> 0xf0)));
        require((0x43 + (((arg4 + 0x20) + 0x41) >> 0xf0)) > ((((arg4 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require(arg4 < ((((arg4 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require((0x43 + (((arg4 + 0x20) + 0x41) >> 0xf0)) > (arg4));
        require((0x43 + (((arg4 + 0x20) + 0x41) >> 0xf0)) > ((((arg4 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require(((((arg4 + 0x20) + 0x41) >> 0xf0) + 0x45) > (arg4));
        require(((((arg4 + 0x20) + 0x41) >> 0xf0) + 0x45) - (0x43 + (((arg4 + 0x20) + 0x41) >> 0xf0)) < 0x02);
        require(((((arg4 + 0x20) + 0x41) >> 0xf0) + 0x45) > (((((arg4 + 0x20) + 0x41) >> 0xf0) + 0x45) + (uint16((0xffff000000000000000000000000000000000000000000000000000000000000 << ((0x02 - (((((arg4 + 0x20) + 0x41) >> 0xf0) + 0x45) - (0x43 + (((arg4 + 0x20) + 0x41) >> 0xf0)))) << 0x03)) & ((0x43 + (((arg4 + 0x20) + 0x41) >> 0xf0)) + (arg4 + 0x20))) >> 0xf0)));
        var_l = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(address(var_l)), CustomError_5cd5d233());
    }
    
    /// @custom:selector    0x3bac797a
    /// @custom:signature   Unresolved_3bac797a(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_3bac797a(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x0bf6cc08
    /// @custom:signature   vaultBalance() public payable returns (uint256)
    function vaultBalance() public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_b = address(this);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_70a08231(var_b); // staticcall
        return 0;
        require(0x20 > ret0.length);
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        uint256 var_c = var_c + 0x20;
        require(((var_c + 0x20) - var_c) < 0x20);
        return var_c.length;
    }
    
    /// @custom:selector    0xb307fc6d
    /// @custom:signature   memberList(uint256 arg0) public view returns (address)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function memberList(uint256 arg0) public view returns (address) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(!arg0 < memberCount);
        return address(store_z);
    }
    
    /// @custom:selector    0x4e47fe63
    /// @custom:signature   Unresolved_4e47fe63(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_4e47fe63(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_90b8ec18());
        require(store_g - 0x01, CustomError_90b8ec18());
        store_g = 0x02;
        require(!arg0, CustomError_90b8ec18());
        address var_b = msg.sender;
        var_e = 0x64;
        require(((var_f + 0xa0) > 0xffffffffffffffff) | ((var_f + 0xa0) < var_f), CustomError_90b8ec18());
        uint256 var_f = var_f + 0xa0;
        require(!address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).code.length, CustomError_90b8ec18());
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_23b872dd(var_b); // call
        require(!ret0.length, CustomError_90b8ec18());
        emit VaultDeposit(msg.sender, arg0);
        store_g = 0x01;
        require(var_j);
        require((((0x60 + var_j) + 0x20) - 0x80) < 0x20);
        require(var_e - var_e);
        require(ret0.length > 0xffffffffffffffff, CustomError_90b8ec18());
        require(((var_f + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f))) > 0xffffffffffffffff) | ((var_f + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f))) < var_f), CustomError_90b8ec18());
        var_f = var_f + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f));
        require(var_f.length, CustomError_90b8ec18());
        require(var_f.length, CustomError_90b8ec18());
        emit VaultDeposit(msg.sender, arg0);
        store_g = 0x01;
    }
    
    /// @custom:selector    0xfc18910e
    /// @custom:signature   Unresolved_fc18910e(uint256 arg0, uint256 arg1) public view returns (address)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_fc18910e(uint256 arg0, uint256 arg1) public view returns (address) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        uint256 var_a = arg0;
        require(!arg1 < storage_map_a[var_a]);
        require(!arg1 < storage_map_a[var_a]);
        var_a = keccak256(var_a);
        return address(storage_map_aa[var_a] >> 0);
    }
    
    /// @custom:selector    0xd46a5d7e
    /// @custom:signature   Unresolved_d46a5d7e(uint256 arg0, uint256 arg1, uint256 arg2) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_d46a5d7e(uint256 arg0, uint256 arg1, uint256 arg2) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg1 - arg1);
        address var_a = msg.sender;
        require(!(!bytes1(storage_map_a[var_a])), CustomError_291fc442());
        require(!(bytes1(storage_map_a[var_a])), CustomError_291fc442());
        var_a = arg0;
        require(!(!uint64(storage_map_d[var_a] >> 0xb8)), CustomError_0a247fee());
        require(!(block.timestamp < (uint64(storage_map_d[var_a] >> 0xb8))), CustomError_0a247fee());
        require(!arg2, CustomError_0a247fee());
        var_a = msg.sender;
        require(0 == (bytes1(storage_map_a[var_a])), CustomError_0a247fee());
        var_a = msg.sender;
        require((bytes1(storage_map_a[var_a])) - arg1, CustomError_0a247fee());
        var_a = block.timestamp / 0x278d00;
        require(storage_map_a[var_a] < arg2, CustomError_955a8bf5());
        var_a = block.timestamp / 0x278d00;
        storage_map_a[var_a] = storage_map_a[var_a] - arg2;
        var_a = msg.sender;
        storage_map_a[var_a] = storage_map_a[var_a] + arg2;
        require(0 == arg1, CustomError_019af637());
        require(storage_map_ab[var_a] > (storage_map_ab[var_a] + arg2), CustomError_019af637());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_ab[var_a] = (storage_map_ab[var_a]) + arg2;
        emit Voted(arg0, msg.sender, arg1, arg2);
    }
    
    /// @custom:selector    0x415bf33c
    /// @custom:signature   monthlyClaimed(address arg0, uint256 arg1) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function monthlyClaimed(address arg0, uint256 arg1) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        var_a = arg1;
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0x107046bd
    /// @custom:signature   projects(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function projects(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        require(!(bytes1(storage_map_a[var_a] >> 0xe0)) < 0x06);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return abi.encodePacked(uint64(storage_map_a[var_a]), address(storage_map_a[var_a] >> 0x40), bytes1(storage_map_a[var_a] >> 0xe0), !(!bytes1(storage_map_a[var_a] >> 0xe8)), bytes1(storage_map_a[var_a] >> 0xf0), storage_map_a[var_a] >> 0xf8, uint64(storage_map_d[var_a]), storage_map_e[var_a], storage_map_l[var_a]);
    }
    
    /// @custom:selector    0x74f6c562
    /// @custom:signature   commitBlock(bytes32 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function commitBlock(bytes32 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x9c25e730
    /// @custom:signature   voteDirection(uint256 arg0, address arg1) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    function voteDirection(uint256 arg0, address arg1) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 - (address(arg1)));
        var_a = address(arg1);
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0xa0541970
    /// @custom:signature   rosterOf(uint256 arg0) public view returns (bytes memory)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function rosterOf(uint256 arg0) public view returns (bytes memory) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x20);
        uint256 var_a = arg0;
        var_a = keccak256(var_a);
        require(0 < storage_map_a[var_a]);
        require(((var_d + (uint248(((var_d + 0x20) - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248(((var_d + 0x20) - var_d) + 0x1f))) < var_d));
        uint248 var_d = var_d + (uint248(((var_d + 0x20) - var_d) + 0x1f));
        return abi.encodePacked(0x20, var_d.length);
    }
    
    /// @custom:selector    0x1dec6ac5
    /// @custom:signature   Unresolved_1dec6ac5(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_1dec6ac5(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0xc3af3ffe
    /// @custom:signature   Unresolved_c3af3ffe(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_c3af3ffe(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_1b2d71eb());
        require(bytes1(unresolved_b1dcac0a), CustomError_1b2d71eb());
        address var_b = address(arg0);
        require(!(bytes1(storage_map_w[var_b])), CustomError_291fc442());
        var_b = address(arg0);
        storage_map_w[var_b] = (uint248(storage_map_w[var_b])) | 0x010000;
        emit Event_942f04d6(address(arg0), msg.sender);
    }
    
    /// @custom:selector    0x28551dfb
    /// @custom:signature   commitUsed(bytes32 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function commitUsed(bytes32 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0x6dea85b8
    /// @custom:signature   Unresolved_6dea85b8() public payable
    function Unresolved_6dea85b8() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_1b2d71eb());
        require(bytes1(unresolved_b1dcac0a), CustomError_1b2d71eb());
        require(!(bytes1(unresolved_b1dcac0a >> 0x08)), CustomError_e822b7ac());
        unresolved_b1dcac0a = (uint248(unresolved_b1dcac0a)) | 0x01;
        emit Event_24ac68b1(block.timestamp);
    }
    
    /// @custom:selector    0x909bbee8
    /// @custom:signature   stakedOn(uint256 arg0, address arg1) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    function stakedOn(uint256 arg0, address arg1) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 - (address(arg1)));
        var_a = address(arg1);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x8a8917f1
    /// @custom:signature   Unresolved_8a8917f1(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_8a8917f1(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(!arg0 < 0x06);
        require(!arg0 < 0x06);
        uint256 var_a = arg0;
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x06b73f00
    /// @custom:signature   Unresolved_06b73f00(address arg0, uint256 arg1) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_06b73f00(address arg0, uint256 arg1) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        var_a = arg1;
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x098ec792
    /// @custom:signature   proposalActivated(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function proposalActivated(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0x2f2d6f55
    /// @custom:signature   Unresolved_2f2d6f55(address arg0, uint256 arg1) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_2f2d6f55(address arg0, uint256 arg1) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(!arg1 < storage_map_a[var_a]);
        require(!bytes1(storage_map_af[arg1 * 0x03]));
        require(((storage_map_af[arg1 * 0x03] >> 0x01) < 0x20) == (bytes1(storage_map_af[arg1 * 0x03])));
        require(!bytes1(storage_map_af[arg1 * 0x03]));
        require(0x01 == (bytes1(storage_map_af[arg1 * 0x03])));
        require(0 < (storage_map_af[arg1 * 0x03] >> 0x01));
        require(((var_e + (uint248(((0x20 + (var_e + 0)) - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248(((0x20 + (var_e + 0)) - var_e) + 0x1f))) < var_e));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint248 var_e = var_e + (uint248(((0x20 + (var_e + 0)) - var_e) + 0x1f));
        return abi.encodePacked(0x80, storage_map_ag[(arg1 * 0x03) + keccak256(var_a)], uint64(storage_map_ah[(arg1 * 0x03) + keccak256(var_a)]), !(!bytes1(storage_map_ah[(arg1 * 0x03) + keccak256(var_a)] >> 0x40)), var_e.length);
        require(((var_e + (uint248((0 - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((0 - var_e) + 0x1f))) < var_e));
    }
    
    /// @custom:selector    0x4f144374
    /// @custom:signature   Unresolved_4f144374(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_4f144374(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 > 0xffffffffffffffff);
        require(arg1 > 0xffffffffffffffff);
        require(unresolved_2048ce42 > (unresolved_2048ce42 + 0x4f1a00), CustomError_44dd2e9b());
        require(block.timestamp < (unresolved_2048ce42 + 0x4f1a00), CustomError_44dd2e9b());
        require(((var_j + 0xe0) > 0xffffffffffffffff) | ((var_j + 0xe0) < var_j), CustomError_4bd574ec());
        uint256 var_j = var_j + 0xe0;
        require(!(bytes1(unresolved_b1dcac0a)), CustomError_4bd574ec());
        require(!(address(unresolved_500d0c35)), CustomError_4bd574ec());
        require(unresolved_a232b1d6 - arg0, CustomError_4bd574ec());
        require(arg1 < 0x45, CustomError_5cd5d233());
        require(((var_j + 0x60) > 0xffffffffffffffff) | ((var_j + 0x60) < var_j), CustomError_5cd5d233());
        require(0x20 > (arg1), CustomError_5cd5d233());
        require(0x40 > (arg1), CustomError_5cd5d233());
        require(!(0x40 < (arg1)), CustomError_5cd5d233());
        require(((arg1 + 0x20) + 0x20) > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_5cd5d233());
        require(!((0x40 + (arg1 + 0x20)) >> 0xf8) == 0x1b);
        require(!((0x40 + (arg1 + 0x20)) >> 0xf8) == 0x1b);
        address var_a = ecrecover(keccak256(var_n), (0x40 + (arg1 + 0x20)) >> 0xf8, (arg1 + 0x20), ((arg1 + 0x20) + 0x20));
        require(!var_s);
        require(!(!address(var_a)), CustomError_5cd5d233());
        require(!(address(var_a) == (address(unresolved_500d0c35))), CustomError_5cd5d233());
        var_a = address(unresolved_500d0c35);
        require(!bytes1(storage_map_a[var_a]));
        require(0x43 > (arg1));
        require(0x43 > (0x43 + (((arg1 + 0x20) + 0x41) >> 0xf0)));
        require((0x43 + (((arg1 + 0x20) + 0x41) >> 0xf0)) > ((((arg1 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require(arg1 < ((((arg1 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require((0x43 + (((arg1 + 0x20) + 0x41) >> 0xf0)) > (arg1));
        require((0x43 + (((arg1 + 0x20) + 0x41) >> 0xf0)) > ((((arg1 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require(((((arg1 + 0x20) + 0x41) >> 0xf0) + 0x45) > (arg1));
        require(((((arg1 + 0x20) + 0x41) >> 0xf0) + 0x45) - (0x43 + (((arg1 + 0x20) + 0x41) >> 0xf0)) < 0x02);
        require(((((arg1 + 0x20) + 0x41) >> 0xf0) + 0x45) > (((((arg1 + 0x20) + 0x41) >> 0xf0) + 0x45) + (uint16((0xffff000000000000000000000000000000000000000000000000000000000000 << ((0x02 - (((((arg1 + 0x20) + 0x41) >> 0xf0) + 0x45) - (0x43 + (((arg1 + 0x20) + 0x41) >> 0xf0)))) << 0x03)) & ((0x43 + (((arg1 + 0x20) + 0x41) >> 0xf0)) + (arg1 + 0x20))) >> 0xf0)));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(address(var_a)), CustomError_5cd5d233());
    }
    
    /// @custom:selector    0xcd19ffc4
    /// @custom:signature   Unresolved_cd19ffc4() public payable
    function Unresolved_cd19ffc4() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_a = msg.sender;
        require(!(!bytes1(storage_map_a[var_a])), CustomError_291fc442());
        require(!(bytes1(storage_map_a[var_a])), CustomError_291fc442());
        var_a = block.timestamp / 0x278d00;
        require(bytes1(storage_map_a[var_a]), CustomError_646cf558());
        var_a = block.timestamp / 0x278d00;
        storage_map_a[var_a] = (uint248(storage_map_a[var_a])) | 0x01;
        var_a = block.timestamp / 0x278d00;
        storage_map_a[var_a] = 0x056bc75e2d63100000;
        emit Event_4ab5e312(address(msg.sender), block.timestamp / 0x278d00, 0x056bc75e2d63100000);
    }
    
    /// @custom:selector    0xc07473f6
    /// @custom:signature   votingPower(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function votingPower(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        var_a = block.timestamp / 0x278d00;
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x056842b5
    /// @custom:signature   Unresolved_056842b5() public payable
    function Unresolved_056842b5() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_a = msg.sender;
        require(!(!bytes1(storage_map_a[var_a])), CustomError_291fc442());
        require(!(bytes1(storage_map_a[var_a])), CustomError_291fc442());
        var_a = msg.sender;
        storage_map_a[var_a] = uint248(storage_map_a[var_a]);
        quorumRequired = quorumRequired + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff;
        emit Event_c9bf5cb0(msg.sender);
    }
    
    /// @custom:selector    0xde360715
    /// @custom:signature   hasStaked(uint256 arg0, address arg1) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    function hasStaked(uint256 arg0, address arg1) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 - (address(arg1)));
        var_a = address(arg1);
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0x25bdeb49
    /// @custom:signature   Unresolved_25bdeb49(uint256 arg0, address arg1) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_25bdeb49(uint256 arg0, address arg1) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 - (address(arg1)));
        var_a = address(arg1);
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0x7de7cbc1
    /// @custom:signature   Unresolved_7de7cbc1(uint256 arg0, uint256 arg1, address arg2, uint32 arg3, uint32 arg4, uint256 arg5, bool arg6, uint256 arg7) public payable returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg3 ["uint32", "bytes4", "int32"]
    /// @param              arg4 ["uint32", "bytes4", "int32"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    /// @param              arg6 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg7 ["uint256", "bytes32", "int256"]
    function Unresolved_7de7cbc1(uint256 arg0, uint256 arg1, address arg2, uint32 arg3, uint32 arg4, uint256 arg5, bool arg6, uint256 arg7) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x0100);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(!arg1 < 0x06);
        require(arg2 - (address(arg2)));
        require(arg3 - (uint32(arg3)));
        require(arg4 - (uint32(arg4)));
        require(arg6 - (bytes1(arg6)));
        address var_a = msg.sender;
        require(!(!bytes1(storage_map_a[var_a])), CustomError_291fc442());
        require(!(bytes1(storage_map_a[var_a])), CustomError_291fc442());
        require(uint32(arg4) > 0xfa, CustomError_019af637());
        require(!(arg7 < 0x03), CustomError_019af637());
        require(arg7 > 0x1e, CustomError_019af637());
        require(arg5, CustomError_019af637());
        require(!(address(arg2)), CustomError_019af637());
        require(!(!bytes1(arg6)), CustomError_019af637());
        require(bytes1(arg6) > 0x18, CustomError_019af637());
        require(arg5 < (bytes1(arg6)), CustomError_019af637());
        var_a = block.timestamp / 0x278d00;
        require(storage_map_a[var_a] < 0x02b5e3af16b1880000, CustomError_955a8bf5());
        var_a = block.timestamp / 0x278d00;
        storage_map_a[var_a] = 0xfffffffffffffffffffffffffffffffffffffffffffffffd4a1c50e94e780000 + storage_map_a[var_a];
        if (proposalCount == 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) {
            proposalCount = 0x01 + proposalCount;
            var_a = 0x01 + proposalCount;
            storage_map_a[var_a] = (uint96(storage_map_a[var_a])) | msg.sender;
            storage_map_d[var_a] = (uint88(storage_map_d[var_a]) | (bytes1(arg1 << 0xa0))) | (address(arg2));
            storage_map_l[var_a] = arg5;
            storage_map_e[var_a] = (uint32(arg4) | (uint184(storage_map_e[var_a]) | (uint32(arg3 << 0x20)))) | (bytes1(arg6 << 0x40));
            require(proposalCount == 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_019af637());
            require(!(!quorumRequired | (0x056bc75e2d63100000 == ((quorumRequired * 0x056bc75e2d63100000) / quorumRequired))), CustomError_019af637());
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(!((!quorumRequired * 0x056bc75e2d63100000) | (0x01f4 == ((0x0a968163f0a57b400000 * quorumRequired) / (quorumRequired * 0x056bc75e2d63100000)))), CustomError_019af637());
            storage_map_m[var_a] = (0x0a968163f0a57b400000 * quorumRequired) / 0x2710;
            require(!(((0x0a968163f0a57b400000 * quorumRequired) / 0x2710) < 0x056bc75e2d63100000), CustomError_019af637());
            require(!(!arg7 | (((arg7 * 0x015180) / arg7) == 0x015180)), CustomError_019af637());
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            storage_map_d[var_a] = (address(arg2) | (uint24(storage_map_d[var_a]) | (bytes1(arg1 << 0xa0)))) | (uint64((block.timestamp + (arg7 * 0x015180)) << 0xb8));
            require(block.timestamp > (block.timestamp + (arg7 * 0x015180)), CustomError_019af637());
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(arg0 > 0xffffffffffffffff, CustomError_019af637());
            require(!(bytes1(storage_map_k[var_a])), CustomError_019af637());
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(((storage_map_k[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_k[var_a])), CustomError_019af637());
            var_a = keccak256(var_a) + 0x07;
            require((storage_map_k[var_a] >> 0x01) > 0x1f, CustomError_019af637());
            require(arg0 < 0x20, CustomError_019af637());
            require(keccak256(var_a) + ((arg0 + 0x1f) >> 0x05) < (((0x1f + (storage_map_k[var_a] >> 0x01)) >> 0x05) + keccak256(var_a)), CustomError_019af637());
            var_a = keccak256(var_a) + 0x07;
            require(0x01 == (arg0 > 0x1f), CustomError_019af637());
            require(0 < (uint248(arg0)), CustomError_019af637());
            storage_map_a[var_a] = (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (bytes1(arg0 << 0x03)))) & (0 + (arg0 + 0x20));
            storage_map_k[var_a] = (arg0 << 0x01) + 0x01;
            require(uint248(arg0) < (arg0), CustomError_019af637());
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            emit ProposalCreated(0x01 + proposalCount, msg.sender, arg1, arg5, uint64(storage_map_d[var_a] >> 0xb8));
            return 0x01 + proposalCount;
            require(!(arg1 < 0x06), CustomError_019af637());
        }
        require(!(bytes1(arg6)), CustomError_019af637());
        require(arg7 < 0x03, CustomError_019af637());
    }
    
    /// @custom:selector    0xcd8e11b9
    /// @custom:signature   activeKeyHash(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function activeKeyHash(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0xff5b0d0f
    /// @custom:signature   Unresolved_ff5b0d0f(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_ff5b0d0f(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(((var_i + 0x0100) > 0xffffffffffffffff) | ((var_i + 0x0100) < var_i), CustomError_4bd574ec());
        uint256 var_i = var_i + 0x0100;
        require(!(bytes1(unresolved_b1dcac0a)), CustomError_4bd574ec());
        require(!(address(unresolved_500d0c35)), CustomError_4bd574ec());
        require(unresolved_a232b1d6 - arg1, CustomError_4bd574ec());
        require(arg2 < 0x45, CustomError_5cd5d233());
        require(((var_i + 0x60) > 0xffffffffffffffff) | ((var_i + 0x60) < var_i), CustomError_5cd5d233());
        require(0x20 > (arg2), CustomError_5cd5d233());
        require(0x40 > (arg2), CustomError_5cd5d233());
        require(!(0x40 < (arg2)), CustomError_5cd5d233());
        require(((arg2 + 0x20) + 0x20) > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_5cd5d233());
        require(!((0x40 + (arg2 + 0x20)) >> 0xf8) == 0x1b);
        require(!((0x40 + (arg2 + 0x20)) >> 0xf8) == 0x1b);
        address var_j = ecrecover(keccak256(var_o), (0x40 + (arg2 + 0x20)) >> 0xf8, (arg2 + 0x20), ((arg2 + 0x20) + 0x20));
        require(!var_t);
        require(!(!address(var_j)), CustomError_5cd5d233());
        require(!(address(var_j) == (address(unresolved_500d0c35))), CustomError_5cd5d233());
        var_j = address(unresolved_500d0c35);
        require(!bytes1(storage_map_j[var_j]));
        require(0x43 > (arg2));
        require(0x43 > (0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)));
        require((0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)) > ((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require(arg2 < ((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require((0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)) > (arg2));
        require((0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)) > ((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45));
        require(((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45) > (arg2));
        require(((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45) - (0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)) < 0x02);
        require(((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45) > (((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45) + (uint16((0xffff000000000000000000000000000000000000000000000000000000000000 << ((0x02 - (((((arg2 + 0x20) + 0x41) >> 0xf0) + 0x45) - (0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)))) << 0x03)) & ((0x43 + (((arg2 + 0x20) + 0x41) >> 0xf0)) + (arg2 + 0x20))) >> 0xf0)));
        var_j = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(address(var_j)), CustomError_5cd5d233());
    }
}