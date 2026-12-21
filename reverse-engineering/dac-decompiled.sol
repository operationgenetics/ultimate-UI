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
    uint256 public constant unresolved_3a505876 = 110160056317497365228309259926183925079378300102929759230158638695362992400551;
    uint256 public constant unresolved_29213cd0 = 1001014672556140418273971261330510456146752568206;
    uint256 public constant MAX_MILESTONES = 120;
    uint256 public constant MAX_TRANCHE_BPS = 500;
    uint256 public constant unresolved_dd4ccc97 = 500000000000000000000;
    uint256 public constant MILESTONE_DURATION = 5184000;
    uint256 public constant unresolved_361a3521 = 5000000000000000000000000000;
    uint256 public constant unresolved_0202fe9a = 100000000000000000000;
    uint256 public constant unresolved_f7ea8e4c = 2592000;
    uint256 public constant unresolved_6fd45748 = 50000000000000000000;
    uint256 public constant unresolved_970baee7 = 112883781583921638661728599526451439637763460242;
    uint256 public constant VOTING_PERIOD = 604800;
    uint256 public constant unresolved_17f5a964 = 2592000;
    uint256 public constant OBS_TOKEN = 84084352361632758490604742879788493692980554440;
    uint256 public constant unresolved_df5338e6 = 3;
    uint256 public constant unresolved_e2cae205 = 280;
    uint256 public constant BPS_DENOMINATOR = 10000;
    uint256 public constant TRANCHE_TYPEHASH = 9258673960906894261307326341103934191400440945333673326082290400042593673466;
    
    mapping(bytes32 => bytes32) storage_map_u;
    mapping(bytes32 => bytes32) storage_map_ah;
    bytes32 unresolved_251bc301r;
    bytes32 unresolved_251bc301s;
    mapping(bytes32 => bytes32) storage_map_aj;
    mapping(bytes32 => bytes32) storage_map_z;
    mapping(bytes32 => bytes32) storage_map_s;
    mapping(bytes32 => bytes32) storage_map_w;
    mapping(bytes32 => bytes32) storage_map_ao;
    mapping(bytes32 => bytes32) storage_map_ac;
    uint256 public proposalCount;
    mapping(bytes32 => bytes32) storage_map_ap;
    address public unresolved_b031cca0;
    mapping(bytes32 => bytes32) storage_map_ak;
    uint256 store_h;
    mapping(bytes32 => bytes32) storage_map_q;
    mapping(bytes32 => bytes32) storage_map_t;
    mapping(bytes32 => bytes32) storage_map_x;
    mapping(bytes32 => bytes32) storage_map_ae;
    mapping(bytes32 => bytes32) storage_map_y;
    mapping(bytes32 => bytes32) storage_map_v;
    uint256 public unresolved_7c33dff5;
    uint256 public unresolved_740146f6;
    mapping(bytes32 => bytes32) storage_map_r;
    mapping(bytes32 => bytes32) storage_map_af;
    mapping(bytes32 => bytes32) storage_map_ab;
    uint256 public memberCount;
    address public unresolved_5767b7b0;
    mapping(bytes32 => bytes32) storage_map_al;
    uint256 public unresolved_58ba677f;
    mapping(bytes32 => bytes32) storage_map_aa;
    mapping(bytes32 => bytes32) storage_map_ag;
    uint256 public unresolved_48541ba5;
    mapping(bytes32 => bytes32) storage_map_n;
    uint256 public unresolved_251bc301;
    bool public unresolved_1870daaa;
    uint256 public unresolved_a232b1d6;
    bytes32 store_l;
    uint256 store_i;
    bool public unresolved_326af75e;
    mapping(bytes32 => bytes32) storage_map_o;
    mapping(bytes32 => bytes32) storage_map_aq;
    mapping(bytes32 => bytes32) storage_map_ai;
    uint256 public unresolved_0822c4e1;
    uint256 public unresolved_f2a5aeaa;
    mapping(bytes32 => bytes32) storage_map_ad;
    
    event LPClaimed(address, uint256);
    event JoinedDAO(address);
    event Event_81ec6a3c();
    event Event_c68b6a6e();
    event Event_4348cbc1();
    event Event_82aa4b03();
    event Event_4a1299cb();
    event VaultSynced(uint256);
    event Event_fe4036ff();
    event Event_ba500a6c();
    error ZeroWeight();
    
    /// @custom:selector    0x76671808
    /// @custom:signature   currentEpoch() public view returns (uint256)
    function currentEpoch() public view returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        return block.timestamp / 0x278d00;
    }
    
    /// @custom:selector    0x94655d0f
    /// @custom:signature   isVaultUnlocked() public payable returns (bool)
    function isVaultUnlocked() public payable returns (bool) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).daiReserve(); // staticcall
        return !(0 < 0x1027e72f1f12813088000000);
        require(0x20 > ret0.length);
        require(((var_b + 0x20) > 0xffffffffffffffff) | ((var_b + 0x20) < var_b));
        uint256 var_b = var_b + 0x20;
        require(((var_b + 0x20) - var_b) < 0x20);
        return !(var_b.length < 0x1027e72f1f12813088000000);
    }
    
    /// @custom:selector    0x66fdd48f
    /// @custom:signature   Unresolved_66fdd48f(uint256 arg0, address arg1, address arg2) public payable returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg2 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_66fdd48f(uint256 arg0, address arg1, address arg2) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(arg1 - (address(arg1)));
        require(arg2 - (address(arg2)));
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_7e5e9a94());
        require(bytes1(unresolved_326af75e >> 0x08), CustomError_7e5e9a94());
        require(!arg0);
        require(address(arg1));
        require(!address(arg2));
        require(address(arg2) == address(this));
        require(arg0 > 0xffffffffffffffff);
        require(!bytes1(store_h));
        require(((store_h >> 0x01) < 0x20) == (bytes1(store_h)));
        require((store_h >> 0x01) > 0x1f);
        require(arg0 < 0x20);
        require((0xdf6966c971051c3d54ec59162606531493a51404a002842f56009d7e5cf4a8c7 + ((arg0 + 0x1f) >> 0x05)) < (((0x1f + (store_h >> 0x01)) >> 0x05) + 0xdf6966c971051c3d54ec59162606531493a51404a002842f56009d7e5cf4a8c7));
        require(0x01 == (arg0 > 0x1f));
        require(0 < (uint248(arg0)));
        require(uint248(arg0) < (arg0));
        store_i = (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (bytes1(arg0 << 0x03)))) & ((arg0 + 0x20) + 0);
        store_h = (arg0 << 0x01) + 0x01;
        require(((var_d + (uint248((0x20 + (arg0 + 0x1f)) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((0x20 + (arg0 + 0x1f)) + 0x1f))) < var_d));
        uint256 var_a = (arg0);
        var_e = msg.data[36:36];
        unresolved_251bc301 = keccak256(var_e);
        unresolved_b031cca0 = (uint96(unresolved_b031cca0)) | (address(arg1));
        unresolved_5767b7b0 = (uint96(unresolved_5767b7b0)) | (address(arg2));
        unresolved_326af75e = (uint248(unresolved_326af75e)) | 0x01;
        emit Event_4a1299cb(keccak256(var_e), address(arg1), address(arg2));
        return ;
        if var_a {
        }
    }
    
    /// @custom:selector    0x442b9a7e
    /// @custom:signature   Unresolved_442b9a7e() public view returns (bytes memory)
    function Unresolved_442b9a7e() public view returns (bytes memory) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        if (0 < unresolved_48541ba5) {
            if (((var_c + (uint248(((var_c + 0x20) - var_c) + 0x1f))) > 0xffffffffffffffff) | ((var_c + (uint248(((var_c + 0x20) - var_c) + 0x1f))) < var_c)) {
                uint248 var_c = var_c + (uint248(((var_c + 0x20) - var_c) + 0x1f));
                return abi.encodePacked(0x20, var_c.length);
            }
        }
    }
    
    /// @custom:selector    0x2a67d080
    /// @custom:signature   depositOBS(uint256 arg0) public payable returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function depositOBS(uint256 arg0) public payable returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x20, CustomError_3ee5aeb5());
        require(store_l == 0x02, CustomError_3ee5aeb5());
        store_l = 0x02;
        require(!arg0);
        address var_b = address(this);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_70a08231(var_b); // staticcall
        address var_d = msg.sender;
        require(((var_g + 0xa0) > 0xffffffffffffffff) | ((var_g + 0xa0) < var_g));
        uint256 var_g = var_g + 0xa0;
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).{ value: 0 ether }Unresolved_23b872dd(var_d); // call
        require(ret0.length, CustomError_5274afe7());
        require(!address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).code.length, CustomError_5274afe7());
        address var_k = address(this);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_70a08231(var_k); // staticcall
        require(0 > 0, CustomError_9671a89f());
        require(!0, CustomError_9671a89f());
        require(unresolved_58ba677f > (unresolved_58ba677f + 0), CustomError_9671a89f());
        unresolved_58ba677f = unresolved_58ba677f + 0;
        emit Event_fe4036ff(msg.sender, 0);
        store_l = 0x01;
        return ;
        require(0x20 > ret0.length);
        require(((var_g + 0x20) > 0xffffffffffffffff) | ((var_g + 0x20) < var_g));
        var_h = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_g = var_g + 0x20;
        require(((var_g + 0x20) - var_g) < 0x20);
        require(!(0x01 == var_h), CustomError_5274afe7());
        require(0x20 > ret0.length);
        require(((var_g + 0x20) > 0xffffffffffffffff) | ((var_g + 0x20) < var_g));
        var_g = var_g + 0x20;
        require(((var_g + 0x20) - var_g) < 0x20);
    }
    
    /// @custom:selector    0x08ae4b0c
    /// @custom:signature   members(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function members(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return !(!bytes1(storage_map_n[var_a]));
    }
    
    /// @custom:selector    0xf092fe55
    /// @custom:signature   Unresolved_f092fe55(uint256 arg0, uint0 arg1, uint256 arg2, uint256 arg3, uint256 arg4) public payable returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint0", "bytes0", "int0"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["uint256", "bytes32", "int256"]
    function Unresolved_f092fe55(uint256 arg0, uint0 arg1, uint256 arg2, uint256 arg3, uint256 arg4) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0xa0);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(bytes1(unresolved_1870daaa), CustomError_13db082f());
        uint256 var_b = arg2;
        require(!(bytes1(storage_map_o[var_b])), CustomError_f924cbe4());
        require(!arg3, CustomError_f924cbe4());
        require(arg4, CustomError_f924cbe4());
        require(arg4 > 0x78, CustomError_f924cbe4());
        if (!arg0) {
            var_b = address(msg.sender);
            require(!(arg0), CustomError_6894d9f2());
            require(!(bytes1(storage_map_o[var_b])), CustomError_6894d9f2());
            require((block.timestamp / 0x278d00) > storage_map_o[var_b], CustomError_6894d9f2());
            var_b = msg.sender;
            storage_map_o[var_b] = 0xfffffffffffffffffffffffffffffffffffffffffffffffd4a1c50e94e780000 + storage_map_o[var_b];
            proposalCount = proposalCount + 0x01;
            var_b = proposalCount + 0x01;
            storage_map_o[var_b] = proposalCount + 0x01;
            storage_map_q[var_b] = (uint96(storage_map_q[var_b])) | msg.sender;
            storage_map_r[var_b] = arg2;
            require(storage_map_o[var_b] < 0x02b5e3af16b1880000, CustomError_6894d9f2());
            var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(arg0 > 0xffffffffffffffff, CustomError_6894d9f2());
            require(!(bytes1(storage_map_s[var_b])), CustomError_6894d9f2());
            var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(((storage_map_s[var_b] >> 0x01) < 0x20) == (bytes1(storage_map_s[var_b])), CustomError_6894d9f2());
            var_b = keccak256(var_b) + 0x03;
            require((storage_map_s[var_b] >> 0x01) > 0x1f, CustomError_6894d9f2());
            require(arg0 < 0x20, CustomError_6894d9f2());
            require(keccak256(var_b) + ((arg0 + 0x1f) >> 0x05) < (((0x1f + (storage_map_s[var_b] >> 0x01)) >> 0x05) + keccak256(var_b)), CustomError_6894d9f2());
            var_b = keccak256(var_b) + 0x03;
            require(0x01 == (arg0 > 0x1f), CustomError_6894d9f2());
            require(0 < (uint248(arg0)), CustomError_6894d9f2());
            storage_map_o[var_b] = (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (bytes1(arg0 << 0x03)))) & ((arg0 + 0x20) + 0);
            storage_map_s[var_b] = (arg0 << 0x01) + 0x01;
            storage_map_t[var_b] = arg1;
            storage_map_u[var_b] = arg3;
            storage_map_v[var_b] = arg4;
            require(uint248(arg0) < (arg0), CustomError_6894d9f2());
            var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            storage_map_w[var_b] = block.timestamp + 0x093a80;
            storage_map_x[var_b] = uint248(storage_map_x[var_b]);
            emit Event_81ec6a3c(proposalCount + 0x01, msg.sender, arg2, 0x60, arg3, arg4, (arg0));
            return proposalCount + 0x01;
            require(block.timestamp > (block.timestamp + 0x093a80), CustomError_6894d9f2());
        }
        require(!arg4, CustomError_f924cbe4());
    }
    
    /// @custom:selector    0x013cf08b
    /// @custom:signature   proposals(uint256 arg0) public view returns (bytes memory)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function proposals(uint256 arg0) public view returns (bytes memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        require(!bytes1(storage_map_y[var_a]));
        require(((storage_map_y[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_y[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint256 var_d = (storage_map_y[var_a]) >> 0x01;
        require(0 == (bytes1(storage_map_y[var_a])));
        require(0x01 == (bytes1(storage_map_y[var_a])));
        var_a = keccak256(var_a) + 0x03;
        require(0 < (storage_map_y[var_a] >> 0x01));
        require((0xa0 > 0xffffffffffffffff) | (0xa0 < 0x80));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(0 < var_d);
        require(!0x04 > (bytes1(storage_map_ak[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return abi.encodePacked(storage_map_n[var_a], address(storage_map_z[var_a]), storage_map_aa[var_a], 0x01c0, storage_map_ab[var_a], storage_map_ac[var_a], storage_map_ad[var_a], storage_map_ae[var_a], storage_map_af[var_a], storage_map_ag[var_a], storage_map_ah[var_a], storage_map_ai[var_a], storage_map_aj[var_a], bytes1(storage_map_ak[var_a]), var_d);
        require((0 > 0xffffffffffffffff) | (0 < 0x80));
    }
    
    /// @custom:selector    0x5652077c
    /// @custom:signature   finalizeProposal(uint256 arg0) public view
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function finalizeProposal(uint256 arg0) public view {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_475a2535());
        uint256 var_a = arg0;
        require(!storage_map_n[var_a], CustomError_475a2535());
        require(!(0x04 > (bytes1(storage_map_al[var_a]))), CustomError_475a2535());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(bytes1(storage_map_al[var_a]), CustomError_475a2535());
        require(!(block.timestamp > (storage_map_ai[var_a])), CustomError_88c081c7());
        require(!(storage_map_ag[var_a] < 0x1b1ae4d6e2ef500000), CustomError_28e0cf5a());
        require(!(storage_map_ag[var_a] > (storage_map_ah[var_a])), CustomError_28e0cf5a());
        require(!(0x04 > 0x02), CustomError_28e0cf5a());
    }
    
    /// @custom:selector    0x928d08c0
    /// @custom:signature   lastClaimEpoch(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function lastClaimEpoch(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_n[var_a];
    }
    
    /// @custom:selector    0xf63d13d7
    /// @custom:signature   joinDAO() public payable returns (uint256)
    function joinDAO() public payable returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        require(bytes1(unresolved_1870daaa), CustomError_13db082f());
        address var_b = msg.sender;
        require(bytes1(storage_map_o[var_b]), CustomError_810074be());
        var_b = msg.sender;
        storage_map_o[var_b] = (uint248(storage_map_o[var_b])) | 0x01;
        unresolved_251bc301n = unresolved_251bc301n + 0x01;
        var_b = address(msg.sender);
        storage_map_o[var_b] = block.timestamp / 0x278d00;
        storage_map_o[var_b] = 0x056bc75e2d63100000;
        emit LPClaimed(address(msg.sender), 0x056bc75e2d63100000);
        emit JoinedDAO(msg.sender);
        return ;
    }
    
    /// @custom:selector    0x13ed8a22
    /// @custom:signature   Unresolved_13ed8a22() public payable returns (uint256)
    function Unresolved_13ed8a22() public payable returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).daiReserve(); // staticcall
        return 0;
        require(0x20 > ret0.length);
        require(((var_b + 0x20) > 0xffffffffffffffff) | ((var_b + 0x20) < var_b));
        uint256 var_b = var_b + 0x20;
        require(((var_b + 0x20) - var_b) < 0x20);
        return var_b.length;
    }
    
    /// @custom:selector    0xdb3ba46b
    /// @custom:signature   Unresolved_db3ba46b() public payable returns (uint256)
    function Unresolved_db3ba46b() public payable returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        require(msg.sender - 0xaf570ce3b32d765b1236635b0f541a7487a1fb8e, CustomError_7e5e9a94());
        require(bytes1(unresolved_326af75e >> 0x08), CustomError_7e5e9a94());
        require(!(bytes1(unresolved_326af75e)), CustomError_7e9b9b28());
        unresolved_326af75e = 0x0100 | (uint248(unresolved_326af75e));
        emit Event_c68b6a6e();
        return ;
    }
    
    /// @custom:selector    0xa8dab383
    /// @custom:signature   Unresolved_a8dab383(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, uint256 arg4, bool arg5) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["uint256", "bytes32", "int256"]
    /// @param              arg5 ["bool", "uint8", "bytes1", "int8"]
    function Unresolved_a8dab383(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, uint256 arg4, bool arg5) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0xc0);
        require(arg5 - (bytes1(arg5)));
        require(bytes1(unresolved_1870daaa), CustomError_13db082f());
        require(store_l == 0x02, CustomError_3ee5aeb5());
        store_l = 0x02;
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).daiReserve(); // staticcall
        require(0 < 0x1027e72f1f12813088000000, CustomError_02d27278());
        require(!(bytes1(unresolved_326af75e)), CustomError_02d27278());
        require(block.timestamp > arg2, CustomError_02d27278());
        require(!arg1, CustomError_02d27278());
        uint256 var_b = arg0;
        var_c = 0x09;
        require(!storage_map_o[var_b], CustomError_02d27278());
        require(!(0x04 > (bytes1(storage_map_x[var_b]))), CustomError_02d27278());
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(bytes1(storage_map_x[var_b]) - 0x02, CustomError_02d27278());
        require(storage_map_ao[var_b], CustomError_02d27278());
        require(storage_map_ao[var_b] > (storage_map_ao[var_b] + 0x4f1a00), CustomError_02d27278());
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(block.timestamp < (storage_map_ao[var_b] + 0x4f1a00)), CustomError_02d27278());
        require(!(storage_map_v[var_b]), CustomError_128a7717());
        require(arg1 > (storage_map_u[var_b] / (storage_map_v[var_b])), CustomError_128a7717());
        require(storage_map_u[var_b] - (storage_map_ap[var_b]) > (storage_map_u[var_b]), CustomError_05faa366());
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(arg1 > (storage_map_u[var_b] - (storage_map_ap[var_b])), CustomError_05faa366());
        require(!(!unresolved_58ba677f | (((unresolved_58ba677f * 0x01f4) / unresolved_58ba677f) == 0x01f4)), CustomError_48f50e63());
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(arg1 > ((unresolved_58ba677f * 0x01f4) / 0x2710), CustomError_48f50e63());
        require(arg1 > unresolved_58ba677f, CustomError_bce50671());
        require(((var_o + 0x0120) > 0xffffffffffffffff) | ((var_o + 0x0120) < var_o), CustomError_7c8fb93c());
        uint256 var_o = var_o + 0x0120;
        require(0xb5fc8408ff9b2fafb249d39c4c198d4c906f0dec == address(this), CustomError_7c8fb93c());
        require(!(block.chainid == 0xa4b1), CustomError_7c8fb93c());
        require(!(address(unresolved_b031cca0)), CustomError_7c8fb93c());
        require(arg4 > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_7c8fb93c());
        require(!(0x04 > 0x03), CustomError_7c8fb93c());
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!0x03, CustomError_7c8fb93c());
        require(!(0 == (address(unresolved_b031cca0))), CustomError_7c8fb93c());
        unresolved_a232b1d6 = unresolved_a232b1d6 + 0x01;
        storage_map_aq[var_b] = (storage_map_aq[var_b]) + 0x01;
        unresolved_7c33dff5 = 0x01 + unresolved_7c33dff5;
        require(storage_map_ap[var_b] > (storage_map_ap[var_b] + arg1), CustomError_7c8fb93c());
        require(0x03, CustomError_7c8fb93c());
        address var_b = ecrecover(keccak256(var_t), bytes1(arg5), arg3, arg4);
        require(!var_c);
        if (!address(var_b)) {
        }
        if (((var_o + 0xc0) > 0xffffffffffffffff) | ((var_o + 0xc0) < var_o)) {
            var_o = var_o + 0xc0;
            require(((var_o + 0xc0) > 0xffffffffffffffff) | ((var_o + 0xc0) < var_o), CustomError_7e9b9b28());
            require(!(address(unresolved_b031cca0)), CustomError_7e9b9b28());
        }
        require(0x20 > ret0.length);
        require(((var_o + 0x20) > 0xffffffffffffffff) | ((var_o + 0x20) < var_o));
        var_o = var_o + 0x20;
        require(((var_o + 0x20) - var_o) < 0x20);
        require(var_o.length < 0x1027e72f1f12813088000000, CustomError_3041bf56());
    }
    
    /// @custom:selector    0xcffe505d
    /// @custom:signature   Unresolved_cffe505d(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_cffe505d(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_n[var_a]));
    }
    
    /// @custom:selector    0x0b65092d
    /// @custom:signature   lpBalances(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function lpBalances(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_n[var_a];
    }
    
    /// @custom:selector    0xb34ff871
    /// @custom:signature   Unresolved_b34ff871(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_b34ff871(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(!bytes1(storage_map_n[var_a]));
        return 0;
        require((block.timestamp / 0x278d00) > storage_map_n[var_a]);
        return 0;
        return storage_map_n[var_a];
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
        require(bytes1(unresolved_1870daaa), CustomError_13db082f());
        uint256 var_b = arg0;
        require(!storage_map_o[var_b], CustomError_7becc13f());
        require(!(0x04 > (bytes1(storage_map_x[var_b]))), CustomError_7becc13f());
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(bytes1(storage_map_x[var_b]), CustomError_7becc13f());
        require(block.timestamp > (storage_map_w[var_b]), CustomError_6894d9f2());
        require(!arg2, CustomError_6894d9f2());
        var_b = address(msg.sender);
        require(!(bytes1(storage_map_o[var_b])), CustomError_6894d9f2());
        require(0 < arg2, CustomError_6894d9f2());
        uint256 var_e = 0;
        var_b = msg.sender;
        storage_map_o[var_b] = var_e - arg2;
        var_b = msg.sender;
        if (storage_map_o[var_b] > (storage_map_o[var_b] + arg2)) {
            var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            storage_map_o[var_b] = storage_map_o[var_b] + arg2;
            if (!arg1) {
            }
            require(storage_map_o[var_b] > (storage_map_o[var_b] + arg2), CustomError_19a2a9bd());
        }
    }
    
    /// @custom:selector    0xa230c524
    /// @custom:signature   isMember(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function isMember(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return !(!bytes1(storage_map_n[var_a]));
    }
    
    /// @custom:selector    0xc451b331
    /// @custom:signature   Unresolved_c451b331() public view returns (bytes memory)
    function Unresolved_c451b331() public view returns (bytes memory) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        if (!store_h) {
            if (((store_h >> 0x01) < 0x20) == (store_h)) {
                if (!store_h) {
                    if (0x01 == (store_h)) {
                        if (0 < (store_h >> 0x01)) {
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
    
    /// @custom:selector    0x84b0196e
    /// @custom:signature   eip712Domain() public view
    function eip712Domain() public view {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        require(0x4469726563744169724361707475726544414f00000000000000000000000013 == 0xff, CustomError_b3512b0c());
        require(!(bytes1(unresolved_251bc301r)), CustomError_b3512b0c());
        require(((unresolved_251bc301r >> 0x01) < 0x20) == (bytes1(unresolved_251bc301r)), CustomError_b3512b0c());
        require(!(bytes1(unresolved_251bc301r)), CustomError_b3512b0c());
        require(0x01 == (bytes1(unresolved_251bc301r)), CustomError_b3512b0c());
        require(0 < (unresolved_251bc301r >> 0x01), CustomError_b3512b0c());
        require(((var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f))) < var_d), CustomError_b3512b0c());
        uint248 var_d = var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f));
        require(0x3100000000000000000000000000000000000000000000000000000000000001 == 0xff, CustomError_b3512b0c());
        require(!(bytes1(unresolved_251bc301s)), CustomError_b3512b0c());
        require(((unresolved_251bc301s >> 0x01) < 0x20) == (bytes1(unresolved_251bc301s)), CustomError_b3512b0c());
        require(!(bytes1(unresolved_251bc301s)), CustomError_b3512b0c());
        require(0x01 == (bytes1(unresolved_251bc301s)), CustomError_b3512b0c());
        require(0 < (unresolved_251bc301s >> 0x01), CustomError_b3512b0c());
        require(((var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f))) < var_d), CustomError_b3512b0c());
        var_d = var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f));
        require(((var_d + 0x20) > 0xffffffffffffffff) | ((var_d + 0x20) < var_d), CustomError_b3512b0c());
        var_d = var_d + 0x20;
        require(((var_d + (uint248((0 - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((0 - var_d) + 0x1f))) < var_d), CustomError_b3512b0c());
        require(0x01 > 0x1f, CustomError_b3512b0c());
        require(((var_d + 0x40) > 0xffffffffffffffff) | ((var_d + 0x40) < var_d), CustomError_b3512b0c());
        require(0x13 > 0x1f, CustomError_b3512b0c());
    }
    
    /// @custom:selector    0x9f33d9cd
    /// @custom:signature   Unresolved_9f33d9cd() public view returns (bytes memory)
    function Unresolved_9f33d9cd() public view returns (bytes memory) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        if (!store_h) {
            if (((store_h >> 0x01) < 0x20) == (store_h)) {
                if (!store_h) {
                    if (0x01 == (store_h)) {
                        if (0 < (store_h >> 0x01)) {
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
    
    /// @custom:selector    0x46f3f3c7
    /// @custom:signature   Unresolved_46f3f3c7() public payable returns (uint256)
    function Unresolved_46f3f3c7() public payable returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        require(store_l == 0x02, CustomError_3ee5aeb5());
        store_l = 0x02;
        address var_b = address(this);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_70a08231(var_b); // staticcall
        require(!(0 > unresolved_58ba677f), CustomError_cbf261db());
        unresolved_58ba677f = 0;
        emit VaultSynced(0 - unresolved_58ba677f);
        store_l = 0x01;
        return ;
        require(0x20 > ret0.length);
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        uint256 var_c = var_c + 0x20;
        require(((var_c + 0x20) - var_c) < 0x20);
        require(!(var_c.length > unresolved_58ba677f), CustomError_cbf261db());
        unresolved_58ba677f = var_c.length;
        emit VaultSynced(var_c.length - unresolved_58ba677f);
        store_l = 0x01;
        return ;
    }
    
    /// @custom:selector    0x6bfffe9b
    /// @custom:signature   votesCast(uint256 arg0, address arg1) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    function votesCast(uint256 arg0, address arg1) public view returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x40);
        require(arg1 - (address(arg1)));
        var_a = address(arg1);
        return storage_map_n[var_a];
    }
    
    /// @custom:selector    0x83eb1b1a
    /// @custom:signature   Unresolved_83eb1b1a(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4) public payable returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    function Unresolved_83eb1b1a(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0xa0);
        require(arg4 - (bytes1(arg4)));
        require(bytes1(unresolved_1870daaa), CustomError_13db082f());
        require(!(bytes1(unresolved_326af75e)), CustomError_7c8fb93c());
        require(block.timestamp > arg1, CustomError_7c8fb93c());
        require(((var_h + 0xe0) > 0xffffffffffffffff) | ((var_h + 0xe0) < var_h), CustomError_7c8fb93c());
        uint256 var_h = var_h + 0xe0;
        require(0xb5fc8408ff9b2fafb249d39c4c198d4c906f0dec == address(this), CustomError_7c8fb93c());
        require(!(block.chainid == 0xa4b1), CustomError_7c8fb93c());
        require(!(address(unresolved_b031cca0)), CustomError_7c8fb93c());
        require(arg3 > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_7c8fb93c());
        require(!(0x04 > 0x03), CustomError_7c8fb93c());
        require(!0x03, CustomError_7c8fb93c());
        require(!(0 == (address(unresolved_b031cca0))), CustomError_7c8fb93c());
        unresolved_a232b1d6 = unresolved_a232b1d6 + 0x01;
        unresolved_251bc301m = arg0;
        require(arg0 > 0x0118, CustomError_7c8fb93c());
        unresolved_740146f6 = 0;
        emit Event_82aa4b03(arg0, unresolved_740146f6);
        return ;
        require(unresolved_251bc301t > (unresolved_251bc301t + 0x278d00), CustomError_7c8fb93c());
        require(!(block.timestamp < (unresolved_251bc301t + 0x278d00)), CustomError_7c8fb93c());
        require(!(unresolved_740146f6 < 0x03), CustomError_7c8fb93c());
        unresolved_1870daaa = (uint248(unresolved_1870daaa)) | 0x01;
        emit Event_4348cbc1(arg0);
        emit Event_82aa4b03(arg0, unresolved_740146f6);
        return ;
        emit Event_82aa4b03(arg0, unresolved_740146f6);
        return ;
        require(0x03, CustomError_7c8fb93c());
        address var_i = ecrecover(keccak256(var_p), bytes1(arg4), arg2, arg3);
        require(!var_s);
        if (!address(var_i)) {
        }
        if (((var_h + 0xc0) > 0xffffffffffffffff) | ((var_h + 0xc0) < var_h)) {
            var_h = var_h + 0xc0;
            require(((var_h + 0xc0) > 0xffffffffffffffff) | ((var_h + 0xc0) < var_h), CustomError_7e9b9b28());
            require(!(address(unresolved_b031cca0)), CustomError_7e9b9b28());
        }
    }
    
    /// @custom:selector    0x6612a4f0
    /// @custom:signature   remainingBudget(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function remainingBudget(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        require(storage_map_ac[var_a] - (storage_map_af[var_a]) > (storage_map_ac[var_a]));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return (storage_map_ac[var_a]) - (storage_map_af[var_a]);
    }
    
    /// @custom:selector    0xc6bf40f0
    /// @custom:signature   Unresolved_c6bf40f0(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_c6bf40f0(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        require(!storage_map_aj[var_a]);
        require(storage_map_aj[var_a] > (storage_map_aj[var_a] + 0x4f1a00));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return (storage_map_aj[var_a]) + 0x4f1a00;
        return block.timestamp;
    }
    
    /// @custom:selector    0xcd19ffc4
    /// @custom:signature   Unresolved_cd19ffc4() public payable returns (uint256)
    function Unresolved_cd19ffc4() public payable returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        require(bytes1(unresolved_1870daaa), CustomError_13db082f());
        address var_b = msg.sender;
        require(!(bytes1(storage_map_o[var_b])), CustomError_2818e888());
        var_b = msg.sender;
        require(!((block.timestamp / 0x278d00) > storage_map_o[var_b]), CustomError_d885735c());
        var_b = msg.sender;
        require(storage_map_o[var_b], CustomError_d885735c());
        var_b = address(msg.sender);
        storage_map_o[var_b] = block.timestamp / 0x278d00;
        storage_map_o[var_b] = 0x056bc75e2d63100000;
        emit LPClaimed(address(msg.sender), 0x056bc75e2d63100000);
        return ;
        storage_map_o[var_b] = 0;
        emit Event_ba500a6c(msg.sender, storage_map_o[var_b]);
        var_b = address(msg.sender);
        storage_map_o[var_b] = block.timestamp / 0x278d00;
        storage_map_o[var_b] = 0x056bc75e2d63100000;
        emit LPClaimed(address(msg.sender), 0x056bc75e2d63100000);
        return ;
    }
    
    /// @custom:selector    0xd97f06ff
    /// @custom:signature   Unresolved_d97f06ff() public payable returns (uint256)
    function Unresolved_d97f06ff() public payable returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).daiReserve(); // staticcall
        require(!0 < 0x1027e72f1f12813088000000);
        return 0;
        require(0x1027e72f1f12813088000000 > 0x1027e72f1f12813088000000);
        var_a = 0x1027e72f1f12813088000000;
        return 0x1027e72f1f12813088000000;
        require(0x20 > ret0.length);
        require(((var_d + 0x20) > 0xffffffffffffffff) | ((var_d + 0x20) < var_d));
        uint256 var_d = var_d + 0x20;
        require(((var_d + 0x20) - var_d) < 0x20);
        if (!var_d.length < 0x1027e72f1f12813088000000) {
            if ((0x1027e72f1f12813088000000 - var_d.length) > 0x1027e72f1f12813088000000) {
                return var_a - var_d.length;
                return 0;
            }
        }
    }
    
    /// @custom:selector    0x080df064
    /// @custom:signature   Unresolved_080df064(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, uint256 arg4) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["uint256", "bytes32", "int256"]
    function Unresolved_080df064(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, uint256 arg4) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0xa0);
        require(((var_j + 0x0120) > 0xffffffffffffffff) | ((var_j + 0x0120) < var_j));
        uint256 var_j = var_j + 0x0120;
        require(0xb5fc8408ff9b2fafb249d39c4c198d4c906f0dec == address(this));
        require(!block.chainid == 0xa4b1);
        return keccak256(var_q);
        require(((var_j + 0xc0) > 0xffffffffffffffff) | ((var_j + 0xc0) < var_j));
        return keccak256(var_q);
    }
    
    /// @custom:selector    0xeb71dff9
    /// @custom:signature   Unresolved_eb71dff9(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_eb71dff9(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        return !(!bytes1(storage_map_n[var_a]));
    }
    
    /// @custom:selector    0xf3cfed04
    /// @custom:signature   Unresolved_f3cfed04(uint256 arg0, uint256 arg1, uint256 arg2) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_f3cfed04(uint256 arg0, uint256 arg1, uint256 arg2) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(((var_h + 0xe0) > 0xffffffffffffffff) | ((var_h + 0xe0) < var_h));
        uint256 var_h = var_h + 0xe0;
        require(0xb5fc8408ff9b2fafb249d39c4c198d4c906f0dec == address(this));
        require(!block.chainid == 0xa4b1);
        return keccak256(var_o);
        require(((var_h + 0xc0) > 0xffffffffffffffff) | ((var_h + 0xc0) < var_h));
        return keccak256(var_o);
    }
    
    /// @custom:selector    0xf698da25
    /// @custom:signature   domainSeparator() public view returns (uint256)
    function domainSeparator() public view returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0);
        if (0xb5fc8408ff9b2fafb249d39c4c198d4c906f0dec == address(this)) {
            if (!block.chainid == 0xa4b1) {
                return 0x7df4420cc5bf0a13dd98107a9776549534d2ba27710e567ccaffc298cfe7a798;
                if (((var_g + 0xc0) > 0xffffffffffffffff) | ((var_g + 0xc0) < var_g)) {
                    return keccak256(var_k);
                }
            }
        }
    }
}