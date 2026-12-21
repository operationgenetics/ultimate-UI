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
    uint256 public constant unresolved_c228325f = 100000000000000000000;
    uint256 public constant unresolved_37919232 = 250;
    uint256 public constant unresolved_e587c257 = 7776000;
    uint256 public constant unresolved_662b41d2 = 5000000000000000000000000000;
    uint256 public constant PROPOSAL_THRESHOLD = 50000000000000000000;
    uint256 public constant unresolved_cf9f3663 = 20;
    uint256 public constant MILESTONE_TYPEHASH = 89591065626435841900316707592698961730707986285413970940572666636153714148966;
    bytes public constant unresolved_a7552788 = 0xBytes([78, 97, 116, 105, 111, 110, 119, 105, 100, 101, 32, 85, 110, 105, 116, 101, 100, 32, 83, 116, 97, 116, 101, 115, 32, 79, 102, 102, 45, 71, 114, 105, 100, 32, 73, 110, 100, 111, 111, 114, 32, 38, 32, 82, 101, 103, 105, 111, 110, 97, 108, 32, 80, 111, 108, 108, 105, 110, 97, 116, 111, 114, 32, 67, 111, 114, 114, 105, 100, 111, 114, 115]);
    uint256 public constant unresolved_1bbe682c = 2000;
    uint256 public constant unresolved_74a2908f = 120;
    uint256 public constant unresolved_79299bc1 = 500000;
    uint256 public constant unresolved_2cce6f14 = 6;
    uint256 public constant obsToken = 84084352361632758490604742879788493692980554440;
    uint256 public constant unresolved_d7c551a0 = 32;
    uint256 public constant QUORUM_PERCENTAGE = 10;
    bytes public constant unresolved_3c18abeb = 0xBytes([79, 102, 102, 45, 103, 114, 105, 100, 32, 105, 110, 100, 111, 111, 114, 32, 98, 101, 101, 32, 104, 97, 98, 105, 116, 97, 116, 115, 32, 119, 105, 116, 104, 32, 97, 116, 109, 111, 115, 112, 104, 101, 114, 105, 99, 32, 119, 97, 116, 101, 114, 32, 103, 101, 110, 101, 114, 97, 116, 105, 111, 110, 44, 32, 115, 111, 108, 97, 114, 32, 103, 101, 110, 101, 114, 97, 116, 105, 111, 110, 32, 97, 110, 100, 32, 98, 97, 116, 116, 101, 114, 121, 32, 115, 116, 111, 114, 97, 103, 101, 59, 32, 104, 111, 110, 101, 121, 32, 102, 97, 114, 109, 101, 100, 32, 97, 110, 100, 32, 103, 105, 118, 101, 110, 32, 97, 119, 97, 121, 32, 102, 114, 101, 101, 59, 32, 108, 97, 110, 100, 32, 97, 110, 100, 32, 101, 113, 117, 105, 112, 109, 101, 110, 116, 32, 97, 99, 113, 117, 105, 114, 101, 100, 32, 97, 110, 100, 32, 109, 97, 105, 110, 116, 97, 105, 110, 101, 100, 32, 105, 110, 100, 101, 102, 105, 110, 105, 116, 101, 108, 121, 32, 117, 110, 116, 105, 108, 32, 116, 104, 101, 32, 111, 112, 116, 105, 109, 97, 108, 32, 98, 101, 101, 32, 102, 108, 111, 117, 114, 105, 115, 104, 105, 110, 103, 32, 105, 110, 100, 101, 120, 32, 105, 115, 32, 114, 101, 97, 99, 104, 101, 100, 46]);
    uint256 public constant unresolved_17072295 = 512;
    uint256 public constant unresolved_391645af = 5184000;
    uint256 public constant unresolved_c113fae4 = 1001014672556140418273971261330510456146752568206;
    uint256 public constant unresolved_c47b4fdb = 500000;
    uint256 public constant unresolved_17f5a964 = 2592000;
    uint256 public constant OBS_TOKEN = 84084352361632758490604742879788493692980554440;
    bytes public constant unresolved_81e60031 = ;
    uint256 public constant BPS_DENOMINATOR = 10000;
    uint256 public constant VOTING_PERIOD_DURATION = 2592000;
    
    uint256 public proposalCount;
    mapping(bytes32 => bytes32) storage_map_p;
    uint256 public unresolved_0a39f528;
    mapping(bytes32 => bytes32) storage_map_c;
    bool public unresolved_07ff4d4d;
    uint256 public unresolved_52d981bb;
    mapping(bytes32 => bytes32) storage_map_m;
    mapping(bytes32 => bytes32) storage_map_e;
    bool public robot;
    uint256 public projectCount;
    mapping(bytes32 => bytes32) storage_map_x;
    mapping(bytes32 => bytes32) storage_map_d;
    mapping(bytes32 => bytes32) storage_map_v;
    bytes32 store_ac;
    mapping(bytes32 => bytes32) storage_map_k;
    mapping(bytes32 => bytes32) storage_map_l;
    mapping(bytes32 => bytes32) storage_map_h;
    mapping(bytes32 => bytes32) storage_map_a;
    mapping(bytes32 => bytes32) storage_map_r;
    uint64 public unresolved_6bfb0ce9;
    mapping(bytes32 => bytes32) storage_map_f;
    mapping(bytes32 => bytes32) storage_map_g;
    mapping(bytes32 => bytes32) storage_map_n;
    uint256 public unresolved_94b0dfd9;
    bool public isVaultUnlocked;
    address public unresolved_b05fa172;
    uint256 public unresolved_b7e0d563;
    mapping(bytes32 => bytes32) storage_map_o;
    uint256 public unresolved_0a60c0ae;
    
    error AlreadyVoted();
    event VaultSynced(uint256, uint256);
    event Event_ac01bbf6();
    event Event_a88e3707();
    event ProjectCompleted(uint256);
    event VaultDeposit(address, uint256);
    event Event_4a077c95();
    event Event_920952c0();
    event Event_a1a76ff9();
    event Event_c5872a20();
    event Voted(uint256, address, uint256, bool);
    
    /// @custom:selector    0x098d0049
    /// @custom:signature   Unresolved_098d0049(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_098d0049(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_a[var_a] >> 0x10));
    }
    
    /// @custom:selector    0x76671808
    /// @custom:signature   currentEpoch() public view returns (uint256)
    function currentEpoch() public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        return block.timestamp / 0x278d00;
    }
    
    /// @custom:selector    0x0d61b519
    /// @custom:signature   executeProposal(uint256 arg0) public view
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function executeProposal(uint256 arg0) public view {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_7f8617a2());
        require(!(bytes1(isVaultUnlocked >> 0x08)), CustomError_7f8617a2());
        uint256 var_a = arg0;
        require(!storage_map_c[var_a], CustomError_7f8617a2());
        require(!(block.timestamp > (storage_map_d[var_a])), CustomError_7f8617a2());
        var_a = 0x7f8617a200000000000000000000000000000000000000000000000000000000;
        require(bytes1(storage_map_e[var_a]), CustomError_51618d53());
        var_a = 0x51618d5300000000000000000000000000000000000000000000000000000000;
        require(storage_map_f[var_a] > (storage_map_f[var_a] + (storage_map_g[var_a])), CustomError_aa26a693());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_f[var_a] + (storage_map_g[var_a])), CustomError_aa26a693());
        require(!(storage_map_f[var_a] > (storage_map_g[var_a])), CustomError_aa26a693());
        require(0x64 - ((storage_map_f[var_a] + (storage_map_g[var_a]) * 0x64) / (storage_map_f[var_a] + (storage_map_g[var_a]))), CustomError_aa26a693());
        var_a = storage_map_h[var_a];
        require(!(!storage_map_c[var_a] | (0x0a == ((storage_map_c[var_a] * 0x0a) / storage_map_c[var_a]))), CustomError_aa26a693());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require((storage_map_f[var_a] + (storage_map_g[var_a]) * 0x64) < (storage_map_c[var_a] * 0x0a), CustomError_aa26a693());
        require(!(unresolved_b7e0d563 > unresolved_52d981bb), CustomError_4b5cd95b());
        require((unresolved_b7e0d563 - unresolved_52d981bb) > unresolved_b7e0d563, CustomError_4b5cd95b());
        require(!((!unresolved_b7e0d563 - unresolved_52d981bb) | (0x07d0 == (((unresolved_b7e0d563 - unresolved_52d981bb) * 0x07d0) / (unresolved_b7e0d563 - unresolved_52d981bb)))), CustomError_4b5cd95b());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(storage_map_k[var_a] > (((unresolved_b7e0d563 - unresolved_52d981bb) * 0x07d0) / 0x2710), CustomError_4b5cd95b());
        require(!(!unresolved_b7e0d563 | (0xfa == ((unresolved_b7e0d563 * 0xfa) / unresolved_b7e0d563))), CustomError_75f47362());
        require(!((unresolved_b7e0d563 * 0xfa) / 0x2710), CustomError_75f47362());
    }
    
    /// @custom:selector    0x2245f152
    /// @custom:signature   completeProject(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function completeProject(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_66ebab8e());
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_66ebab8e());
        uint256 var_a = arg0;
        require(!storage_map_c[var_a], CustomError_66ebab8e());
        require(bytes1(storage_map_h[var_a]), CustomError_66ebab8e());
        var_a = 0x66ebab8e00000000000000000000000000000000000000000000000000000000;
        require(bytes1(storage_map_h[var_a] >> 0x08), CustomError_e2795254());
        var_a = 0xe279525400000000000000000000000000000000000000000000000000000000;
        require(uint32(storage_map_f[var_a] >> 0x20) - (uint32(storage_map_f[var_a])), CustomError_5a839f8c());
        var_a = arg0;
        require(storage_map_c[var_a] < 0x14, CustomError_8bbb69ae());
        require(!(!storage_map_l[var_a]), CustomError_8bbb69ae());
        require(!(!storage_map_m[var_a]), CustomError_8bbb69ae());
        require(!(!storage_map_n[var_a]), CustomError_8bbb69ae());
        require(!(!storage_map_o[var_a]), CustomError_8bbb69ae());
        require(!(storage_map_p[var_a]), CustomError_8bbb69ae());
        storage_map_h[var_a] = (uint248(storage_map_h[var_a])) | 0x01;
        require(storage_map_p[var_a], CustomError_8bbb69ae());
        storage_map_p[var_a] = 0;
        unresolved_52d981bb = unresolved_52d981bb - (storage_map_p[var_a]);
        emit ProjectCompleted(arg0);
        emit ProjectCompleted(arg0);
    }
    
    /// @custom:selector    0xbb4d4436
    /// @custom:signature   getVotingPower(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function getVotingPower(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require((block.timestamp / 0x278d00) > (storage_map_l[var_a]));
        return storage_map_c[var_a];
        return 0;
    }
    
    /// @custom:selector    0xc72084dc
    /// @custom:signature   Unresolved_c72084dc(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_c72084dc(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_a[var_a] >> 0x08));
    }
    
    /// @custom:selector    0xed12e8ef
    /// @custom:signature   getVaultBalance() public payable returns (uint256)
    function getVaultBalance() public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_b = address(this);
        var_c = var_c;
        (bool success, bytes memory ret0) = address(var_c).Unresolved_70a08231(var_b); // staticcall
        return 0;
        require(0x20 > ret0.length);
        require(((var_d + 0x20) > 0xffffffffffffffff) | ((var_d + 0x20) < var_d));
        uint256 var_d = var_d + 0x20;
        require(((var_d + 0x20) - var_d) < 0x20);
        return var_d.length;
    }
    
    /// @custom:selector    0xdcd33273
    /// @custom:signature   getProjectStartTime(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProjectStartTime(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_g[var_a];
    }
    
    /// @custom:selector    0x9949d156
    /// @custom:signature   getProposalEndTime(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProposalEndTime(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_d[var_a];
    }
    
    /// @custom:selector    0x7c95ac27
    /// @custom:signature   getProposalId(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProposalId(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_c[var_a];
    }
    
    /// @custom:selector    0x569aec13
    /// @custom:signature   Unresolved_569aec13(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_569aec13(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_k[var_a];
    }
    
    /// @custom:selector    0x48942832
    /// @custom:signature   Unresolved_48942832(address arg0, uint256 arg1) public view
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_48942832(address arg0, uint256 arg1) public view {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_7250b2f1());
        require(!(address(arg0)), CustomError_7250b2f1());
        require(!arg1, CustomError_7250b2f1());
        address var_a = address(arg0);
        require(0 == (storage_map_l[var_a] == (block.timestamp / 0x278d00)), CustomError_7250b2f1());
        require(storage_map_c[var_a] > (storage_map_c[var_a] + arg1), CustomError_7250b2f1());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require((storage_map_c[var_a] + arg1) > 0x056bc75e2d63100000, CustomError_7250b2f1());
        var_a = 0x7250b2f100000000000000000000000000000000000000000000000000000000;
        require(storage_map_c[var_a] > (storage_map_c[var_a] + arg1), CustomError_e2db4600());
    }
    
    /// @custom:selector    0x9883dfcd
    /// @custom:signature   Unresolved_9883dfcd() public payable returns (uint256)
    function Unresolved_9883dfcd() public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        var_b = 0x04;
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c));
        var_d = var_d;
        (bool success, bytes memory ret0) = address(var_d).daiReserve(); // staticcall
        require(!ret0.length);
        require((((0x60 + var_f) + 0x20) - 0x80) < 0x20);
        return var_b;
        if (!var_f < 0x20) {
        }
        if (ret0.length > 0xffffffffffffffff) {
        }
    }
    
    /// @custom:selector    0xc03f28c4
    /// @custom:signature   getProjectDeadline(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProjectDeadline(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_r[var_a];
    }
    
    /// @custom:selector    0xe7871043
    /// @custom:signature   Unresolved_e7871043(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_e7871043(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_a[var_a] >> 0x18));
    }
    
    /// @custom:selector    0x22634a53
    /// @custom:signature   Unresolved_22634a53(uint256 arg0) public view returns (uint32)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_22634a53(uint256 arg0) public view returns (uint32) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return uint32(storage_map_f[var_a] >> 0x20);
    }
    
    /// @custom:selector    0x5012fbb7
    /// @custom:signature   Unresolved_5012fbb7(uint256 arg0, address arg1, uint256 arg2, uint64 arg3) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint64", "bytes8", "int64"]
    function Unresolved_5012fbb7(uint256 arg0, address arg1, uint256 arg2, uint64 arg3) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x80);
        require(arg1 - (address(arg1)));
        require(arg3 - (uint64(arg3)));
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_7a416850());
        require(!(bytes1(isVaultUnlocked)), CustomError_7a416850());
        require(!arg0, CustomError_7a416850());
        require(!(address(arg1)), CustomError_7a416850());
        require(!arg2, CustomError_7a416850());
        require(!(uint64(arg3)), CustomError_7a416850());
        robot = arg0;
        unresolved_b05fa172 = (uint96(unresolved_b05fa172)) | (address(arg1));
        unresolved_0a60c0ae = arg2;
        unresolved_6bfb0ce9 = (uint248(uint184(unresolved_6bfb0ce9) | (uint64(arg3)) | 0x010000000000000000)) | 0x01000000000000000000;
        emit Event_a88e3707(arg0, address(arg1), arg2, uint64(arg3));
        emit Event_4a077c95(arg0);
    }
    
    /// @custom:selector    0x17fdb84e
    /// @custom:signature   Unresolved_17fdb84e(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_17fdb84e(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_r[var_a];
    }
    
    /// @custom:selector    0xc1b20072
    /// @custom:signature   Unresolved_c1b20072() public payable
    function Unresolved_c1b20072() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_66cc6a68());
        require(!(bytes1(isVaultUnlocked)), CustomError_66cc6a68());
        isVaultUnlocked = uint248(isVaultUnlocked);
        emit Event_ac01bbf6();
    }
    
    /// @custom:selector    0x5a36e0da
    /// @custom:signature   getProjectCreator(uint256 arg0) public view returns (address)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProjectCreator(uint256 arg0) public view returns (address) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return address(storage_map_m[var_a]);
    }
    
    /// @custom:selector    0x4e8a83e1
    /// @custom:signature   getProjectCompleted(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProjectCompleted(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_h[var_a]));
    }
    
    /// @custom:selector    0x1e26a105
    /// @custom:signature   Unresolved_1e26a105(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_1e26a105(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_957855f1());
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_957855f1());
        require(!(bytes1(isVaultUnlocked)), CustomError_957855f1());
        require(!arg0, CustomError_957855f1());
        robot = arg0;
        unresolved_6bfb0ce9 = (uint248(unresolved_6bfb0ce9)) | 0x010000000000000000;
        emit Event_920952c0(arg0);
        emit Event_4a077c95(arg0);
    }
    
    /// @custom:selector    0x1f12c98c
    /// @custom:signature   Unresolved_1f12c98c(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_1f12c98c(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_d[var_a];
    }
    
    /// @custom:selector    0xaefc3759
    /// @custom:signature   Unresolved_aefc3759(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_aefc3759(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_k[var_a];
    }
    
    /// @custom:selector    0x5bf1f9a8
    /// @custom:signature   Unresolved_5bf1f9a8(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_5bf1f9a8(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_h[var_a];
    }
    
    /// @custom:selector    0xb7f83bd5
    /// @custom:signature   Unresolved_b7f83bd5(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_b7f83bd5(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_o[var_a];
    }
    
    /// @custom:selector    0xc9d27afe
    /// @custom:signature   Unresolved_c9d27afe(uint256 arg0, uint256 arg1) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_c9d27afe(uint256 arg0, uint256 arg1) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 - arg1);
        uint256 var_a = arg0;
        require(!storage_map_c[var_a], CustomError_6d408189());
        require(!(block.timestamp < (storage_map_r[var_a])), CustomError_6d408189());
        require(block.timestamp < (storage_map_r[var_a]), CustomError_6d408189());
        var_a = address(msg.sender);
        require(bytes1(storage_map_c[var_a]), CustomError_7c9a1cf9());
        var_a = address(msg.sender);
        require((block.timestamp / 0x278d00) > (storage_map_l[var_a]), CustomError_7c176b74());
        require(!storage_map_c[var_a], CustomError_7c176b74());
        var_a = msg.sender;
        storage_map_c[var_a] = 0x01 | (uint248(storage_map_c[var_a]));
        require(!arg1, CustomError_7c176b74());
        require(storage_map_v[var_a] > (storage_map_v[var_a] + storage_map_c[var_a]), CustomError_7c176b74());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_v[var_a] = (storage_map_v[var_a]) + storage_map_c[var_a];
        emit Voted(arg0, msg.sender, storage_map_c[var_a], arg1);
        var_a = 0x7c176b7400000000000000000000000000000000000000000000000000000000;
        require(block.timestamp > (storage_map_d[var_a]), CustomError_6d408189());
    }
    
    /// @custom:selector    0x229acb17
    /// @custom:signature   getProposalDescription(uint256 arg0) public view returns (bytes memory)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProposalDescription(uint256 arg0) public view returns (bytes memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        require(!bytes1(storage_map_n[var_a]));
        require(((storage_map_n[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_n[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!bytes1(storage_map_n[var_a]));
        require(0x01 == (bytes1(storage_map_n[var_a])));
        var_a = keccak256(var_a) + 0x03;
        require(0 < (storage_map_n[var_a] >> 0x01));
        require(((var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f))) < var_e));
        uint248 var_e = var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f));
        return abi.encodePacked(0x20, var_e.length);
        require(((var_e + (uint248((0 - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((0 - var_e) + 0x1f))) < var_e));
    }
    
    /// @custom:selector    0xec379e90
    /// @custom:signature   Unresolved_ec379e90(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_ec379e90(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_p[var_a];
    }
    
    /// @custom:selector    0x2df8652d
    /// @custom:signature   Unresolved_2df8652d(uint256 arg0) public view returns (address)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_2df8652d(uint256 arg0) public view returns (address) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return address(storage_map_m[var_a]);
    }
    
    /// @custom:selector    0x353127ad
    /// @custom:signature   Unresolved_353127ad(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_353127ad(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_h[var_a] >> 0x08));
    }
    
    /// @custom:selector    0xd9033404
    /// @custom:signature   Unresolved_d9033404(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_d9033404(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_p[var_a];
    }
    
    /// @custom:selector    0x9332b48f
    /// @custom:signature   Unresolved_9332b48f(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, address arg4, uint256 arg5, uint256 arg6, uint256 arg7, uint256 arg8, uint256 arg9) public payable returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    /// @param              arg6 ["uint256", "bytes32", "int256"]
    /// @param              arg7 ["uint256", "bytes32", "int256"]
    /// @param              arg8 ["uint256", "bytes32", "int256"]
    /// @param              arg9 ["uint256", "bytes32", "int256"]
    function Unresolved_9332b48f(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, address arg4, uint256 arg5, uint256 arg6, uint256 arg7, uint256 arg8, uint256 arg9) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x0140);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(arg4 - (address(arg4)));
        require(arg5 - arg5);
        require(arg6 - arg6);
        require(arg7 - arg7);
        require(arg8 - arg8);
        require(arg9 - arg9);
        address var_a = address(msg.sender);
        require((block.timestamp / 0x278d00) > (storage_map_l[var_a]), CustomError_4ac8a717());
        require(storage_map_c[var_a] < 0x02b5e3af16b1880000, CustomError_4ac8a717());
        require(!(arg0), CustomError_4ac8a717());
        require(!arg3, CustomError_4ac8a717());
        require(!(address(arg4)), CustomError_4ac8a717());
        require(0x14 > arg1, CustomError_4ac8a717());
        require(arg2 > 0x07a120, CustomError_4ac8a717());
        if (!arg5) {
            require(!arg5, CustomError_e6a03518());
            require(!arg6, CustomError_e6a03518());
            require(!arg7, CustomError_e6a03518());
            require(!arg8, CustomError_e6a03518());
            require(!arg9, CustomError_e6a03518());
            proposalCount = 0x01 + proposalCount;
            var_a = 0x01 + proposalCount;
            storage_map_c[var_a] = 0x01 + proposalCount;
            storage_map_l[var_a] = msg.sender | (uint96(storage_map_l[var_a]));
            storage_map_m[var_a] = (address(arg4)) | (uint96(storage_map_m[var_a]));
            require(proposalCount == 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_e6a03518());
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(arg0 > 0xffffffffffffffff, CustomError_e6a03518());
            require(!(bytes1(storage_map_n[var_a])), CustomError_e6a03518());
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(((storage_map_n[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_n[var_a])), CustomError_e6a03518());
            var_a = keccak256(var_a) + 0x03;
            require((storage_map_n[var_a] >> 0x01) > 0x1f, CustomError_e6a03518());
            require(arg0 < 0x20, CustomError_e6a03518());
            require(keccak256(var_a) + ((arg0 + 0x1f) >> 0x05) < (((0x1f + (storage_map_n[var_a] >> 0x01)) >> 0x05) + keccak256(var_a)), CustomError_e6a03518());
            var_a = keccak256(var_a) + 0x03;
            require(0x01 == (arg0 > 0x1f), CustomError_e6a03518());
            require(0 < (uint248(arg0)), CustomError_e6a03518());
            storage_map_c[var_a] = ((arg0 + 0x20) + 0) & (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (bytes1(arg0 << 0x03))));
            storage_map_n[var_a] = (arg0 << 0x01) + 0x01;
            storage_map_o[var_a] = arg1;
            storage_map_p[var_a] = arg2;
            storage_map_k[var_a] = arg3;
            storage_map_a[var_a] = (bytes1(arg5)) | (uint248(storage_map_a[var_a]));
            storage_map_a[var_a] = (uint248(storage_map_a[var_a])) | (bytes1(arg6 << 0x08));
            storage_map_a[var_a] = (bytes1(arg8 << 0x18) | (uint232(storage_map_a[var_a]) | (bytes1(arg7 << 0x10)))) | (bytes1(arg9 << 0x20));
            storage_map_r[var_a] = block.timestamp;
            require(uint248(arg0) < (arg0), CustomError_e6a03518());
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            storage_map_d[var_a] = storage_map_r[var_a] + 0x278d00;
            storage_map_h[var_a] = storage_map_r[var_a] / 0x278d00;
            emit Event_c5872a20(0x01 + proposalCount, msg.sender, 0xa0, arg1, arg2, arg3, address(arg4), (arg0));
            return 0x01 + proposalCount;
            require(block.timestamp > (block.timestamp + 0x278d00), CustomError_e6a03518());
        }
    }
    
    /// @custom:selector    0xeab7ef71
    /// @custom:signature   Unresolved_eab7ef71(uint256 arg0) public view returns (address)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_eab7ef71(uint256 arg0) public view returns (address) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return address(storage_map_n[var_a]);
    }
    
    /// @custom:selector    0x60a60a25
    /// @custom:signature   Unresolved_60a60a25(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_60a60a25(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        require(!storage_map_c[var_a]);
        require(!storage_map_d[var_a]);
        require(storage_map_d[var_a] > (storage_map_d[var_a] + 0x4f1a00));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return (storage_map_d[var_a]) + 0x4f1a00;
        return storage_map_g[var_a];
        return 0;
    }
    
    /// @custom:selector    0x81212e38
    /// @custom:signature   Unresolved_81212e38(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_81212e38(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_l[var_a];
    }
    
    /// @custom:selector    0x2b03c8b7
    /// @custom:signature   Unresolved_2b03c8b7(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_2b03c8b7(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_66ebab8e());
        uint256 var_a = arg0;
        require(!storage_map_c[var_a], CustomError_66ebab8e());
        require(bytes1(storage_map_h[var_a]), CustomError_66ebab8e());
        var_a = 0x66ebab8e00000000000000000000000000000000000000000000000000000000;
        require(bytes1(storage_map_h[var_a] >> 0x08), CustomError_e7ccf599());
        var_a = 0xe7ccf59900000000000000000000000000000000000000000000000000000000;
        require(!(block.timestamp > (storage_map_r[var_a])), CustomError_87e96882());
        var_a = 0x87e9688200000000000000000000000000000000000000000000000000000000;
        storage_map_h[var_a] = 0x0100 | (uint248(storage_map_h[var_a]));
        require(storage_map_x[var_a], CustomError_4c4f68ca());
        storage_map_x[var_a] = 0;
        unresolved_52d981bb = unresolved_52d981bb - (storage_map_x[var_a]);
        emit Event_a1a76ff9(arg0, storage_map_x[var_a]);
        emit Event_a1a76ff9(arg0, storage_map_x[var_a]);
    }
    
    /// @custom:selector    0x1bd85e30
    /// @custom:signature   getProposalExecuted(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProposalExecuted(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_e[var_a]));
    }
    
    /// @custom:selector    0x5f90af2a
    /// @custom:signature   getProposalProposer(uint256 arg0) public view returns (address)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProposalProposer(uint256 arg0) public view returns (address) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return address(storage_map_l[var_a]);
    }
    
    /// @custom:selector    0xbaa7ee47
    /// @custom:signature   Unresolved_baa7ee47(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_baa7ee47(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_c[var_a];
    }
    
    /// @custom:selector    0xd019bac9
    /// @custom:signature   Unresolved_d019bac9(address arg0) public view returns (bytes memory)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_d019bac9(address arg0) public view returns (bytes memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return abi.encodePacked(storage_map_c[var_a], storage_map_l[var_a]);
    }
    
    /// @custom:selector    0x1a48d91d
    /// @custom:signature   Unresolved_1a48d91d(uint256 arg0) public view returns (bytes memory)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_1a48d91d(uint256 arg0) public view returns (bytes memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        require(!bytes1(storage_map_e[var_a]));
        require(((storage_map_e[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_e[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!bytes1(storage_map_e[var_a]));
        require(0x01 == (bytes1(storage_map_e[var_a])));
        var_a = keccak256(var_a) + 0x0d;
        require(0 < (storage_map_e[var_a] >> 0x01));
        require(((var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f))) < var_e));
        uint248 var_e = var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f));
        return abi.encodePacked(0x20, var_e.length);
        require(((var_e + (uint248((0 - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((0 - var_e) + 0x1f))) < var_e));
    }
    
    /// @custom:selector    0x3d932dfb
    /// @custom:signature   getProjectId(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProjectId(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_c[var_a];
    }
    
    /// @custom:selector    0xdfd9240d
    /// @custom:signature   getProposalAgainstVotes(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProposalAgainstVotes(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_g[var_a];
    }
    
    /// @custom:selector    0xebc156ce
    /// @custom:signature   Unresolved_ebc156ce(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, uint256 arg4, uint256 arg5, uint256 arg6, uint256 arg7, uint256 arg8, uint256 arg9, uint256 arg10, uint256 arg11, uint256 arg12, uint256 arg13, uint256 arg14, uint256 arg15) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["uint256", "bytes32", "int256"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    /// @param              arg6 ["uint256", "bytes32", "int256"]
    /// @param              arg7 ["uint256", "bytes32", "int256"]
    /// @param              arg8 ["uint256", "bytes32", "int256"]
    /// @param              arg9 ["uint256", "bytes32", "int256"]
    /// @param              arg10 ["uint256", "bytes32", "int256"]
    /// @param              arg11 ["uint256", "bytes32", "int256"]
    /// @param              arg12 ["uint256", "bytes32", "int256"]
    /// @param              arg13 ["uint256", "bytes32", "int256"]
    /// @param              arg14 ["uint256", "bytes32", "int256"]
    /// @param              arg15 ["uint256", "bytes32", "int256"]
    function Unresolved_ebc156ce(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, uint256 arg4, uint256 arg5, uint256 arg6, uint256 arg7, uint256 arg8, uint256 arg9, uint256 arg10, uint256 arg11, uint256 arg12, uint256 arg13, uint256 arg14, uint256 arg15) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x0220);
        require((0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffbc + msg.data.length) < 0x0160);
        require(arg13 > 0xffffffffffffffff);
        require(arg13 > 0xffffffffffffffff);
        require(arg14 > 0xffffffffffffffff);
        require(arg14 > 0xffffffffffffffff);
        require(arg15 > 0xffffffffffffffff);
        require(arg15 > 0xffffffffffffffff);
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_3ee5aeb5());
        require(!(bytes1(isVaultUnlocked >> 0x08)), CustomError_3ee5aeb5());
        require(store_ac == 0x02, CustomError_3ee5aeb5());
        store_ac = 0x02;
        uint256 var_a = arg0;
        require(!storage_map_c[var_a], CustomError_66ebab8e());
        require(bytes1(storage_map_h[var_a]), CustomError_66ebab8e());
        var_a = 0x66ebab8e00000000000000000000000000000000000000000000000000000000;
        require(bytes1(storage_map_h[var_a] >> 0x08), CustomError_e2795254());
        var_a = 0xe279525400000000000000000000000000000000000000000000000000000000;
        require(block.timestamp > (storage_map_r[var_a]), CustomError_b81ed5ec());
        require(!(uint32(storage_map_f[var_a] >> 0x20) < (uint32(storage_map_f[var_a]))), CustomError_b81ed5ec());
        require(!(!storage_map_d[var_a]), CustomError_b81ed5ec());
        require(storage_map_d[var_a] > (storage_map_d[var_a] + 0x4f1a00), CustomError_b81ed5ec());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(block.timestamp < (storage_map_d[var_a] + 0x4f1a00), CustomError_b81ed5ec());
        var_a = 0xb81ed5ec00000000000000000000000000000000000000000000000000000000;
        require(!arg1, CustomError_9e5bae8a());
        require(arg1 > (storage_map_k[var_a]), CustomError_9e5bae8a());
        var_a = 0x9e5bae8a00000000000000000000000000000000000000000000000000000000;
        require(arg1 > (storage_map_p[var_a]), CustomError_8ad63fca());
        var_a = 0x8ad63fca00000000000000000000000000000000000000000000000000000000;
        require(arg1 > (storage_map_a[var_a]), CustomError_bead71b5());
        require(arg1 > unresolved_b7e0d563, CustomError_14ecd6c7());
        require(arg9 - arg9);
        require(!arg9);
        require(!arg6);
        require(!arg7);
        require(!arg5);
        require(!arg4);
        require(!arg3);
        require(arg10 - arg10);
        require(!arg10);
        require(arg11 - arg11);
        require(!arg11);
        require(!arg12);
        require(arg9 - arg9);
        require(arg10 - arg10);
        require(arg11 - arg11);
        require(((var_p + 0x0180) > 0xffffffffffffffff) | ((var_p + 0x0180) < var_p), CustomError_b3bdd586());
    }
    
    /// @custom:selector    0x43859632
    /// @custom:signature   hasVoted(uint256 arg0, address arg1) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    function hasVoted(uint256 arg0, address arg1) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 - (address(arg1)));
        var_a = address(arg1);
        return !(!bytes1(storage_map_c[var_a]));
    }
    
    /// @custom:selector    0x7a2d5e45
    /// @custom:signature   Unresolved_7a2d5e45(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_7a2d5e45(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_957855f1());
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_957855f1());
        require(!(bytes1(isVaultUnlocked)), CustomError_957855f1());
        require(!(bytes1(unresolved_6bfb0ce9 >> 0x40)), CustomError_957855f1());
        require(!arg0, CustomError_957855f1());
        robot = arg0;
        emit Event_4a077c95(arg0);
    }
    
    /// @custom:selector    0x7bc7188f
    /// @custom:signature   Unresolved_7bc7188f(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_7bc7188f(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_o[var_a];
    }
    
    /// @custom:selector    0xb0462296
    /// @custom:signature   depositToVault(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function depositToVault(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_3ee5aeb5());
        require(store_ac == 0x02, CustomError_3ee5aeb5());
        store_ac = 0x02;
        require(!arg0);
        address var_c = address(this);
        var_a = var_a;
        (bool success, bytes memory ret0) = address(var_a).Unresolved_70a08231(var_c); // staticcall
        address var_d = msg.sender;
        var_a = var_a;
        (bool success, bytes memory ret0) = address(var_a).Unresolved_23b872dd(var_d); // call
        require(!(success & (var_a == 0x01)), CustomError_5274afe7());
        var_g = var_g;
        var_a = var_a;
        var_c = address(this);
        var_a = var_a;
        (bool success, bytes memory ret0) = address(var_a).Unresolved_70a08231(var_c); // staticcall
        require(0 > 0);
        require(unresolved_b7e0d563 > (unresolved_b7e0d563 + 0));
        unresolved_b7e0d563 = unresolved_b7e0d563 + 0;
        emit VaultDeposit(msg.sender, 0);
        store_ac = 0x01;
        require(0x20 > ret0.length);
        require(((var_g + 0x20) > 0xffffffffffffffff) | ((var_g + 0x20) < var_g));
        uint256 var_g = var_g + 0x20;
        require(((var_g + 0x20) - var_g) < 0x20);
        require(bytes1(!success));
        var_a = var_a;
        require(!((!ret0.length) & (address(var_a).code.length) & (success)), CustomError_5274afe7());
        var_a = var_a;
        if (0x20 > ret0.length) {
        }
    }
    
    /// @custom:selector    0x28cbd8c4
    /// @custom:signature   Unresolved_28cbd8c4(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_28cbd8c4(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_f[var_a];
    }
    
    /// @custom:selector    0xc0b5e294
    /// @custom:signature   Unresolved_c0b5e294(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_c0b5e294(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_a[var_a] >> 0x20));
    }
    
    /// @custom:selector    0x3ab2edc6
    /// @custom:signature   Unresolved_3ab2edc6() public view returns (uint256)
    function Unresolved_3ab2edc6() public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        uint256 var_a = block.timestamp / 0x278d00;
        return storage_map_c[var_a];
    }
    
    /// @custom:selector    0xea9d250d
    /// @custom:signature   Unresolved_ea9d250d(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_ea9d250d(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0x7592cf88
    /// @custom:signature   getProjectMilestoneCount(uint256 arg0) public view returns (uint32)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProjectMilestoneCount(uint256 arg0) public view returns (uint32) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return uint32(storage_map_f[var_a]);
    }
    
    /// @custom:selector    0x01c6ebb5
    /// @custom:signature   Unresolved_01c6ebb5(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_01c6ebb5(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return storage_map_a[var_a];
    }
}