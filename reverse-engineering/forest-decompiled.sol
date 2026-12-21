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
    uint256 public constant DAYS_PER_MONTH = 30;
    uint256 public constant SECONDS_PER_DAY = 86400;
    uint256 public constant DAI_DECIMALS = 18;
    uint256 public constant unresolved_ad9c8da2 = 18;
    uint256 public constant unresolved_679db96b = 3309;
    uint256 public constant unresolved_11af85a3 = 1952;
    uint256 public constant unresolved_c228325f = 100000000000000000000;
    bytes public constant unresolved_b041d6e8 = 0xBytes([69, 110, 118, 105, 114, 111, 110, 109, 101, 110, 116, 97, 108, 108, 121, 32, 115, 97, 102, 101, 32, 98, 105, 111, 116, 101, 99, 104, 32, 112, 108, 97, 110, 116, 32, 99, 117, 108, 116, 105, 118, 97, 116, 105, 111, 110, 32, 105, 110, 99, 108, 117, 100, 105, 110, 103, 32, 109, 97, 120, 105, 109, 117, 109, 45, 121, 105, 101, 108, 100, 32, 98, 97, 109, 98, 111, 111]);
    uint256 public constant unresolved_d338b0fb = 64;
    uint256 public constant unresolved_1f7f0a2a = 32;
    uint256 public constant VOTING_PERIOD = 259200;
    uint256 public constant unresolved_6e82be97 = 112883781583921638661728599526451439637763460242;
    uint256 public constant INITIAL_ADMIN = 1001014672556140418273971261330510456146752568206;
    bytes public constant unresolved_0da938a3 = 0xBytes([65, 108, 108, 32, 104, 97, 114, 118, 101, 115, 116, 101, 100, 32, 98, 97, 109, 98, 111, 111, 32, 109, 117, 115, 116, 32, 98, 101, 32, 99, 117, 116, 32, 111, 110, 32, 114, 101, 103, 117, 108, 97, 114, 32, 103, 114, 111, 119, 105, 110, 103, 32, 109, 97, 120, 45, 121, 105, 101, 108, 100, 32, 115, 99, 104, 101, 100, 117, 108, 101, 32, 97, 110, 100, 32, 100, 105, 115, 116, 114, 105, 98, 117, 116, 101, 100, 32, 49, 48, 48, 37, 32, 102, 114, 101, 101, 32, 116, 111, 32, 103, 108, 111, 98, 97, 108, 32, 99, 111, 109, 109, 117, 110, 105, 116, 105, 101, 115, 32, 102, 111, 114, 32, 98, 117, 105, 108, 100, 105, 110, 103, 32, 115, 117, 112, 112, 108, 105, 101, 115]);
    uint256 public constant unresolved_df5ecdbc = 5000000000000000000000000000;
    uint256 public constant unresolved_171ae729 = 84084352361632758490604742879788493692980554440;
    uint256 public constant unresolved_c0b135e9 = 100000000000000000000;
    uint256 public constant MILESTONE_INTERVAL = 5184000;
    uint256 public constant unresolved_77c751f7 = 3;
    uint256 public constant MONTH_DURATION = 2592000;
    bytes public constant unresolved_21462d44 = 0xBytes([79, 102, 102, 45, 103, 114, 105, 100, 32, 115, 111, 108, 97, 114, 32, 97, 114, 114, 97, 121, 115, 44, 32, 98, 97, 116, 116, 101, 114, 121, 32, 115, 116, 111, 114, 97, 103, 101, 32, 115, 116, 97, 99, 107, 115, 44, 32, 97, 110, 100, 32, 97, 116, 109, 111, 115, 112, 104, 101, 114, 105, 99, 32, 119, 97, 116, 101, 114, 32, 103, 101, 110, 101, 114, 97, 116, 111, 114, 115]);
    uint256 public constant fopwCDKKK = 29602483707512029525070566483570707716519749123415098356126952255648434225152;
    uint256 public constant unresolved_a615eeee = 50000000000000000000;
    
    mapping(bytes32 => bytes32) storage_map_u;
    bytes32 store_w;
    mapping(bytes32 => bytes32) storage_map_ah;
    mapping(bytes32 => bytes32) storage_map_p;
    bytes32 unresolved_a332e58db;
    mapping(bytes32 => bytes32) storage_map_aj;
    mapping(bytes32 => bytes32) storage_map_s;
    mapping(bytes32 => bytes32) storage_map_c;
    uint256 unresolved_a332e58da;
    bytes32 unresolved_a332e58dd;
    bytes32 store_v;
    uint256 public unresolved_5be34ba7;
    mapping(bytes32 => bytes32) storage_map_m;
    mapping(bytes32 => bytes32) storage_map_e;
    mapping(bytes32 => bytes32) storage_map_t;
    mapping(bytes32 => bytes32) storage_map_q;
    bytes32 store_z;
    mapping(bytes32 => bytes32) storage_map_x;
    mapping(bytes32 => bytes32) storage_map_ae;
    mapping(bytes32 => bytes32) storage_map_d;
    uint256 public unresolved_1d14d24c;
    mapping(bytes32 => bytes32) storage_map_h;
    mapping(bytes32 => bytes32) storage_map_r;
    mapping(bytes32 => bytes32) storage_map_af;
    mapping(bytes32 => bytes32) storage_map_f;
    mapping(bytes32 => bytes32) storage_map_ag;
    mapping(bytes32 => bytes32) storage_map_g;
    uint256 store_k;
    bool public unresolved_a332e58d;
    mapping(bytes32 => bytes32) storage_map_n;
    mapping(bytes32 => bytes32) storage_map_b;
    uint256 public proposalCount;
    address public unresolved_77dff6b4;
    address store_y;
    mapping(bytes32 => bytes32) storage_map_o;
    mapping(bytes32 => bytes32) storage_map_ai;
    
    event ProposalExecuted(uint256);
    event ProposalTimedOut(uint256);
    event Voted(uint256, address, bool, uint256, uint256);
    event Event_9b165b4a();
    event Event_94e5e535();
    error VotingPeriodActive();
    event Event_1ba6134d();
    event MemberJoined(address);
    event Event_e3ac7133();
    
    /// @custom:selector    0x0d61b519
    /// @custom:signature   executeProposal(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function executeProposal(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_39b1d76f());
        require(!(bytes1(unresolved_a332e58d >> 0x08)), CustomError_39b1d76f());
        require(!(bytes1(unresolved_a332e58d >> 0x08)), CustomError_39b1d76f());
        uint256 var_a = arg0;
        require(storage_map_b[var_a] > (storage_map_b[var_a] + 0x03f480), CustomError_39b1d76f());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(block.timestamp > (storage_map_b[var_a] + 0x03f480)), CustomError_39b1d76f());
        require(bytes1(storage_map_c[var_a]), CustomError_51618d53());
        require(storage_map_d[var_a] > (storage_map_d[var_a] + (storage_map_e[var_a])), CustomError_8717ac3a());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(storage_map_d[var_a] + (storage_map_e[var_a]) < 0x056bc75e2d63100000, CustomError_8717ac3a());
        require(!(storage_map_d[var_a] > (storage_map_e[var_a])), CustomError_8717ac3a());
        storage_map_c[var_a] = (uint248(storage_map_c[var_a])) | 0x01;
        storage_map_f[var_a] = block.timestamp;
        emit ProposalExecuted(arg0);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).totalRaisedDAI(); // staticcall
        require(!(0 < 0x1027e72f1f12813088000000), CustomError_84d97f05());
        unresolved_a332e58d = 0x0100 | (uint248(unresolved_a332e58d));
        emit Event_e3ac7133(0);
        require(!(bytes1(unresolved_a332e58d >> 0x08)), CustomError_84d97f05());
        require(0x20 > ret0.length);
        require(((var_e + 0x20) > 0xffffffffffffffff) | ((var_e + 0x20) < var_e));
        uint256 var_e = var_e + 0x20;
        require(((var_e + 0x20) - var_e) < 0x20);
        if (!var_e.length < 0x1027e72f1f12813088000000) {
        }
    }
    
    /// @custom:selector    0x28be7f43
    /// @custom:signature   getMonthId(uint256 arg0) public pure returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getMonthId(uint256 arg0) public pure returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        return arg0 / 0x278d00;
    }
    
    /// @custom:selector    0x4e9380a9
    /// @custom:signature   getCurrentMonthId() public view returns (uint256)
    function getCurrentMonthId() public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        return block.timestamp / 0x278d00;
    }
    
    /// @custom:selector    0xb6159413
    /// @custom:signature   Unresolved_b6159413(uint256 arg0, address arg1) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_b6159413(uint256 arg0, address arg1) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 - (address(arg1)));
        var_a = address(arg1);
        return storage_map_g[var_a];
    }
    
    /// @custom:selector    0x39ba062c
    /// @custom:signature   Unresolved_39ba062c(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_39ba062c(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        return !(arg0 < (block.timestamp / 0x278d00));
    }
    
    /// @custom:selector    0x19b21e58
    /// @custom:signature   timeoutProposal(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function timeoutProposal(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_39b1d76f());
        uint256 var_a = arg0;
        require(storage_map_b[var_a] > (storage_map_b[var_a] + 0x03f480), CustomError_39b1d76f());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(block.timestamp > (storage_map_b[var_a] + 0x03f480)), CustomError_39b1d76f());
        require(bytes1(storage_map_c[var_a]), CustomError_51618d53());
        require(bytes1(storage_map_h[var_a]));
        storage_map_h[var_a] = 0x01 | (uint248(storage_map_h[var_a]));
        emit ProposalTimedOut(arg0);
    }
    
    /// @custom:selector    0xa230c524
    /// @custom:signature   isMember(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function isMember(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return !(!bytes1(storage_map_g[var_a]));
    }
    
    /// @custom:selector    0xed12e8ef
    /// @custom:signature   getVaultBalance() public payable returns (uint256)
    function getVaultBalance() public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_b = address(this);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_70a08231(var_b); // staticcall
        require(!0 < unresolved_5be34ba7);
        return 0;
        return unresolved_5be34ba7;
        require(0x20 > ret0.length);
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        uint256 var_c = var_c + 0x20;
        require(((var_c + 0x20) - var_c) < 0x20);
    }
    
    /// @custom:selector    0xbc6c63e1
    /// @custom:signature   jqps_tracevm() public view returns (bytes memory)
    function jqps_tracevm() public view returns (bytes memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        if (!store_k) {
            if (((store_k >> 0x01) < 0x20) == (store_k)) {
                if (!store_k) {
                    if (0x01 == (store_k)) {
                        if (0 < (store_k >> 0x01)) {
                            if (((var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f))) < var_d)) {
                                uint248 var_d = var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f));
                                return abi.encodePacked(0x20, var_d.length);
                                if (((var_d + (uint248((0 - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((0 - var_d) + 0x1f))) < var_d)) {
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    
    /// @custom:selector    0x5aec71e3
    /// @custom:signature   Unresolved_5aec71e3(address arg0, uint256 arg1, uint256 arg2) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_5aec71e3(address arg0, uint256 arg1, uint256 arg2) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_d92e233d());
        require(!(address(arg0)), CustomError_d92e233d());
        var_a = address(arg0);
        storage_map_g[var_a] = arg2;
        emit Event_1ba6134d(arg1, address(arg0), arg2);
    }
    
    /// @custom:selector    0x013cf08b
    /// @custom:signature   proposals(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function proposals(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        require(!bytes1(storage_map_m[var_a]));
        require(((storage_map_m[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_m[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint256 var_d = (storage_map_m[var_a]) >> 0x01;
        require(0 == (bytes1(storage_map_m[var_a])));
        require(0x01 == (bytes1(storage_map_m[var_a])));
        var_a = keccak256(var_a) + 0x02;
        require(0 < (storage_map_m[var_a] >> 0x01));
        require((0xa0 > 0xffffffffffffffff) | (0xa0 < 0x80));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(0 < var_d);
        return abi.encodePacked(storage_map_g[var_a], address(storage_map_n[var_a]), 0x0220, storage_map_o[var_a], address(storage_map_p[var_a]), storage_map_q[var_a], !(!bytes1(storage_map_r[var_a])), storage_map_b[var_a], storage_map_s[var_a], storage_map_t[var_a], storage_map_d[var_a], storage_map_e[var_a], !(!bytes1(storage_map_c[var_a])), storage_map_f[var_a], storage_map_u[var_a], !(!bytes1(storage_map_h[var_a])), !(!bytes1(storage_map_h[var_a] >> 0x08)), var_d);
        require((0 > 0xffffffffffffffff) | (0 < 0x80));
    }
    
    /// @custom:selector    0x5daf08ca
    /// @custom:signature   members(uint256 arg0) public view returns (address)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function members(uint256 arg0) public view returns (address) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(!arg0 < store_v);
        require(!arg0 < store_v);
        return address(store_w >> 0);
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
        require(storage_map_b[var_a] > (storage_map_b[var_a] + 0x03f480), CustomError_7c9a1cf9());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(block.timestamp > (storage_map_b[var_a] + 0x03f480), CustomError_7c9a1cf9());
        var_a = msg.sender;
        require(bytes1(storage_map_g[var_a]), CustomError_7c9a1cf9());
        var_a = msg.sender;
        require(!storage_map_g[var_a], CustomError_923d21f5());
        var_a = msg.sender;
        storage_map_g[var_a] = (uint248(storage_map_g[var_a])) | 0x01;
        require(0 == arg1, CustomError_923d21f5());
        require(storage_map_x[var_a] > (storage_map_x[var_a] + storage_map_g[var_a]), CustomError_923d21f5());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_x[var_a] = (storage_map_x[var_a]) + storage_map_g[var_a];
        emit Voted(arg0, msg.sender, arg1, storage_map_g[var_a], storage_map_s[var_a]);
    }
    
    /// @custom:selector    0x4cb77f97
    /// @custom:signature   getVotingWeight(address arg0, uint256 arg1) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function getVotingWeight(address arg0, uint256 arg1) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(arg1 < (block.timestamp / 0x278d00));
        var_a = address(arg0);
        return storage_map_g[var_a];
        return 0;
    }
    
    /// @custom:selector    0xc255842d
    /// @custom:signature   Unresolved_c255842d() public payable
    function Unresolved_c255842d() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_0c0f0d16());
        require(bytes1(unresolved_a332e58d), CustomError_0c0f0d16());
        unresolved_a332e58d = 0x01 | (uint248(unresolved_a332e58d));
        emit Event_94e5e535();
    }
    
    /// @custom:selector    0xf63d13d7
    /// @custom:signature   joinDAO() public payable
    function joinDAO() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_a = msg.sender;
        if (storage_map_g[var_a]) {
            storage_map_g[var_a] = 0x01 | (uint248(storage_map_g[var_a]));
            if (!store_v < 0x010000000000000000) {
                store_v = store_v + 0x01;
                if (!store_v < store_v) {
                    store_y = (msg.sender << 0) | (uint96(store_y));
                    emit MemberJoined(msg.sender);
                }
            }
        }
    }
    
    /// @custom:selector    0x5900c01f
    /// @custom:signature   Unresolved_5900c01f() public view returns (bytes memory)
    function Unresolved_5900c01f() public view returns (bytes memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        if (!store_z) {
            if (((store_z >> 0x01) < 0x20) == (store_z)) {
                if (0 == (store_z)) {
                    if (0x01 == (store_z)) {
                        if (0 < (store_z >> 0x01)) {
                            if (((var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f))) < var_d)) {
                                uint248 var_d = var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f));
                                return abi.encodePacked(0x20, var_d.length);
                                if (((var_d + (uint248((0 - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((0 - var_d) + 0x1f))) < var_d)) {
                                }
                            }
                        }
                    }
                }
            }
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
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_1fb5d1c3());
        require(!(address(arg0)), CustomError_1fb5d1c3());
        require(bytes1(unresolved_a332e58d), CustomError_1fb5d1c3());
        if (arg1 - 0x07a0) {
            require(arg1 - 0x07a0, CustomError_600a08e4());
            unresolved_77dff6b4 = (address(arg0)) | (uint96(unresolved_77dff6b4));
            require(arg2 - 0x20, CustomError_600a08e4());
            require(arg1 > 0xffffffffffffffff, CustomError_600a08e4());
            require(!(bytes1(store_k)), CustomError_600a08e4());
            require(((store_k >> 0x01) < 0x20) == (bytes1(store_k)), CustomError_600a08e4());
            require((store_k >> 0x01) > 0x1f, CustomError_600a08e4());
            require(arg1 < 0x20, CustomError_600a08e4());
            require((0xb10e2d527612073b26eecdfd717e6a320cf44b4afac2b0732d9fcbe2b7fa0cf6 + ((arg1 + 0x1f) >> 0x05)) < ((((store_k >> 0x01) + 0x1f) >> 0x05) + 0xb10e2d527612073b26eecdfd717e6a320cf44b4afac2b0732d9fcbe2b7fa0cf6), CustomError_600a08e4());
            require(0x01 == (arg1 > 0x1f), CustomError_600a08e4());
            require(0 < (uint248(arg1)), CustomError_600a08e4());
            unresolved_a332e58da = (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (bytes1(arg1 << 0x03)))) & (0 + (arg1 + 0x20));
            store_k = (arg1 << 0x01) + 0x01;
            require(arg1 > (uint248(arg1)), CustomError_600a08e4());
            require(arg2 > 0xffffffffffffffff, CustomError_600a08e4());
        }
    }
    
    /// @custom:selector    0x883587d3
    /// @custom:signature   Unresolved_883587d3() public payable
    function Unresolved_883587d3() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        if (!0 < store_v) {
            if (!0 < store_v) {
                var_a = address(unresolved_a332e58db >> 0);
                storage_map_g[var_a] = 0x056bc75e2d63100000;
                emit Event_1ba6134d(block.timestamp / 0x278d00, address(unresolved_a332e58db >> 0), 0x056bc75e2d63100000);
                if (!0x01 < store_v) {
                    if (!0x01 < store_v) {
                    }
                }
            }
        }
    }
    
    /// @custom:selector    0x6ca9804d
    /// @custom:signature   Unresolved_6ca9804d(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_6ca9804d(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_5274afe7());
        var_a = 0x23b872dd00000000000000000000000000000000000000000000000000000000;
        address var_b = msg.sender;
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_23b872dd(var_b); // call
        require(!(success & (var_a == 0x01)), CustomError_5274afe7());
        require(unresolved_5be34ba7 > (unresolved_5be34ba7 + arg0));
        unresolved_5be34ba7 = unresolved_5be34ba7 + arg0;
        emit Event_9b165b4a(msg.sender, arg0);
        require(bytes1(!success));
        require(!((!ret0.length) & (address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).code.length) & (success)), CustomError_5274afe7());
    }
    
    /// @custom:selector    0x64718639
    /// @custom:signature   Unresolved_64718639(uint256 arg0, uint256 arg1, uint256 arg2, address arg3, uint256 arg4, uint256 arg5, uint256 arg6) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg4 ["uint256", "bytes32", "int256"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    /// @param              arg6 ["uint256", "bytes32", "int256"]
    function Unresolved_64718639(uint256 arg0, uint256 arg1, uint256 arg2, address arg3, uint256 arg4, uint256 arg5, uint256 arg6) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0xe0);
        require(arg3 - (address(arg3)));
        require(arg5 > 0xffffffffffffffff);
        require(arg5 > 0xffffffffffffffff);
        require(arg6 > 0xffffffffffffffff);
        require(arg6 > 0xffffffffffffffff);
        require(msg.sender - (address(unresolved_77dff6b4)), CustomError_c64891a5());
        require(arg4 < block.timestamp);
        require(unresolved_a332e58dc == 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
        unresolved_a332e58dc = 0x01 + unresolved_a332e58dc;
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k));
        uint256 var_k = var_k + 0x0100;
        require(arg6 - 0x40);
        require(arg5 - 0x0ced);
        require(((var_k + 0x40) > 0xffffffffffffffff) | ((var_k + 0x40) < var_k));
        var_k = var_k + 0x40;
        require(!bytes1(store_z));
        require(((store_z >> 0x01) < 0x20) == (bytes1(store_z)));
        require((store_z >> 0x01) > 0x1f);
        require((store_z >> 0x01) < 0x20);
        var_p = unresolved_a332e58dd;
        (bool success, bytes memory ret0) = address(0xb59d6323295a73598634bbccfdc4c1912c17c5bb).Unresolved_2bf6eda8(var_p); // delegatecall
        require(!0);
        var_p = 0x60;
        require(!bytes1(store_k));
        require(((store_k >> 0x01) < 0x20) == (bytes1(store_k)));
        require(!bytes1(store_k));
        require(0x01 == (bytes1(store_k)));
        require(0 < (store_k >> 0x01));
        (bool success, bytes memory ret0) = address(0x016bb527355c200d67a33d9e7e20f0363146c391).Unresolved_de8f50a1(var_p); // delegatecall
        require(!0, CustomError_ac5d814a());
        uint256 var_b = arg0;
        require(!(bytes1(storage_map_ae[var_b])), CustomError_ac5d814a());
        require(!(bytes1(storage_map_af[var_b])), CustomError_ac5d814a());
        require(!(storage_map_ag[var_b] < 0x03), CustomError_ac5d814a());
        require(storage_map_ag[var_b] > (storage_map_ag[var_b] + 0x01), CustomError_d92e233d());
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(arg1 - (storage_map_ag[var_b] + 0x01), CustomError_d92e233d());
        require(address(arg3) - (address(storage_map_ah[var_b])), CustomError_d92e233d());
        require(arg2 - (storage_map_ai[var_b] / 0x03), CustomError_90b8ec18());
        require(storage_map_ag[var_b], CustomError_5577c6f5());
        require(storage_map_aj[var_b] > (storage_map_aj[var_b] + 0x4f1a00), CustomError_5577c6f5());
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(block.timestamp < (storage_map_aj[var_b] + 0x4f1a00)), CustomError_5577c6f5());
        address var_p = address(this);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_70a08231(var_p); // staticcall
        require(!(0 < unresolved_5be34ba7), CustomError_f19fe417());
        require(0 < arg2, CustomError_f19fe417());
        require(0x20 > ret0.length);
        require(((var_k + 0x20) > 0xffffffffffffffff) | ((var_k + 0x20) < var_k));
        var_k = var_k + 0x20;
        require(((var_k + 0x20) - var_k) < 0x20);
        if (0x20 > ret0.length) {
        }
        if (0x20 > ret0.length) {
        }
    }
    
    /// @custom:selector    0xc5612b1f
    /// @custom:signature   Unresolved_c5612b1f() public payable
    function Unresolved_c5612b1f() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(!bytes1(unresolved_a332e58d >> 0x08));
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).totalRaisedDAI(); // staticcall
        require(!0 < 0x1027e72f1f12813088000000);
        unresolved_a332e58d = 0x0100 | (uint248(unresolved_a332e58d));
        emit Event_e3ac7133(0);
        require(0x20 > ret0.length);
        require(((var_b + 0x20) > 0xffffffffffffffff) | ((var_b + 0x20) < var_b));
        uint256 var_b = var_b + 0x20;
        require(((var_b + 0x20) - var_b) < 0x20);
        if (!var_b.length < 0x1027e72f1f12813088000000) {
            unresolved_a332e58d = 0x0100 | (uint248(unresolved_a332e58d));
            emit Event_e3ac7133(var_b.length);
        }
    }
}