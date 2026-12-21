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
    uint256 public constant unresolved_62f41d70 = 7569750072384409670309653628254539715512629943860406264871818821070731026890;
    uint256 public constant unresolved_e124abed = 16;
    uint256 public constant unresolved_8b4df10d = 20;
    uint256 public constant INITIAL_MINT = 100000000000000000000000000000;
    uint256 public constant unresolved_6a694efc = 47618020715858965359498080271703458533099040547988494607447212864705105749001;
    uint256 public constant unresolved_8db497d4 = 1048576;
    uint256 public constant SLOPE = 1000000;
    uint256 public constant BASE_PRICE = 1000000000000;
    bytes public constant CLOCK_MODE = 0xBytes([109, 111, 100, 101, 61, 116, 105, 109, 101, 115, 116, 97, 109, 112]);
    uint256 public constant unresolved_753b9987 = 113201130029225092570365923451345756195970459491111667538494255318068511188820;
    uint256 public constant unresolved_45f33f8c = 54520038193912858986884742974284194416981934966220293665100371230685940741399;
    uint256 public constant RECIPIENT = 1086568980004455641464269116620421597666695832533;
    uint256 public constant unresolved_89bfb078 = 75923273019585860083469961983761503811083447409304783904954579962724599274797;
    bytes public constant URI = 0xBytes([105, 112, 102, 115, 58, 47, 47, 98, 97, 102, 121, 98, 101, 105, 101, 99, 112, 115, 109, 104, 114, 98, 114, 119, 55, 53, 120, 100, 50, 100, 105, 100, 51, 102, 104, 119, 112, 52, 121, 98, 103, 101, 116, 97, 104, 55, 108, 117, 51, 118, 51, 119, 121, 54, 118, 103, 114, 111, 103, 97, 114, 98, 113, 50, 108, 113]);
    uint256 public constant unresolved_9ac2f465 = 62340203533800419978911639915158258880192640766039081223720924491793579178835;
    uint256 public constant unresolved_e8302a3b = 98413728988199159329709652919724968910207384845305680256520179947008926729122;
    uint256 public constant cap = 1000000000000000000000000000000;
    uint256 public constant unresolved_2e0553f8 = 10813472514649445865609378761918019922867096105642139030108779845165239516508;
    uint256 public constant unresolved_68b4bf8a = 4;
    uint256 public constant unresolved_3a992ecb = 604800;
    uint256 public constant unresolved_35ad9c08 = 20;
    uint256 public constant MAX_SUPPLY = 1000000000000000000000000000000;
    uint256 public constant unresolved_a8f9e43d = 112883781583921638661728599526451439637763460242;
    uint256 public constant unresolved_ee7074a5 = 256;
    uint256 public constant unresolved_68cdbecb = 85782573183336635297391915635194432332296528244353268035511902016896550407684;
    uint256 public constant ARBITRUM_DAI = 1244916853298529880220974280737388995941582769569;
    uint256 public constant decimals = 18;
    
    mapping(bytes32 => bytes32) storage_map_u;
    uint256 public totalMinted;
    bytes32 store_ai;
    bytes32 store_ab;
    mapping(bytes32 => bytes32) storage_map_aj;
    uint256 public unresolved_57d0e873;
    bytes32 store_ah;
    address public pqVerifier;
    mapping(bytes32 => bytes32) storage_map_m;
    uint256 public unresolved_76fbefad;
    mapping(bytes32 => bytes32) storage_map_ak;
    uint256 public exitCount;
    mapping(bytes32 => bytes32) storage_map_t;
    uint256 public unresolved_6f7b9371;
    mapping(bytes32 => bytes32) storage_map_ae;
    uint256 public unresolved_b1c8fffb;
    mapping(bytes32 => bytes32) storage_map_v;
    bytes32 store_ac;
    mapping(bytes32 => bytes32) storage_map_k;
    bytes32 store_d;
    mapping(bytes32 => bytes32) storage_map_l;
    mapping(bytes32 => bytes32) storage_map_h;
    bytes32 store_al;
    bytes32 store_c;
    mapping(bytes32 => bytes32) storage_map_af;
    mapping(bytes32 => bytes32) storage_map_f;
    mapping(bytes32 => bytes32) storage_map_j;
    mapping(bytes32 => bytes32) storage_map_g;
    mapping(bytes32 => bytes32) storage_map_n;
    bytes32 store_a;
    uint256 public totalExited;
    bytes32 store_e;
    mapping(bytes32 => bytes32) storage_map_b;
    address public unresolved_4d4dc1c4;
    uint256 public totalSupply;
    mapping(bytes32 => bytes32) storage_map_o;
    bytes32 store_ag;
    mapping(bytes32 => bytes32) storage_map_ad;
    
    event DelegateVotesChanged(address, uint256, uint256);
    event Event_95626c8b();
    event Event_206a53fd();
    event Event_00536aa0();
    event TokensExitedAndBurned(address, uint256, uint256);
    event Approval(address, address, uint256);
    event Event_477742cd();
    error ERC20InvalidSender(address);
    event Event_6be0f68d();
    event TokensPurchased(address, uint256, uint256);
    event Event_aba2dbd7();
    event Transfer(address, address, uint256);
    event DelegateChanged(address, address, address);
    event Event_34d6806b();
    event Event_0ce284f3();
    event Event_d7e9c172();
    
    /// @custom:selector    0xc1d34b89
    /// @custom:signature   Unresolved_c1d34b89(address arg0, address arg1, uint208 arg2, uint256 arg3) public payable returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg2 ["uint208", "bytes26", "int208"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_c1d34b89(address arg0, address arg1, uint208 arg2, uint256 arg3) public payable returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x80);
        require(arg0 - (address(arg0)));
        require(arg1 - (address(arg1)));
        require(arg3 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        var_a = address(msg.sender);
        require(storage_map_b[var_a] + 0x01, CustomError_40a8c7d2());
        require(!(address(arg0)), CustomError_40a8c7d2());
        require(!(address(arg1)), CustomError_40a8c7d2());
        var_a = address(arg0);
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_40a8c7d2());
        uint256 var_c = var_c + 0x80;
        require(var_c.length, CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(arg0))), CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(arg0))), CustomError_40a8c7d2());
        require(!(address(var_i) == (address(arg0))), CustomError_40a8c7d2());
        store_c = 0;
        store_d = 0;
        store_e = 0;
        require(!(!address(arg0)), CustomError_e450d38c());
        var_a = address(arg0);
        require(storage_map_b[var_a] < arg2, CustomError_e450d38c());
        var_a = 0xe450d38c00000000000000000000000000000000000000000000000000000000;
        var_a = address(arg0);
        storage_map_b[var_a] = storage_map_b[var_a] - arg2;
        require(address(arg1), CustomError_6dfcc650());
        var_a = address(arg1);
        storage_map_b[var_a] = storage_map_b[var_a] + arg2;
        emit Transfer(address(arg0), address(arg1), arg2);
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg1)), CustomError_6dfcc650());
        var_a = address(arg1);
        require(!(address(storage_map_b[var_a]) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(arg2, CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        require(arg2 > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(arg2)) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(uint48(var_c.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_c.length) - (uint48(block.timestamp)));
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a]);
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg2) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_i), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg2)));
        require(address(storage_map_b[var_a]));
        require(arg3 > 0xffffffffffffffff);
        require(((var_c + (uint248((0x20 + (0x1f + (arg3))) + 0x1f))) > 0xffffffffffffffff) | ((var_c + (uint248((0x20 + (0x1f + (arg3))) + 0x1f))) < var_c));
        var_c = var_c + (uint248((0x20 + (0x1f + (arg3))) + 0x1f));
        require(!address(arg1).code.length);
        store_a = 0x01;
        return 0x01;
        address var_p = address(msg.sender);
        (bool success, bytes memory ret0) = address(arg1).Unresolved_88a7ca5c(var_p); // call
        require(!ret0.length);
        require(!var_v);
        require(0x775835a400000000000000000000000000000000000000000000000000000000, CustomError_9d998bb5());
        store_a = 0x01;
        return 0x01;
        if (0x20 > ret0.length) {
        }
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(!(storage_map_b[var_a] < 0x010000000000000000), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!(storage_map_b[var_a] < storage_map_b[var_a]), CustomError_1cb15d26());
        require(0, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_9e79f854());
        require(totalSupply > (totalSupply + arg2), CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(!var_c.length, CustomError_40a8c7d2());
        var_a = 0x96c6fd1e00000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a] < arg2, CustomError_fb8f41b2());
        var_a = 0xfb8f41b200000000000000000000000000000000000000000000000000000000;
        require(!(address(arg0)), CustomError_94280d62());
        require(!(address(msg.sender)), CustomError_94280d62());
    }
    
    /// @custom:selector    0xd505accf
    /// @custom:signature   permit(address arg0, address arg1, uint256 arg2, uint256 arg3, uint8 arg4, bytes32 arg5, bytes32 arg6) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    /// @param              arg6 ["uint256", "bytes32", "int256"]
    function permit(address arg0, address arg1, uint256 arg2, uint256 arg3, uint8 arg4, bytes32 arg5, bytes32 arg6) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0xe0);
        require(arg0 - (address(arg0)));
        require(arg1 - (address(arg1)));
        require(bytes1(arg4) - arg4);
        require(block.timestamp > arg3, CustomError_4b800e46());
        address var_a = address(arg0);
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(((var_j + 0xe0) > 0xffffffffffffffff) | ((var_j + 0xe0) < var_j), CustomError_4b800e46());
        uint256 var_j = var_j + 0xe0;
        require(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8 == address(this), CustomError_4b800e46());
        require(!(block.chainid == 0xa4b1), CustomError_4b800e46());
        require(arg6 > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_4b800e46());
        require(!(0x04 > 0x03), CustomError_4b800e46());
        require(0x03, CustomError_4b800e46());
        require(0 - (address(arg0)), CustomError_4b800e46());
        require(!(address(arg0)), CustomError_94280d62());
        require(!(address(arg1)), CustomError_94280d62());
        var_a = address(arg1);
        address var_b = keccak256(var_a);
        storage_map_b[var_a] = arg2;
        emit Approval(address(arg0), address(arg1), arg2);
        require(!(0x04 > 0x03), CustomError_f645eedf());
        require(0x02, CustomError_f645eedf());
        require(!(0x04 > 0x03), CustomError_fce698f7());
        require(0x01, CustomError_fce698f7());
        require(!(0x04 > 0x03), CustomError_d78bce0c());
        require(0x03 == 0x03, CustomError_d78bce0c());
        address var_a = ecrecover(keccak256(var_q), bytes1(arg4), arg5, arg6);
        require(!var_b);
        if (!address(var_a)) {
        }
        if (((var_j + 0xc0) > 0xffffffffffffffff) | ((var_j + 0xc0) < var_j)) {
            var_j = var_j + 0xc0;
            require(((var_j + 0xc0) > 0xffffffffffffffff) | ((var_j + 0xc0) < var_j), CustomError_62791302());
        }
    }
    
    /// @custom:selector    0x43e0c813
    /// @custom:signature   Unresolved_43e0c813(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_43e0c813(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        if (!storage_map_b[var_a]) {
            require(!storage_map_b[var_a]);
            return 0;
            var_a = address(arg0);
            require(!0x01 << (bytes1(storage_map_j[var_a])));
            require(!storage_map_b[var_a]);
            require(!0x01 << (bytes1(storage_map_j[var_a])));
            return !(!0x0100 > 0);
            return !(!((0x01 << (bytes1(storage_map_j[var_a]))) >> 0x02) > 0);
            var_a = address(arg0);
            require(!((0x01 << (bytes1(storage_map_j[var_a]))) >> 0x02) < 0x0100);
            require(storage_map_k[var_a] < (0x01 << (bytes1(storage_map_j[var_a]))));
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require((0x01 << (bytes1(storage_map_j[var_a]))) - (storage_map_k[var_a]) > (0x01 << (bytes1(storage_map_j[var_a]))));
            require(!0);
        }
        require(!0);
        return 0;
    }
    
    /// @custom:selector    0xc80f6ba3
    /// @custom:signature   Unresolved_c80f6ba3(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_c80f6ba3(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0x6bf6d4f6
    /// @custom:signature   Unresolved_6bf6d4f6(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_6bf6d4f6(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0xc3cda520
    /// @custom:signature   delegateBySig(address arg0, uint256 arg1, uint256 arg2, uint8 arg3, bytes32 arg4, bytes32 arg5) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg4 ["uint256", "bytes32", "int256"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function delegateBySig(address arg0, uint256 arg1, uint256 arg2, uint8 arg3, bytes32 arg4, bytes32 arg5) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0xc0);
        require(arg0 - (address(arg0)));
        require(bytes1(arg3) - arg3);
        require(block.timestamp > arg2, CustomError_752d88c0());
        require(((var_f + 0xa0) > 0xffffffffffffffff) | ((var_f + 0xa0) < var_f), CustomError_752d88c0());
        uint256 var_f = var_f + 0xa0;
        require(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8 == address(this), CustomError_752d88c0());
        require(!(block.chainid == 0xa4b1), CustomError_752d88c0());
        require(arg5 > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_752d88c0());
        require(!(0x04 > 0x03), CustomError_752d88c0());
        require(0x03, CustomError_752d88c0());
        uint256 var_g = 0;
        storage_map_l[var_g] = storage_map_l[var_g] + 0x01;
        require(arg1 - storage_map_l[var_g], CustomError_752d88c0());
        var_g = 0x752d88c000000000000000000000000000000000000000000000000000000000;
        var_g = 0;
        storage_map_l[var_g] = (address(arg0)) | (uint96(storage_map_l[var_g]));
        emit DelegateChanged(0, address(storage_map_l[var_g]), address(arg0));
        var_g = 0;
        require(!(address(arg0) == (address(storage_map_l[var_g]))), CustomError_6dfcc650());
        require(storage_map_l[var_g], CustomError_6dfcc650());
        require(address(storage_map_l[var_g]), CustomError_6dfcc650());
        var_g = address(storage_map_l[var_g]);
        var_m = 0x09;
        require(storage_map_l[var_g] > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_g = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_l[var_g], CustomError_2520601d());
        require((storage_map_l[var_g] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_l[var_g], CustomError_2520601d());
        var_g = keccak256(var_g);
        require(uint208(storage_map_m[keccak256(var_g) + storage_map_l[var_g]] >> 0x30) - (uint208(storage_map_l[var_g])) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_g = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_l[var_g], CustomError_2520601d());
        require((storage_map_l[var_g] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_l[var_g], CustomError_2520601d());
        require(((var_f + 0x40) > 0xffffffffffffffff) | ((var_f + 0x40) < var_f), CustomError_2520601d());
        var_g = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_f = var_f + 0x40;
        require(uint48(var_f.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_g = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_f.length) - (uint48(block.timestamp)), CustomError_f645eedf());
        require((storage_map_l[var_g] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_l[var_g], CustomError_f645eedf());
        var_g = keccak256(var_g);
        storage_map_n[var_g] = (uint48(storage_map_n[var_g])) | (uint208((storage_map_m[keccak256(var_g) + storage_map_l[var_g]] >> 0x30) - (storage_map_l[var_g]) << 0x30));
        emit DelegateVotesChanged(address(storage_map_l[var_g]), uint208(var_l), uint208((storage_map_o[keccak256(var_g) + storage_map_l[var_g]] >> 0x30) - (storage_map_l[var_g])));
        require(address(arg0), CustomError_f645eedf());
        require(((var_f + 0x40) > 0xffffffffffffffff) | ((var_f + 0x40) < var_f), CustomError_f645eedf());
        var_g = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_l[var_g] < 0x010000000000000000), CustomError_f645eedf());
        var_g = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_l[var_g] = storage_map_l[var_g] + 0x01;
        require(!(storage_map_l[var_g] < storage_map_l[var_g]), CustomError_f645eedf());
        require(0, CustomError_f645eedf());
        require(!(0x04 > 0x03), CustomError_f645eedf());
        require(0x02, CustomError_f645eedf());
        require(!(0x04 > 0x03), CustomError_fce698f7());
        require(0x01, CustomError_fce698f7());
        require(!(0x04 > 0x03), CustomError_d78bce0c());
        require(0x03 == 0x03, CustomError_d78bce0c());
        address var_g = ecrecover(keccak256(var_r), bytes1(arg3), arg4, arg5);
        require(!var_m);
        if (!address(var_g)) {
        }
    }
    
    /// @custom:selector    0x2e31deba
    /// @custom:signature   quoteExit(uint256 arg0) public payable returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function quoteExit(uint256 arg0) public payable returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0);
        require(arg0 > totalSupply);
        return abi.encodePacked(0, 0);
        require((totalSupply - arg0) > totalSupply);
        require((totalSupply - arg0) > ((totalSupply - arg0) + totalSupply));
        require(((0x0f4240 * ((totalSupply - arg0) + totalSupply)) / 0x0f4240) - ((totalSupply - arg0) + totalSupply));
        require(0x193e5939a08ce9dbd480000000 > (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply))));
        require(arg0 | (((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / arg0) == (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))));
        address var_e = address(this);
        (bool success, bytes memory ret0) = address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).balanceOf(var_e); // staticcall
        return abi.encodePacked(!(((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / 0x01812f9cf7920e2b66973e2000000000) > 0), (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / 0x01812f9cf7920e2b66973e2000000000);
        require(0x20 > ret0.length);
        require(((var_f + 0x20) > 0xffffffffffffffff) | ((var_f + 0x20) < var_f));
        uint256 var_f = var_f + 0x20;
        require(((var_f + 0x20) - var_f) < 0x20);
        return abi.encodePacked(!(((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / 0x01812f9cf7920e2b66973e2000000000) > var_f.length), (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / 0x01812f9cf7920e2b66973e2000000000);
        require(!arg0);
        return abi.encodePacked(0, 0);
    }
    
    /// @custom:selector    0x3177029f
    /// @custom:signature   approveAndCall(address arg0, uint256 arg1) public payable returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function approveAndCall(address arg0, uint256 arg1) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        require(!address(msg.sender));
        require(!address(arg0));
        var_a = address(arg0);
        storage_map_b[var_a] = arg1;
        emit Approval(address(msg.sender), address(arg0), arg1);
        require(((var_d + 0x20) > 0xffffffffffffffff) | ((var_d + 0x20) < var_d));
        uint256 var_d = var_d + 0x20;
        require(!address(arg0).code.length);
        store_a = 0x01;
        return 0x01;
        address var_g = address(msg.sender);
        (bool success, bytes memory ret0) = address(arg0).Unresolved_7b04a2d0(var_g); // call
        require(!ret0.length);
        require(!var_l);
        require(ret0.length > 0xffffffffffffffff, CustomError_ebe31664());
        require(((var_d + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f))) < var_d), CustomError_ebe31664());
        var_d = var_d + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f));
        require(!var_d.length, CustomError_ebe31664());
        require(0x84fb5d3000000000000000000000000000000000000000000000000000000000, CustomError_9d998bb5());
        store_a = 0x01;
        return 0x01;
        if (0x20 > ret0.length) {
        }
    }
    
    /// @custom:selector    0x587cde1e
    /// @custom:signature   delegates(address arg0) public view returns (address)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function delegates(address arg0) public view returns (address) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return address(storage_map_b[var_a]);
    }
    
    /// @custom:selector    0xbf983744
    /// @custom:signature   Unresolved_bf983744(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_bf983744(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return bytes1(storage_map_b[var_a]);
    }
    
    /// @custom:selector    0xffb6455e
    /// @custom:signature   Unresolved_ffb6455e(address arg0, uint256 arg1, uint256 arg2) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_ffb6455e(address arg0, uint256 arg1, uint256 arg2) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k));
        return keccak256(var_n);
    }
    
    /// @custom:selector    0x1296ee62
    /// @custom:signature   Unresolved_1296ee62(address arg0, uint208 arg1) public payable returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint208", "bytes26", "int208"]
    function Unresolved_1296ee62(address arg0, uint208 arg1) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        require(!(address(msg.sender)), CustomError_40a8c7d2());
        require(!(address(arg0)), CustomError_40a8c7d2());
        address var_a = address(msg.sender);
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_40a8c7d2());
        uint256 var_c = var_c + 0x80;
        require(var_c.length, CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(msg.sender))), CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(msg.sender))), CustomError_40a8c7d2());
        require(!(address(var_i) == (address(msg.sender))), CustomError_40a8c7d2());
        store_c = 0;
        store_d = 0;
        store_e = 0;
        require(!(!address(msg.sender)), CustomError_e450d38c());
        var_a = address(msg.sender);
        require(storage_map_b[var_a] < arg1, CustomError_e450d38c());
        var_a = 0xe450d38c00000000000000000000000000000000000000000000000000000000;
        var_a = address(msg.sender);
        storage_map_b[var_a] = storage_map_b[var_a] - arg1;
        require(address(arg0), CustomError_6dfcc650());
        var_a = address(arg0);
        storage_map_b[var_a] = storage_map_b[var_a] + arg1;
        emit Transfer(address(msg.sender), address(arg0), arg1);
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        var_a = address(arg0);
        require(!(address(storage_map_b[var_a]) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(arg1, CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        require(arg1 > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(arg1)) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(uint48(var_c.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_c.length) - (uint48(block.timestamp)));
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a]);
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg1) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_i), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg1)));
        require(address(storage_map_b[var_a]));
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        var_c = var_c + 0x20;
        require(!address(arg0).code.length);
        store_a = 0x01;
        return 0x01;
        address var_p = address(msg.sender);
        (bool success, bytes memory ret0) = address(arg0).Unresolved_88a7ca5c(var_p); // call
        require(!ret0.length);
        require(!var_v);
        require(ret0.length > 0xffffffffffffffff, CustomError_d8f681e6());
        require(((var_c + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f))) > 0xffffffffffffffff) | ((var_c + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f))) < var_c), CustomError_d8f681e6());
        var_c = var_c + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f));
        require(!var_c.length, CustomError_d8f681e6());
        require(0x775835a400000000000000000000000000000000000000000000000000000000, CustomError_9d998bb5());
        store_a = 0x01;
        return 0x01;
        if (0x20 > ret0.length) {
        }
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(!(storage_map_b[var_a] < 0x010000000000000000), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!(storage_map_b[var_a] < storage_map_b[var_a]), CustomError_1cb15d26());
        require(0, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_9e79f854());
        require(totalSupply > (totalSupply + arg1), CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(!var_c.length, CustomError_40a8c7d2());
    }
    
    /// @custom:selector    0xc3893d54
    /// @custom:signature   Unresolved_c3893d54(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_c3893d54(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(msg.sender - (address(pqVerifier)), CustomError_ad185d94());
        require(!(address(arg0)), CustomError_bd3ccc94());
        require(address(arg0) == (address(pqVerifier)), CustomError_bd3ccc94());
        require(address(unresolved_4d4dc1c4), CustomError_bd3ccc94());
        unresolved_4d4dc1c4 = (address(arg0)) | (uint96(unresolved_4d4dc1c4));
        unresolved_b1c8fffb = block.timestamp + 0x093a80;
        emit Event_34d6806b(address(pqVerifier), address(arg0), unresolved_b1c8fffb);
    }
    
    /// @custom:selector    0x2fc5cbf6
    /// @custom:signature   Unresolved_2fc5cbf6(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_2fc5cbf6(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(((var_i + 0xc0) > 0xffffffffffffffff) | ((var_i + 0xc0) < var_i));
        return keccak256(var_l);
    }
    
    /// @custom:selector    0xa933e691
    /// @custom:signature   Unresolved_a933e691(uint256 arg0, bool arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function Unresolved_a933e691(uint256 arg0, bool arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x60);
        require(bytes1(arg1) - arg1);
        require(arg2 > 0xffffffffffffffff);
        address var_a = msg.sender;
        require(!(bytes1(storage_map_b[var_a])), CustomError_118f6218());
        var_a = address(msg.sender);
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        require(!(storage_map_t[var_a] < (0x01 << (bytes1(storage_map_u[var_a])))), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        var_a = address(msg.sender);
        require((uint32(storage_map_u[var_a] >> 0x08) + 0x01) > 0xffffffff, CustomError_118f6218());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a];
        storage_map_u[var_a] = (uint248(storage_map_u[var_a])) | (bytes1(storage_map_b[var_a]));
        storage_map_u[var_a] = (uint224(storage_map_u[var_a])) | (uint32(((storage_map_u[var_a] >> 0x08) + 0x01) << 0x08));
        storage_map_t[var_a] = 0;
        storage_map_v[var_a] = uint248(storage_map_v[var_a]);
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_aba2dbd7(address(msg.sender), storage_map_b[var_a], 0x01 << (bytes1(storage_map_b[var_a])));
        require(!((arg2 + 0x80) < (0x01 << (bytes1(storage_map_b[var_a])))), CustomError_118f6218());
        var_a = 0x118f621800000000000000000000000000000000000000000000000000000000;
        require(arg2 + (arg2 + 0xa0) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0xa0) - (bytes1(storage_map_b[var_a])), CustomError_598862d1());
        var_a = uint32((storage_map_u[var_a] >> 0x08) + 0x01);
        var_a = (arg2 + 0x80) >> 0x08;
        require(storage_map_b[var_a] & (0x01 << (bytes1(arg2 + 0x80))), CustomError_a7a77970());
        require(arg2 + (arg2) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0x20) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0x40) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0xa0) > 0xffffffffffffffff);
        require(arg2 + (arg2) > 0x07ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
    }
    
    /// @custom:selector    0x01ffc9a7
    /// @custom:signature   supportsInterface(bytes4 arg0) public pure returns (bool)
    /// @param              arg0 ["uint32", "bytes4", "int32"]
    function supportsInterface(bytes4 arg0) public pure returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(uint32(arg0) - arg0);
        require(!(uint32(arg0)) == 0x36372b0700000000000000000000000000000000000000000000000000000000);
        require(!(uint32(arg0)) == 0x36372b0700000000000000000000000000000000000000000000000000000000);
        require(!(uint32(arg0)) == 0x36372b0700000000000000000000000000000000000000000000000000000000);
        require(!(uint32(arg0)) == 0x36372b0700000000000000000000000000000000000000000000000000000000);
        require(!(uint32(arg0)) == 0x36372b0700000000000000000000000000000000000000000000000000000000);
        require(!(uint32(arg0)) == 0x36372b0700000000000000000000000000000000000000000000000000000000);
        require(!(uint32(arg0)) == 0x36372b0700000000000000000000000000000000000000000000000000000000);
        return !(!(uint32(arg0)) == 0x36372b0700000000000000000000000000000000000000000000000000000000);
        return !(!(uint32(arg0)) == 0x01ffc9a700000000000000000000000000000000000000000000000000000000);
    }
    
    /// @custom:selector    0x92409be9
    /// @custom:signature   Unresolved_92409be9(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function Unresolved_92409be9(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 > 0xffffffffffffffff);
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        address var_a = address(msg.sender);
        require(((var_j + 0xe0) > 0xffffffffffffffff) | ((var_j + 0xe0) < var_j), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        require(!(storage_map_t[var_a] < (0x01 << (bytes1(storage_map_u[var_a])))), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        var_a = address(msg.sender);
        require((uint32(storage_map_u[var_a] >> 0x08) + 0x01) > 0xffffffff, CustomError_118f6218());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a];
        storage_map_u[var_a] = (uint248(storage_map_u[var_a])) | (bytes1(storage_map_b[var_a]));
        storage_map_u[var_a] = (uint224(storage_map_u[var_a])) | (uint32(((storage_map_u[var_a] >> 0x08) + 0x01) << 0x08));
        storage_map_t[var_a] = 0;
        storage_map_v[var_a] = uint248(storage_map_v[var_a]);
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_aba2dbd7(address(msg.sender), storage_map_b[var_a], 0x01 << (bytes1(storage_map_b[var_a])));
        require(!((arg1 + 0x80) < (0x01 << (bytes1(storage_map_b[var_a])))), CustomError_118f6218());
        var_a = 0x118f621800000000000000000000000000000000000000000000000000000000;
        require(arg1 + (arg1 + 0xa0) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0xa0) - (bytes1(storage_map_b[var_a])), CustomError_598862d1());
        var_a = uint32((storage_map_u[var_a] >> 0x08) + 0x01);
        var_a = (arg1 + 0x80) >> 0x08;
        require(storage_map_b[var_a] & (0x01 << (bytes1(arg1 + 0x80))), CustomError_a7a77970());
        require(arg1 + (arg1) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0x20) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0x40) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0xa0) > 0xffffffffffffffff);
        require(arg1 + (arg1) > 0x07ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
    }
    
    /// @custom:selector    0x5c6b95b6
    /// @custom:signature   Unresolved_5c6b95b6(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_5c6b95b6(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return !(!bytes1(storage_map_b[var_a]));
    }
    
    /// @custom:selector    0x79cc6790
    /// @custom:signature   Unresolved_79cc6790(address arg0, uint208 arg1) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint208", "bytes26", "int208"]
    function Unresolved_79cc6790(address arg0, uint208 arg1) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        var_a = address(msg.sender);
        require(storage_map_b[var_a] + 0x01, CustomError_40a8c7d2());
        require(!(address(arg0)), CustomError_40a8c7d2());
        var_a = address(arg0);
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_40a8c7d2());
        uint256 var_c = var_c + 0x80;
        require(var_c.length, CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(arg0))), CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(arg0))), CustomError_40a8c7d2());
        require(!(address(var_i) == (address(arg0))), CustomError_40a8c7d2());
        store_c = 0;
        store_d = 0;
        store_e = 0;
        require(!(!address(arg0)), CustomError_e450d38c());
        var_a = address(arg0);
        require(storage_map_b[var_a] < arg1, CustomError_e450d38c());
        var_a = 0xe450d38c00000000000000000000000000000000000000000000000000000000;
        var_a = address(arg0);
        storage_map_b[var_a] = storage_map_b[var_a] - arg1;
        require(0, CustomError_6dfcc650());
        var_a = 0;
        storage_map_b[var_a] = storage_map_b[var_a] + arg1;
        emit Transfer(address(arg0), 0, arg1);
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!0, CustomError_6dfcc650());
        var_a = 0;
        require(!(address(storage_map_b[var_a]) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(arg1, CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        require(arg1 > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(arg1)) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(uint48(var_c.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_c.length) - (uint48(block.timestamp)), CustomError_1cb15d26());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_1cb15d26());
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg1) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_i), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg1)));
        require(address(storage_map_b[var_a]), CustomError_1cb15d26());
        unresolved_76fbefad = unresolved_76fbefad + arg1;
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(!(storage_map_b[var_a] < 0x010000000000000000), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!(storage_map_b[var_a] < storage_map_b[var_a]), CustomError_1cb15d26());
        require(0, CustomError_1cb15d26());
        unresolved_76fbefad = unresolved_76fbefad + arg1;
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_9e79f854());
        require(totalSupply > (totalSupply + arg1), CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(!var_c.length, CustomError_40a8c7d2());
        var_a = 0x96c6fd1e00000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a] < arg1, CustomError_fb8f41b2());
        var_a = 0xfb8f41b200000000000000000000000000000000000000000000000000000000;
        require(!(address(arg0)), CustomError_94280d62());
        require(!(address(msg.sender)), CustomError_94280d62());
    }
    
    /// @custom:selector    0xc26ec1c9
    /// @custom:signature   Unresolved_c26ec1c9(address arg0, uint256 arg1, uint256 arg2, uint256 arg3) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_c26ec1c9(address arg0, uint256 arg1, uint256 arg2, uint256 arg3) public view returns (bool) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x80);
        require(arg0 - (address(arg0)));
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        require(!address(arg0));
        require(!address(pqVerifier));
        address var_a = address(arg0);
        require(!storage_map_b[var_a]);
        require(arg2 == 0x41);
        require(!(arg3) == 0x41);
        var_a = address(arg0);
        require(((var_i + (uint248((((var_i + 0x20) + 0xa0) - var_i) + 0x1f))) > 0xffffffffffffffff) | ((var_i + (uint248((((var_i + 0x20) + 0xa0) - var_i) + 0x1f))) < var_i));
        uint248 var_i = var_i + (uint248((((var_i + 0x20) + 0xa0) - var_i) + 0x1f));
        require(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8 == address(this));
        require(!block.chainid == 0xa4b1);
        require(arg2 > 0xffffffffffffffff);
        require(((var_i + 0xc0) > 0xffffffffffffffff) | ((var_i + 0xc0) < var_i));
        require(arg2 > 0xffffffffffffffff);
        return 0;
        return 0;
        return 0;
        return 0;
    }
    
    /// @custom:selector    0x88a7ca5c
    /// @custom:signature   Unresolved_88a7ca5c(address arg0, address arg1, uint256 arg2, uint256 arg3) public pure returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_88a7ca5c(address arg0, address arg1, uint256 arg2, uint256 arg3) public pure returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x80);
        require(arg0 - (address(arg0)));
        require(arg1 - (address(arg1)));
        require(arg3 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        return 0x88a7ca5c00000000000000000000000000000000000000000000000000000000;
    }
    
    /// @custom:selector    0xb0a49615
    /// @custom:signature   Unresolved_b0a49615() public payable
    function Unresolved_b0a49615() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_a = msg.sender;
        require(bytes1(storage_map_b[var_a]), CustomError_9fcada72());
        var_a = msg.sender;
        require(!storage_map_b[var_a], CustomError_549a599d());
        require(!((0x01 << (bytes1(storage_map_j[var_a]))) > (storage_map_t[var_a])), CustomError_549a599d());
        var_a = msg.sender;
        require(!storage_map_b[var_a], CustomError_549a599d());
        var_a = msg.sender;
        storage_map_b[var_a] = 0x01 | (uint248(storage_map_b[var_a]));
        emit Event_d7e9c172(msg.sender, storage_map_b[var_a]);
        var_a = 0x549a599d00000000000000000000000000000000000000000000000000000000;
        require(!((0x01 << (bytes1(storage_map_j[var_a]))) > (storage_map_t[var_a])), CustomError_549a599d());
        var_a = msg.sender;
        storage_map_b[var_a] = 0x01 | (uint248(storage_map_b[var_a]));
        emit Event_d7e9c172(msg.sender, storage_map_b[var_a]);
    }
    
    /// @custom:selector    0x44352f91
    /// @custom:signature   Unresolved_44352f91(uint256 arg0, bool arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function Unresolved_44352f91(uint256 arg0, bool arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x60);
        require(bytes1(arg1) - arg1);
        require(arg2 > 0xffffffffffffffff);
        address var_a = msg.sender;
        require(!(bytes1(storage_map_b[var_a])), CustomError_118f6218());
        var_a = address(msg.sender);
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        require(!(storage_map_t[var_a] < (0x01 << (bytes1(storage_map_u[var_a])))), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        var_a = address(msg.sender);
        require((uint32(storage_map_u[var_a] >> 0x08) + 0x01) > 0xffffffff, CustomError_118f6218());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a];
        storage_map_u[var_a] = (uint248(storage_map_u[var_a])) | (bytes1(storage_map_b[var_a]));
        storage_map_u[var_a] = (uint224(storage_map_u[var_a])) | (uint32(((storage_map_u[var_a] >> 0x08) + 0x01) << 0x08));
        storage_map_t[var_a] = 0;
        storage_map_v[var_a] = uint248(storage_map_v[var_a]);
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_aba2dbd7(address(msg.sender), storage_map_b[var_a], 0x01 << (bytes1(storage_map_b[var_a])));
        require(!((arg2 + 0x80) < (0x01 << (bytes1(storage_map_b[var_a])))), CustomError_118f6218());
        var_a = 0x118f621800000000000000000000000000000000000000000000000000000000;
        require(arg2 + (arg2 + 0xa0) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0xa0) - (bytes1(storage_map_b[var_a])), CustomError_598862d1());
        var_a = uint32((storage_map_u[var_a] >> 0x08) + 0x01);
        var_a = (arg2 + 0x80) >> 0x08;
        require(storage_map_b[var_a] & (0x01 << (bytes1(arg2 + 0x80))), CustomError_a7a77970());
        require(arg2 + (arg2) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0x20) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0x40) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0xa0) > 0xffffffffffffffff);
        require(arg2 + (arg2) > 0x07ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
    }
    
    /// @custom:selector    0xd000a016
    /// @custom:signature   Unresolved_d000a016(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_d000a016(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(!storage_map_b[var_a]);
        require(!0x01 << (bytes1(storage_map_j[var_a])));
        return 0;
        var_a = address(arg0);
        require(storage_map_k[var_a] < (0x01 << (bytes1(storage_map_j[var_a]))));
        return 0;
        require((0x01 << (bytes1(storage_map_j[var_a]))) - (storage_map_k[var_a]) > (0x01 << (bytes1(storage_map_j[var_a]))));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return (0x01 << (bytes1(storage_map_j[var_a]))) - (storage_map_k[var_a]);
        require(!0);
        var_a = address(arg0);
        require(storage_map_k[var_a] < 0);
        return 0;
        return 0;
    }
    
    /// @custom:selector    0x4f9b281e
    /// @custom:signature   Unresolved_4f9b281e() public payable
    function Unresolved_4f9b281e() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(msg.sender - (address(pqVerifier)), CustomError_ad185d94());
        require(!(address(unresolved_4d4dc1c4)), CustomError_c94d2e61());
        unresolved_4d4dc1c4 = uint96(unresolved_4d4dc1c4);
        unresolved_b1c8fffb = 0;
        emit Event_6be0f68d(address(pqVerifier), address(unresolved_4d4dc1c4));
    }
    
    /// @custom:selector    0xc1d587db
    /// @custom:signature   Unresolved_c1d587db(address arg0, uint256 arg1, bool arg2) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["bool", "uint8", "bytes1", "int8"]
    function Unresolved_c1d587db(address arg0, uint256 arg1, bool arg2) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(bytes1(arg2) - arg2);
        address var_a = address(arg0);
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k));
        return keccak256(var_n);
    }
    
    /// @custom:selector    0xf7ebe1d0
    /// @custom:signature   Unresolved_f7ebe1d0(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_f7ebe1d0(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0x27604ded
    /// @custom:signature   Unresolved_27604ded(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_27604ded(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0x4c65bf1a
    /// @custom:signature   Unresolved_4c65bf1a(address arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_4c65bf1a(address arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x80);
        require(arg0 - (address(arg0)));
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        require(!(address(arg0)), CustomError_f0ad0d09());
        require(!(address(pqVerifier)), CustomError_f0ad0d09());
        address var_a = address(arg0);
        require(!storage_map_b[var_a], CustomError_f0ad0d09());
        var_a = address(arg0);
        var_b = 0x1f;
        require(storage_map_b[var_a] == 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_f0ad0d09());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = 0x01 + storage_map_b[var_a];
        require(((var_j + (uint248((((var_j + 0x20) + 0xa0) - var_j) + 0x1f))) > 0xffffffffffffffff) | ((var_j + (uint248((((var_j + 0x20) + 0xa0) - var_j) + 0x1f))) < var_j), CustomError_f0ad0d09());
        uint248 var_j = var_j + (uint248((((var_j + 0x20) + 0xa0) - var_j) + 0x1f));
        require(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8 == address(this), CustomError_f0ad0d09());
        require(!(block.chainid == 0xa4b1), CustomError_f0ad0d09());
        require(0x41 - (arg2), CustomError_f0ad0d09());
        require(((arg2 + 0x20) + 0x20) > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_f0ad0d09());
        address var_a = ecrecover(keccak256(var_o), bytes1((arg2 + 0x20) + 0x40), (arg2 + 0x20), ((arg2 + 0x20) + 0x20));
        require(!var_b);
        require(!(address(var_a)), CustomError_5cd5d233());
        require(address(var_a) - (address(arg0)), CustomError_5cd5d233());
        require(((var_j + 0xc0) > 0xffffffffffffffff) | ((var_j + 0xc0) < var_j), CustomError_f0ad0d09());
        require(0x41 - (arg2), CustomError_f0ad0d09());
        require(((arg2 + 0x20) + 0x20) > 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, CustomError_f0ad0d09());
        address var_a = ecrecover(keccak256(var_o), bytes1((arg2 + 0x20) + 0x40), (arg2 + 0x20), ((arg2 + 0x20) + 0x20));
        require(!var_b);
        require(!(address(var_a)), CustomError_5cd5d233());
        require(address(var_a) - (address(arg0)), CustomError_5cd5d233());
    }
    
    /// @custom:selector    0x91ddadf4
    /// @custom:signature   clock() public view returns (uint48)
    function clock() public view returns (uint48) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        return uint48(block.timestamp);
    }
    
    /// @custom:selector    0x5ac037db
    /// @custom:signature   Unresolved_5ac037db(address arg0) public view returns (uint32)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_5ac037db(address arg0) public view returns (uint32) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return uint32(storage_map_j[var_a] >> 0x08);
    }
    
    /// @custom:selector    0x2afc3f92
    /// @custom:signature   Unresolved_2afc3f92(address arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function Unresolved_2afc3f92(address arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg2 > 0xffffffffffffffff);
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        address var_a = address(msg.sender);
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        require(!(storage_map_t[var_a] < (0x01 << (bytes1(storage_map_u[var_a])))), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        var_a = address(msg.sender);
        require((uint32(storage_map_u[var_a] >> 0x08) + 0x01) > 0xffffffff, CustomError_118f6218());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a];
        storage_map_u[var_a] = (uint248(storage_map_u[var_a])) | (bytes1(storage_map_b[var_a]));
        storage_map_u[var_a] = (uint224(storage_map_u[var_a])) | (uint32(((storage_map_u[var_a] >> 0x08) + 0x01) << 0x08));
        storage_map_t[var_a] = 0;
        storage_map_v[var_a] = uint248(storage_map_v[var_a]);
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_aba2dbd7(address(msg.sender), storage_map_b[var_a], 0x01 << (bytes1(storage_map_b[var_a])));
        require(!((arg2 + 0x80) < (0x01 << (bytes1(storage_map_b[var_a])))), CustomError_118f6218());
        var_a = 0x118f621800000000000000000000000000000000000000000000000000000000;
        require(arg2 + (arg2 + 0xa0) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0xa0) - (bytes1(storage_map_b[var_a])), CustomError_598862d1());
        var_a = uint32((storage_map_u[var_a] >> 0x08) + 0x01);
        var_a = (arg2 + 0x80) >> 0x08;
        require(storage_map_b[var_a] & (0x01 << (bytes1(arg2 + 0x80))), CustomError_a7a77970());
        require(arg2 + (arg2) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0x20) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0x40) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0xa0) > 0xffffffffffffffff);
        require(arg2 + (arg2) > 0x07ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
    }
    
    /// @custom:selector    0xf6eaa120
    /// @custom:signature   Unresolved_f6eaa120(uint208 arg0, uint256 arg1) public payable
    /// @param              arg0 ["uint208", "bytes26", "int208"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_f6eaa120(uint208 arg0, uint256 arg1) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40, CustomError_3ee5aeb5());
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        require(!arg0, CustomError_f4d678b8());
        address var_a = msg.sender;
        require(storage_map_b[var_a] < arg0, CustomError_f4d678b8());
        require(!arg0, CustomError_8fc65b11());
        require(arg0 > totalSupply, CustomError_8fc65b11());
        require((totalSupply - arg0) > totalSupply, CustomError_71c4efed());
        require((totalSupply - arg0) > ((totalSupply - arg0) + totalSupply), CustomError_71c4efed());
        require(((0x0f4240 * ((totalSupply - arg0) + totalSupply)) / 0x0f4240) - ((totalSupply - arg0) + totalSupply), CustomError_71c4efed());
        require(0x193e5939a08ce9dbd480000000 > (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply))), CustomError_71c4efed());
        require(!(!arg0 | (((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / arg0) == (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply))))), CustomError_71c4efed());
        require(((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / 0x01812f9cf7920e2b66973e2000000000) < arg1, CustomError_71c4efed());
        address var_f = address(this);
        (bool success, bytes memory ret0) = address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).Unresolved_70a08231(var_f); // staticcall
        require(0 < ((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / 0x01812f9cf7920e2b66973e2000000000), CustomError_28b35f21());
        require(!(address(msg.sender)), CustomError_40a8c7d2());
        var_a = address(msg.sender);
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(((var_g + 0x80) > 0xffffffffffffffff) | ((var_g + 0x80) < var_g), CustomError_40a8c7d2());
        uint256 var_g = var_g + 0x80;
        bytes1 var_e = !(!bytes1(store_c));
        require(var_g.length, CustomError_40a8c7d2());
        require(!(!(address(var_k)) == (address(msg.sender))), CustomError_40a8c7d2());
        require(!(!(address(var_k)) == (address(msg.sender))), CustomError_40a8c7d2());
        require(!(address(var_k) == (address(msg.sender))), CustomError_40a8c7d2());
        store_c = 0;
        store_d = 0;
        store_e = 0;
        require(!(!address(msg.sender)), CustomError_e450d38c());
        var_a = address(msg.sender);
        require(storage_map_b[var_a] < arg0, CustomError_e450d38c());
        var_a = 0xe450d38c00000000000000000000000000000000000000000000000000000000;
        var_a = address(msg.sender);
        storage_map_b[var_a] = storage_map_b[var_a] - arg0;
        require(0, CustomError_6dfcc650());
        var_a = 0;
        storage_map_b[var_a] = storage_map_b[var_a] + arg0;
        emit Transfer(address(msg.sender), 0, arg0);
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!0, CustomError_6dfcc650());
        var_a = 0;
        require(!(address(storage_map_b[var_a]) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(arg0, CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        require(arg0 > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        var_d = arg0;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(arg0)) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_g + 0x40) > 0xffffffffffffffff) | ((var_g + 0x40) < var_g), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_g = var_g + 0x40;
        require(uint48(var_g.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_g.length) - (uint48(block.timestamp)));
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a]);
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg0) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_k), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg0)));
        require(address(storage_map_b[var_a]));
        unresolved_76fbefad = unresolved_76fbefad + arg0;
        totalExited = totalExited + arg0;
        exitCount = exitCount + 0x01;
        unresolved_6f7b9371 = unresolved_6f7b9371 + ((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / 0x01812f9cf7920e2b66973e2000000000);
        var_a = msg.sender;
        storage_map_b[var_a] = var_d + storage_map_b[var_a];
        storage_map_b[var_a] = 0x01 + storage_map_b[var_a];
        address var_q = address(msg.sender);
        require(((var_g + 0x80) > 0xffffffffffffffff) | ((var_g + 0x80) < var_g));
        var_g = var_g + 0x80;
        (bool success, bytes memory ret0) = address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).Unresolved_a9059cbb(var_q); // call
        require(!ret0.length);
        require(!var_s);
        require(!var_s);
        require(!var_s);
        require(var_s);
        require(((0x60 + var_s) - 0x60) < 0x20);
        require(var_e - var_e);
        require(!var_e, CustomError_5274afe7());
        emit TokensExitedAndBurned(msg.sender, arg0, (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / 0x01812f9cf7920e2b66973e2000000000);
        store_a = 0x01;
        require(var_s, CustomError_5274afe7());
        emit TokensExitedAndBurned(msg.sender, arg0, (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / 0x01812f9cf7920e2b66973e2000000000);
        store_a = 0x01;
        require(!address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).code.length, CustomError_9996b315());
        require(ret0.length > 0xffffffffffffffff, CustomError_1425ea42());
        require(((var_g + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f))) > 0xffffffffffffffff) | ((var_g + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f))) < var_g), CustomError_1425ea42());
        var_g = var_g + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f));
        require(!var_g.length, CustomError_1425ea42());
        require(!var_g.length, CustomError_9996b315());
        require(!address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).code.length, CustomError_9996b315());
        if (var_g.length) {
        }
        require(((var_g + 0x40) > 0xffffffffffffffff) | ((var_g + 0x40) < var_g), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_g = var_g + 0x40;
        require(!(storage_map_b[var_a] < 0x010000000000000000), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!(storage_map_b[var_a] < storage_map_b[var_a]), CustomError_1cb15d26());
        require(0, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_9e79f854());
        require(totalSupply > (totalSupply + arg0), CustomError_40a8c7d2());
        require(var_g.length, CustomError_40a8c7d2());
        require(var_g.length, CustomError_40a8c7d2());
        require(!var_g.length, CustomError_40a8c7d2());
        if (0x20 > ret0.length) {
        }
    }
    
    /// @custom:selector    0x3d65e2e3
    /// @custom:signature   Unresolved_3d65e2e3(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function Unresolved_3d65e2e3(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x40);
        require(arg1 > 0xffffffffffffffff);
        address var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        require(!(storage_map_t[var_a] < (0x01 << (bytes1(storage_map_u[var_a])))), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        var_a = address(msg.sender);
        require((uint32(storage_map_u[var_a] >> 0x08) + 0x01) > 0xffffffff, CustomError_118f6218());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a];
        storage_map_u[var_a] = (uint248(storage_map_u[var_a])) | (bytes1(storage_map_b[var_a]));
        storage_map_u[var_a] = (uint224(storage_map_u[var_a])) | (uint32(((storage_map_u[var_a] >> 0x08) + 0x01) << 0x08));
        storage_map_t[var_a] = 0;
        storage_map_v[var_a] = uint248(storage_map_v[var_a]);
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_aba2dbd7(address(msg.sender), storage_map_b[var_a], 0x01 << (bytes1(storage_map_b[var_a])));
        require(!((arg1 + 0x80) < (0x01 << (bytes1(storage_map_b[var_a])))), CustomError_118f6218());
        var_a = 0x118f621800000000000000000000000000000000000000000000000000000000;
        require(arg1 + (arg1 + 0xa0) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0xa0) - (bytes1(storage_map_b[var_a])), CustomError_598862d1());
        var_a = uint32((storage_map_u[var_a] >> 0x08) + 0x01);
        var_a = (arg1 + 0x80) >> 0x08;
        require(storage_map_b[var_a] & (0x01 << (bytes1(arg1 + 0x80))), CustomError_a7a77970());
        require(arg1 + (arg1) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0x20) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0x40) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0xa0) > 0xffffffffffffffff);
        require(arg1 + (arg1) > 0x07ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
    }
    
    /// @custom:selector    0x7e7621c0
    /// @custom:signature   getCostForTokens(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getCostForTokens(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_c30436e9());
        require(totalSupply > (totalSupply + arg0), CustomError_c30436e9());
        require((totalSupply + arg0) > 0x0c9f2c9cd04674edea40000000, CustomError_c30436e9());
        require(totalSupply > (totalSupply + (totalSupply + arg0)));
        require(((0x0f4240 * (totalSupply + (totalSupply + arg0))) / 0x0f4240) - (totalSupply + (totalSupply + arg0)));
        require(0x193e5939a08ce9dbd480000000 > (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))));
        require(arg0 | (((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) / arg0) == (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))));
        require((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) > ((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) + 0x01812f9cf7920e2b66973e2000000000));
        require((0x01812f9cf7920e2b66973e1fffffffff + (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))) > ((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) + 0x01812f9cf7920e2b66973e2000000000));
        return (0x01812f9cf7920e2b66973e1fffffffff + (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))) / 0x01812f9cf7920e2b66973e2000000000;
    }
    
    /// @custom:selector    0xe2771ec8
    /// @custom:signature   daiReserve() public payable returns (uint256)
    function daiReserve() public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_b = address(this);
        (bool success, bytes memory ret0) = address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).Unresolved_70a08231(var_b); // staticcall
        return 0;
        require(0x20 > ret0.length);
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        uint256 var_c = var_c + 0x20;
        require(((var_c + 0x20) - var_c) < 0x20);
        return var_c.length;
    }
    
    /// @custom:selector    0x78c01a9a
    /// @custom:signature   Unresolved_78c01a9a(uint208 arg0, uint256 arg1) public payable
    /// @param              arg0 ["uint208", "bytes26", "int208"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_78c01a9a(uint208 arg0, uint256 arg1) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40, CustomError_3ee5aeb5());
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        require(!arg0, CustomError_06250401());
        require(arg0 > 0xffffffffffffffffffffffffffffffff, CustomError_06250401());
        require(totalSupply > (totalSupply + arg0), CustomError_c30436e9());
        require((totalSupply + arg0) > 0x0c9f2c9cd04674edea40000000, CustomError_c30436e9());
        require(totalSupply > (totalSupply + arg0), CustomError_c30436e9());
        require((totalSupply + arg0) > 0x0c9f2c9cd04674edea40000000, CustomError_c30436e9());
        require(totalSupply > (totalSupply + (totalSupply + arg0)), CustomError_71c4efed());
        require(((0x0f4240 * (totalSupply + (totalSupply + arg0))) / 0x0f4240) - (totalSupply + (totalSupply + arg0)), CustomError_71c4efed());
        require(0x193e5939a08ce9dbd480000000 > (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))), CustomError_71c4efed());
        require(!(!arg0 | (((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) / arg0) == (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))), CustomError_71c4efed());
        require((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) > ((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) + 0x01812f9cf7920e2b66973e2000000000), CustomError_71c4efed());
        require((0x01812f9cf7920e2b66973e1fffffffff + (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))) > ((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) + 0x01812f9cf7920e2b66973e2000000000), CustomError_71c4efed());
        require(((0x01812f9cf7920e2b66973e1fffffffff + (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))) / 0x01812f9cf7920e2b66973e2000000000) > arg1, CustomError_71c4efed());
        address var_e = address(msg.sender);
        var_h = 0x64;
        require(((var_i + 0xa0) > 0xffffffffffffffff) | ((var_i + 0xa0) < var_i));
        uint256 var_i = var_i + 0xa0;
        (bool success, bytes memory ret0) = address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).Unresolved_23b872dd(var_e); // call
        require(!ret0.length);
        require(!var_j);
        require(!var_j, CustomError_5274afe7());
        require(!var_j, CustomError_5274afe7());
        require(var_j, CustomError_5274afe7());
        require(((0x60 + var_j) - 0x60) < 0x20, CustomError_5274afe7());
        require(var_h - var_h, CustomError_5274afe7());
        require(!var_h, CustomError_5274afe7());
        require(!(address(msg.sender)), CustomError_e450d38c());
        require(0, CustomError_e450d38c());
        uint256 var_a = 0;
        require(storage_map_b[var_a] < arg0, CustomError_e450d38c());
        var_a = 0xe450d38c00000000000000000000000000000000000000000000000000000000;
        var_a = 0;
        storage_map_b[var_a] = storage_map_b[var_a] - arg0;
        require(address(msg.sender), CustomError_6dfcc650());
        var_a = address(msg.sender);
        storage_map_b[var_a] = storage_map_b[var_a] + arg0;
        emit Transfer(0, address(msg.sender), arg0);
        require(!0, CustomError_6dfcc650());
        require(!0, CustomError_6dfcc650());
        require(!0, CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        var_a = address(msg.sender);
        require(!(address(storage_map_b[var_a]) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(arg0, CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        require(arg0 > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(arg0)) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_i + 0x40) > 0xffffffffffffffff) | ((var_i + 0x40) < var_i), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_i = var_i + 0x40;
        require(uint48(var_i.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_i.length) - (uint48(block.timestamp)), CustomError_1cb15d26());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_1cb15d26());
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg0) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_p), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg0)));
        require(address(storage_map_b[var_a]), CustomError_1cb15d26());
        totalMinted = totalMinted + arg0;
        unresolved_57d0e873 = unresolved_57d0e873 + ((0x01812f9cf7920e2b66973e1fffffffff + (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))) / 0x01812f9cf7920e2b66973e2000000000);
        emit TokensPurchased(msg.sender, (0x01812f9cf7920e2b66973e1fffffffff + (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))) / 0x01812f9cf7920e2b66973e2000000000, arg0);
        store_a = 0x01;
        require(((var_i + 0x40) > 0xffffffffffffffff) | ((var_i + 0x40) < var_i), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_b[var_a] < 0x010000000000000000), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!(storage_map_b[var_a] < storage_map_b[var_a]), CustomError_1cb15d26());
        require(0, CustomError_1cb15d26());
        totalMinted = totalMinted + arg0;
        unresolved_57d0e873 = unresolved_57d0e873 + ((0x01812f9cf7920e2b66973e1fffffffff + (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))) / 0x01812f9cf7920e2b66973e2000000000);
        emit TokensPurchased(msg.sender, (0x01812f9cf7920e2b66973e1fffffffff + (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))) / 0x01812f9cf7920e2b66973e2000000000, arg0);
        store_a = 0x01;
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_9e79f854());
        require(totalSupply > (totalSupply + arg0), CustomError_ec442f05());
        require(!address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).code.length, CustomError_9996b315());
        require(ret0.length > 0xffffffffffffffff, CustomError_1f2a2005());
    }
    
    /// @custom:selector    0xd1e55d5a
    /// @custom:signature   Unresolved_d1e55d5a(address arg0, uint256 arg1) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_d1e55d5a(address arg0, uint256 arg1) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        var_a = uint32(storage_map_u[var_a] >> 0x08);
        var_a = arg1;
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0x3a8b5256
    /// @custom:signature   Unresolved_3a8b5256(address arg0, address arg1, uint256 arg2) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_3a8b5256(address arg0, address arg1, uint256 arg2) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg1 - (address(arg1)));
        address var_a = address(arg0);
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k));
        return keccak256(var_n);
    }
    
    /// @custom:selector    0xa61cb288
    /// @custom:signature   Unresolved_a61cb288() public payable
    function Unresolved_a61cb288() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_a = msg.sender;
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_5d0aae5a());
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_206a53fd(address(msg.sender), storage_map_b[var_a]);
    }
    
    /// @custom:selector    0x7b04a2d0
    /// @custom:signature   Unresolved_7b04a2d0(address arg0, uint256 arg1, uint256 arg2) public pure returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_7b04a2d0(address arg0, uint256 arg1, uint256 arg2) public pure returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        return 0x7b04a2d000000000000000000000000000000000000000000000000000000000;
    }
    
    /// @custom:selector    0xd8fbe994
    /// @custom:signature   Unresolved_d8fbe994(address arg0, address arg1, uint208 arg2) public payable returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg2 ["uint208", "bytes26", "int208"]
    function Unresolved_d8fbe994(address arg0, address arg1, uint208 arg2) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg1 - (address(arg1)));
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        var_a = address(msg.sender);
        require(storage_map_b[var_a] + 0x01, CustomError_40a8c7d2());
        require(!(address(arg0)), CustomError_40a8c7d2());
        require(!(address(arg1)), CustomError_40a8c7d2());
        var_a = address(arg0);
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_40a8c7d2());
        uint256 var_c = var_c + 0x80;
        require(var_c.length, CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(arg0))), CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(arg0))), CustomError_40a8c7d2());
        require(!(address(var_i) == (address(arg0))), CustomError_40a8c7d2());
        store_c = 0;
        store_d = 0;
        store_e = 0;
        require(!(!address(arg0)), CustomError_e450d38c());
        var_a = address(arg0);
        require(storage_map_b[var_a] < arg2, CustomError_e450d38c());
        var_a = 0xe450d38c00000000000000000000000000000000000000000000000000000000;
        var_a = address(arg0);
        storage_map_b[var_a] = storage_map_b[var_a] - arg2;
        require(address(arg1), CustomError_6dfcc650());
        var_a = address(arg1);
        storage_map_b[var_a] = storage_map_b[var_a] + arg2;
        emit Transfer(address(arg0), address(arg1), arg2);
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg1)), CustomError_6dfcc650());
        var_a = address(arg1);
        require(!(address(storage_map_b[var_a]) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(arg2, CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        require(arg2 > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(arg2)) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(uint48(var_c.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_c.length) - (uint48(block.timestamp)));
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a]);
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg2) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_i), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg2)));
        require(address(storage_map_b[var_a]));
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        var_c = var_c + 0x20;
        require(!address(arg1).code.length);
        store_a = 0x01;
        return 0x01;
        address var_p = address(msg.sender);
        (bool success, bytes memory ret0) = address(arg1).Unresolved_88a7ca5c(var_p); // call
        require(!ret0.length);
        require(!var_v);
        require(ret0.length > 0xffffffffffffffff, CustomError_9d998bb5());
        require(0x775835a400000000000000000000000000000000000000000000000000000000, CustomError_9d998bb5());
        store_a = 0x01;
        return 0x01;
        if (0x20 > ret0.length) {
        }
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(!(storage_map_b[var_a] < 0x010000000000000000), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!(storage_map_b[var_a] < storage_map_b[var_a]), CustomError_1cb15d26());
        require(0, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_9e79f854());
        require(totalSupply > (totalSupply + arg2), CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(!var_c.length, CustomError_40a8c7d2());
        var_a = 0x96c6fd1e00000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a] < arg2, CustomError_fb8f41b2());
        var_a = 0xfb8f41b200000000000000000000000000000000000000000000000000000000;
        require(!(address(arg0)), CustomError_94280d62());
        require(!(address(msg.sender)), CustomError_94280d62());
    }
    
    /// @custom:selector    0x28c48d06
    /// @custom:signature   Unresolved_28c48d06(address arg0, address arg1, uint256 arg2) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_28c48d06(address arg0, address arg1, uint256 arg2) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg1 - (address(arg1)));
        address var_a = address(arg0);
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k));
        return keccak256(var_n);
    }
    
    /// @custom:selector    0x23b872dd
    /// @custom:signature   Unresolved_23b872dd(address arg0, address arg1, uint208 arg2) public payable returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg2 ["uint208", "bytes26", "int208"]
    function Unresolved_23b872dd(address arg0, address arg1, uint208 arg2) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg1 - (address(arg1)));
        var_a = address(msg.sender);
        require(storage_map_b[var_a] + 0x01, CustomError_40a8c7d2());
        require(!(address(arg0)), CustomError_40a8c7d2());
        require(!(address(arg1)), CustomError_40a8c7d2());
        var_a = address(arg0);
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_40a8c7d2());
        uint256 var_c = var_c + 0x80;
        require(var_c.length, CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(arg0))), CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(arg0))), CustomError_40a8c7d2());
        require(!(address(var_i) == (address(arg0))), CustomError_40a8c7d2());
        store_c = 0;
        store_d = 0;
        store_e = 0;
        require(!(!address(arg0)), CustomError_e450d38c());
        var_a = address(arg0);
        require(storage_map_b[var_a] < arg2, CustomError_e450d38c());
        var_a = 0xe450d38c00000000000000000000000000000000000000000000000000000000;
        var_a = address(arg0);
        storage_map_b[var_a] = storage_map_b[var_a] - arg2;
        require(address(arg1), CustomError_6dfcc650());
        var_a = address(arg1);
        storage_map_b[var_a] = storage_map_b[var_a] + arg2;
        emit Transfer(address(arg0), address(arg1), arg2);
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        require(!(address(arg1)), CustomError_6dfcc650());
        var_a = address(arg1);
        require(!(address(storage_map_b[var_a]) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(arg2, CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        require(arg2 > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(arg2)) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(uint48(var_c.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_c.length) - (uint48(block.timestamp)), CustomError_1cb15d26());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_1cb15d26());
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg2) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_i), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg2)));
        require(address(storage_map_b[var_a]), CustomError_1cb15d26());
        return 0x01;
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(!(storage_map_b[var_a] < 0x010000000000000000), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!(storage_map_b[var_a] < storage_map_b[var_a]), CustomError_1cb15d26());
        require(0, CustomError_1cb15d26());
        return 0x01;
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_9e79f854());
        require(totalSupply > (totalSupply + arg2), CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(!var_c.length, CustomError_40a8c7d2());
        var_a = 0x96c6fd1e00000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a] < arg2, CustomError_fb8f41b2());
        var_a = 0xfb8f41b200000000000000000000000000000000000000000000000000000000;
        require(!(address(arg0)), CustomError_94280d62());
        require(!(address(msg.sender)), CustomError_94280d62());
    }
    
    /// @custom:selector    0x095ea7b3
    /// @custom:signature   approve(address arg0, uint256 arg1) public payable returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function approve(address arg0, uint256 arg1) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(!(address(msg.sender)), CustomError_94280d62());
        require(!(address(arg0)), CustomError_94280d62());
        var_a = address(arg0);
        storage_map_b[var_a] = arg1;
        emit Approval(address(msg.sender), address(arg0), arg1);
        return 0x01;
    }
    
    /// @custom:selector    0xe4d890c0
    /// @custom:signature   Unresolved_e4d890c0(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_e4d890c0(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_9433195b());
        require(!arg0, CustomError_9433195b());
        address var_a = msg.sender;
        storage_map_b[var_a] = arg0;
        storage_map_b[var_a] = 0x01 + storage_map_b[var_a];
        emit Event_00536aa0(msg.sender, arg0, 0x01 + storage_map_b[var_a]);
    }
    
    /// @custom:selector    0x3a4e7f3a
    /// @custom:signature   pqcNonces(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function pqcNonces(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0x5b2ceef5
    /// @custom:signature   Unresolved_5b2ceef5(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_5b2ceef5(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0xc864137f
    /// @custom:signature   Unresolved_c864137f(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function Unresolved_c864137f(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public view returns (bool) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x40);
        require(arg1 > 0xffffffffffffffff);
        address var_a = msg.sender;
        require(!storage_map_b[var_a]);
        require(!(storage_map_t[var_a]) < (0x01 << (bytes1(storage_map_j[var_a]))));
        return 0;
        require(!(arg1 + 0x80) < (0x01 << (bytes1(storage_map_j[var_a]))));
        return 0;
        require(arg1 + (arg1 + 0xa0) > 0xffffffffffffffff);
        require(bytes1(storage_map_j[var_a]) - (arg1 + (arg1 + 0xa0)));
        return 0;
        var_a = uint32(storage_map_j[var_a] >> 0x08);
        var_a = (arg1 + 0x80) >> 0x08;
        require((0x01 << (bytes1(arg1 + 0x80))) & (storage_map_b[var_a]));
        return 0;
        require(arg1 + (arg1) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0x20) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0x40) > 0xffffffffffffffff);
        require(arg1 + (arg1 + 0xa0) > 0xffffffffffffffff);
        require(arg1 + (arg1) > 0x07ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
        return 0;
    }
    
    /// @custom:selector    0x42966c68
    /// @custom:signature   Unresolved_42966c68(uint208 arg0) public payable
    /// @param              arg0 ["uint208", "bytes26", "int208"]
    function Unresolved_42966c68(uint208 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_40a8c7d2());
        require(!(address(msg.sender)), CustomError_40a8c7d2());
        address var_a = address(msg.sender);
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_40a8c7d2());
        uint256 var_c = var_c + 0x80;
        require(var_c.length, CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(msg.sender))), CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(msg.sender))), CustomError_40a8c7d2());
        require(!(address(var_i) == (address(msg.sender))), CustomError_40a8c7d2());
        store_c = 0;
        store_d = 0;
        store_e = 0;
        require(!(!address(msg.sender)), CustomError_e450d38c());
        var_a = address(msg.sender);
        require(storage_map_b[var_a] < arg0, CustomError_e450d38c());
        var_a = 0xe450d38c00000000000000000000000000000000000000000000000000000000;
        var_a = address(msg.sender);
        storage_map_b[var_a] = storage_map_b[var_a] - arg0;
        require(0, CustomError_6dfcc650());
        var_a = 0;
        storage_map_b[var_a] = storage_map_b[var_a] + arg0;
        emit Transfer(address(msg.sender), 0, arg0);
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!0, CustomError_6dfcc650());
        var_a = 0;
        require(!(address(storage_map_b[var_a]) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(arg0, CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        require(arg0 > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(arg0)) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(uint48(var_c.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_c.length) - (uint48(block.timestamp)), CustomError_1cb15d26());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_1cb15d26());
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg0) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_i), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg0)));
        require(address(storage_map_b[var_a]), CustomError_1cb15d26());
        unresolved_76fbefad = unresolved_76fbefad + arg0;
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(!(storage_map_b[var_a] < 0x010000000000000000), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!(storage_map_b[var_a] < storage_map_b[var_a]), CustomError_1cb15d26());
        require(0, CustomError_1cb15d26());
        unresolved_76fbefad = unresolved_76fbefad + arg0;
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_9e79f854());
        require(totalSupply > (totalSupply + arg0), CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(!var_c.length, CustomError_40a8c7d2());
    }
    
    /// @custom:selector    0xdcb606b6
    /// @custom:signature   Unresolved_dcb606b6(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function Unresolved_dcb606b6(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x20);
        require(arg0 > 0xffffffffffffffff);
        address var_a = msg.sender;
        require(!(bytes1(storage_map_b[var_a])), CustomError_118f6218());
        var_a = address(msg.sender);
        require(((var_i + 0xc0) > 0xffffffffffffffff) | ((var_i + 0xc0) < var_i), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        require(!(storage_map_t[var_a] < (0x01 << (bytes1(storage_map_u[var_a])))), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        var_a = address(msg.sender);
        require((uint32(storage_map_u[var_a] >> 0x08) + 0x01) > 0xffffffff, CustomError_118f6218());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a];
        storage_map_u[var_a] = (uint248(storage_map_u[var_a])) | (bytes1(storage_map_b[var_a]));
        storage_map_u[var_a] = (uint224(storage_map_u[var_a])) | (uint32(((storage_map_u[var_a] >> 0x08) + 0x01) << 0x08));
        storage_map_t[var_a] = 0;
        storage_map_v[var_a] = uint248(storage_map_v[var_a]);
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_aba2dbd7(address(msg.sender), storage_map_b[var_a], 0x01 << (bytes1(storage_map_b[var_a])));
        require(!((arg0 + 0x80) < (0x01 << (bytes1(storage_map_b[var_a])))), CustomError_118f6218());
        var_a = 0x118f621800000000000000000000000000000000000000000000000000000000;
        require(arg0 + (arg0 + 0xa0) > 0xffffffffffffffff);
        require(arg0 + (arg0 + 0xa0) - (bytes1(storage_map_b[var_a])), CustomError_598862d1());
        var_a = uint32((storage_map_u[var_a] >> 0x08) + 0x01);
        var_a = (arg0 + 0x80) >> 0x08;
        require(storage_map_b[var_a] & (0x01 << (bytes1(arg0 + 0x80))), CustomError_a7a77970());
        require(arg0 + (arg0) > 0xffffffffffffffff);
        require(arg0 + (arg0 + 0x20) > 0xffffffffffffffff);
        require(arg0 + (arg0 + 0x40) > 0xffffffffffffffff);
        require(arg0 + (arg0 + 0xa0) > 0xffffffffffffffff);
        require(arg0 + (arg0) > 0x07ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
    }
    
    /// @custom:selector    0x3668b9df
    /// @custom:signature   Unresolved_3668b9df(address arg0, bool arg1) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["bool", "uint8", "bytes1", "int8"]
    function Unresolved_3668b9df(address arg0, bool arg1) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        var_a = uint32(storage_map_j[var_a] >> 0x08);
        var_a = arg1 >> 0x08;
        return !(!(0x01 << (bytes1(arg1))) & (storage_map_b[var_a]));
    }
    
    /// @custom:selector    0x95d89b41
    /// @custom:signature   symbol() public view returns (string memory)
    function symbol() public view returns (string memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        if (!store_ab) {
            if (((store_ab >> 0x01) < 0x20) == (store_ab)) {
                if (!store_ab) {
                    if (0x01 == (store_ab)) {
                        if (0 < (store_ab >> 0x01)) {
                            if (((var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f))) < var_d)) {
                                uint248 var_d = var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f));
                                return abi.encodePacked(0x20, var_d.length);
                                if (((var_d + (uint248((0 - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((0 - var_d) + 0x1f))) < var_d)) {
                                    var_d = var_d + (uint248((0 - var_d) + 0x1f));
                                    var_d = 0;
                                    return abi.encodePacked(0x20, var_d.length);
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    
    /// @custom:selector    0x4302f887
    /// @custom:signature   Unresolved_4302f887() public payable returns (uint256)
    function Unresolved_4302f887() public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_a = msg.sender;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        return ;
    }
    
    /// @custom:selector    0x6fcfff45
    /// @custom:signature   numCheckpoints(address arg0) public view returns (uint32)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function numCheckpoints(address arg0) public view returns (uint32) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(storage_map_b[var_a] > 0xffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        return uint32(storage_map_b[var_a]);
    }
    
    /// @custom:selector    0x7c8b6467
    /// @custom:signature   Unresolved_7c8b6467(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_7c8b6467(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return bytes1(storage_map_j[var_a]);
    }
    
    /// @custom:selector    0x3644e515
    /// @custom:signature   fopwCDKKK() public view returns (uint256)
    function fopwCDKKK() public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        if (0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8 == address(this)) {
            if (!block.chainid == 0xa4b1) {
                return 0x37d8d3f935411c373b7bd35e11579be58769e263302c0248c8737d1e32a151b7;
                if (((var_g + 0xc0) > 0xffffffffffffffff) | ((var_g + 0xc0) < var_g)) {
                    return keccak256(var_k);
                }
            }
        }
    }
    
    /// @custom:selector    0xce38affe
    /// @custom:signature   Unresolved_ce38affe(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function Unresolved_ce38affe(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x20);
        require(arg0 > 0xffffffffffffffff);
        address var_a = msg.sender;
        require(!(bytes1(storage_map_b[var_a])), CustomError_118f6218());
        var_a = address(msg.sender);
        require(((var_i + 0xc0) > 0xffffffffffffffff) | ((var_i + 0xc0) < var_i), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        require(!(storage_map_t[var_a] < (0x01 << (bytes1(storage_map_u[var_a])))), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        var_a = address(msg.sender);
        require((uint32(storage_map_u[var_a] >> 0x08) + 0x01) > 0xffffffff, CustomError_118f6218());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a];
        storage_map_u[var_a] = (uint248(storage_map_u[var_a])) | (bytes1(storage_map_b[var_a]));
        storage_map_u[var_a] = (uint224(storage_map_u[var_a])) | (uint32(((storage_map_u[var_a] >> 0x08) + 0x01) << 0x08));
        storage_map_t[var_a] = 0;
        storage_map_v[var_a] = uint248(storage_map_v[var_a]);
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_aba2dbd7(address(msg.sender), storage_map_b[var_a], 0x01 << (bytes1(storage_map_b[var_a])));
        require(!((arg0 + 0x80) < (0x01 << (bytes1(storage_map_b[var_a])))), CustomError_118f6218());
        var_a = 0x118f621800000000000000000000000000000000000000000000000000000000;
        require(arg0 + (arg0 + 0xa0) > 0xffffffffffffffff);
        require(arg0 + (arg0 + 0xa0) - (bytes1(storage_map_b[var_a])), CustomError_598862d1());
        var_a = uint32((storage_map_u[var_a] >> 0x08) + 0x01);
        var_a = (arg0 + 0x80) >> 0x08;
        require(storage_map_b[var_a] & (0x01 << (bytes1(arg0 + 0x80))), CustomError_a7a77970());
        require(arg0 + (arg0) > 0xffffffffffffffff);
        require(arg0 + (arg0 + 0x20) > 0xffffffffffffffff);
        require(arg0 + (arg0 + 0x40) > 0xffffffffffffffff);
        require(arg0 + (arg0 + 0xa0) > 0xffffffffffffffff);
        require(arg0 + (arg0) > 0x07ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
    }
    
    /// @custom:selector    0x9ab24eb0
    /// @custom:signature   getVotes(address arg0) public view returns (uint208)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function getVotes(address arg0) public view returns (uint208) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(storage_map_b[var_a]);
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a]);
        var_a = keccak256(var_a);
        return uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30);
        return 0;
    }
    
    /// @custom:selector    0x06fdde03
    /// @custom:signature   name() public view returns (string memory)
    function name() public view returns (string memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        if (!store_ac) {
            if (((store_ac >> 0x01) < 0x20) == (store_ac)) {
                if (!store_ac) {
                    if (0x01 == (store_ac)) {
                        if (0 < (store_ac >> 0x01)) {
                            if (((var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f))) < var_d)) {
                                uint248 var_d = var_d + (uint248(((0x20 + (var_d + 0)) - var_d) + 0x1f));
                                return abi.encodePacked(0x20, var_d.length);
                                if (((var_d + (uint248((0 - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((0 - var_d) + 0x1f))) < var_d)) {
                                    var_d = var_d + (uint248((0 - var_d) + 0x1f));
                                    var_d = 0;
                                    return abi.encodePacked(0x20, var_d.length);
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    
    /// @custom:selector    0x1b8fe7db
    /// @custom:signature   Unresolved_1b8fe7db(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_1b8fe7db(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(((var_i + 0xc0) > 0xffffffffffffffff) | ((var_i + 0xc0) < var_i));
        return keccak256(var_l);
    }
    
    /// @custom:selector    0xcae9ca51
    /// @custom:signature   Unresolved_cae9ca51(address arg0, uint256 arg1, uint256 arg2) public payable returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_cae9ca51(address arg0, uint256 arg1, uint256 arg2) public payable returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        require(!address(msg.sender));
        require(!address(arg0));
        var_a = address(arg0);
        storage_map_b[var_a] = arg1;
        emit Approval(address(msg.sender), address(arg0), arg1);
        require(arg2 > 0xffffffffffffffff);
        require(((var_e + (uint248((0x20 + (0x1f + (arg2))) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((0x20 + (0x1f + (arg2))) + 0x1f))) < var_e));
        uint256 var_e = var_e + (uint248((0x20 + (0x1f + (arg2))) + 0x1f));
        require(!address(arg0).code.length);
        store_a = 0x01;
        return 0x01;
        address var_h = address(msg.sender);
        (bool success, bytes memory ret0) = address(arg0).Unresolved_7b04a2d0(var_h); // call
        require(!ret0.length);
        require(!var_m);
        require(0x84fb5d3000000000000000000000000000000000000000000000000000000000, CustomError_9d998bb5());
        store_a = 0x01;
        return 0x01;
        if (0x20 > ret0.length) {
        }
    }
    
    /// @custom:selector    0x11bc5e68
    /// @custom:signature   Unresolved_11bc5e68(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_11bc5e68(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0x9bc63e01
    /// @custom:signature   Unresolved_9bc63e01(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_9bc63e01(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0xdff34792
    /// @custom:signature   Unresolved_dff34792(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_dff34792(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_8fc65b11());
        require(!arg0, CustomError_8fc65b11());
        require(arg0 > totalSupply, CustomError_8fc65b11());
        require((totalSupply - arg0) > totalSupply, CustomError_1f2a2005());
        require((totalSupply - arg0) > ((totalSupply - arg0) + totalSupply), CustomError_1f2a2005());
        require(((0x0f4240 * ((totalSupply - arg0) + totalSupply)) / 0x0f4240) - ((totalSupply - arg0) + totalSupply), CustomError_1f2a2005());
        require(0x193e5939a08ce9dbd480000000 > (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply))), CustomError_1f2a2005());
        require(!(!arg0 | (((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / arg0) == (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply))))), CustomError_1f2a2005());
        return (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * ((totalSupply - arg0) + totalSupply)))) / 0x01812f9cf7920e2b66973e2000000000;
    }
    
    /// @custom:selector    0x4000aea0
    /// @custom:signature   Unresolved_4000aea0(address arg0, uint208 arg1, uint256 arg2) public payable returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint208", "bytes26", "int208"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_4000aea0(address arg0, uint208 arg1, uint256 arg2) public payable returns (uint256) {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        require(!(address(msg.sender)), CustomError_40a8c7d2());
        require(!(address(arg0)), CustomError_40a8c7d2());
        address var_a = address(msg.sender);
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_40a8c7d2());
        uint256 var_c = var_c + 0x80;
        require(var_c.length, CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(msg.sender))), CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(msg.sender))), CustomError_40a8c7d2());
        require(!(address(var_i) == (address(msg.sender))), CustomError_40a8c7d2());
        store_c = 0;
        store_d = 0;
        store_e = 0;
        require(!(!address(msg.sender)), CustomError_e450d38c());
        var_a = address(msg.sender);
        require(storage_map_b[var_a] < arg1, CustomError_e450d38c());
        var_a = 0xe450d38c00000000000000000000000000000000000000000000000000000000;
        var_a = address(msg.sender);
        storage_map_b[var_a] = storage_map_b[var_a] - arg1;
        require(address(arg0), CustomError_6dfcc650());
        var_a = address(arg0);
        storage_map_b[var_a] = storage_map_b[var_a] + arg1;
        emit Transfer(address(msg.sender), address(arg0), arg1);
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        var_a = address(arg0);
        require(!(address(storage_map_b[var_a]) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(arg1, CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        require(arg1 > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(arg1)) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(uint48(var_c.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_c.length) - (uint48(block.timestamp)));
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a]);
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg1) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_i), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg1)));
        require(address(storage_map_b[var_a]));
        require(arg2 > 0xffffffffffffffff);
        require(((var_c + (uint248((0x20 + (0x1f + (arg2))) + 0x1f))) > 0xffffffffffffffff) | ((var_c + (uint248((0x20 + (0x1f + (arg2))) + 0x1f))) < var_c));
        var_c = var_c + (uint248((0x20 + (0x1f + (arg2))) + 0x1f));
        require(!address(arg0).code.length);
        store_a = 0x01;
        return 0x01;
        address var_p = address(msg.sender);
        (bool success, bytes memory ret0) = address(arg0).Unresolved_88a7ca5c(var_p); // call
        require(!ret0.length);
        require(!var_v);
        require(0x775835a400000000000000000000000000000000000000000000000000000000, CustomError_9d998bb5());
        store_a = 0x01;
        return 0x01;
        if (0x20 > ret0.length) {
        }
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(!(storage_map_b[var_a] < 0x010000000000000000), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!(storage_map_b[var_a] < storage_map_b[var_a]), CustomError_1cb15d26());
        require(0, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_9e79f854());
        require(totalSupply > (totalSupply + arg1), CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(!var_c.length, CustomError_40a8c7d2());
    }
    
    /// @custom:selector    0x669bfe03
    /// @custom:signature   Unresolved_669bfe03(address arg0, uint256 arg1, bool arg2) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["bool", "uint8", "bytes1", "int8"]
    function Unresolved_669bfe03(address arg0, uint256 arg1, bool arg2) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(bytes1(arg2) - arg2);
        address var_a = address(arg0);
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k));
        return keccak256(var_n);
    }
    
    /// @custom:selector    0x5c19a95c
    /// @custom:signature   delegate(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function delegate(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(msg.sender);
        storage_map_b[var_a] = (address(arg0)) | (uint96(storage_map_b[var_a]));
        emit DelegateChanged(address(msg.sender), address(storage_map_b[var_a]), address(arg0));
        var_a = address(msg.sender);
        require(!(address(arg0) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(storage_map_b[var_a], CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        var_a = address(storage_map_b[var_a]);
        require(storage_map_b[var_a] > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(storage_map_b[var_a])) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_e + 0x40) > 0xffffffffffffffff) | ((var_e + 0x40) < var_e), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint256 var_e = var_e + 0x40;
        require(uint48(var_e.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_e.length) - (uint48(block.timestamp)));
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a]);
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (storage_map_b[var_a]) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_i), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (storage_map_b[var_a])));
        require(address(arg0));
        require(((var_e + 0x40) > 0xffffffffffffffff) | ((var_e + 0x40) < var_e));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a] < 0x010000000000000000);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!storage_map_b[var_a] < storage_map_b[var_a]);
        require(0);
    }
    
    /// @custom:selector    0x641e527f
    /// @custom:signature   Unresolved_641e527f(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_641e527f(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(!storage_map_b[var_a]);
        return 0x01 << (bytes1(storage_map_j[var_a]));
        return 0;
    }
    
    /// @custom:selector    0x3a46b1a8
    /// @custom:signature   Unresolved_3a46b1a8(address arg0, uint48 arg1) public view returns (uint208)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint48", "bytes6", "int48"]
    function Unresolved_3a46b1a8(address arg0, uint48 arg1) public view returns (uint208) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(!(arg1 < (uint48(block.timestamp))), CustomError_ecd3f81e());
        require(arg1 > 0xffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        if (storage_map_b[var_a] > 0x05) {
            require(storage_map_b[var_a] > 0x05);
            require(!storage_map_b[var_a]);
            require(storage_map_b[var_a] >> 0x80);
            require((storage_map_b[var_a] >> 0x80) >> 0x40);
            require(((storage_map_b[var_a] >> 0x80) >> 0x40) >> 0x20);
            require((((storage_map_b[var_a] >> 0x80) >> 0x40) >> 0x20) >> 0x10);
            require(((((storage_map_b[var_a] >> 0x80) >> 0x40) >> 0x20) >> 0x10) >> 0x08);
            require((((((storage_map_b[var_a] >> 0x80) >> 0x40) >> 0x20) >> 0x10) >> 0x08) >> 0x04);
            require(((((((storage_map_b[var_a] >> 0x80) >> 0x40) >> 0x20) >> 0x10) >> 0x08) >> 0x04) >> 0x02);
            require((((((((storage_map_b[var_a] >> 0x80) >> 0x40) >> 0x20) >> 0x10) >> 0x08) >> 0x04) >> 0x02) >> 0x01);
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(!0x80000000000000000000000000000000);
        }
        require((storage_map_b[var_a] - 0) > storage_map_b[var_a]);
        var_a = keccak256(var_a);
        require(0 == (uint48(arg1) < (uint48(storage_map_ad[var_a]))));
        require(0 < (storage_map_b[var_a] - 0));
        require(0 & (storage_map_b[var_a] - 0) > (0 & (storage_map_b[var_a] - 0) + ((0 ^ (storage_map_b[var_a] - 0)) >> 0x01)));
        var_a = keccak256(var_a);
        require(0 == (uint48(arg1) < (uint48(storage_map_ae[var_a]))));
        require(0 & (storage_map_b[var_a] - 0) + ((0 ^ (storage_map_b[var_a] - 0)) >> 0x01) > (0 & (storage_map_b[var_a] - 0) + ((0 ^ (storage_map_b[var_a] - 0)) >> 0x01) + 0x01));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a] - 0);
        require(((storage_map_b[var_a] - 0) + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > (storage_map_b[var_a] - 0));
        var_a = keccak256(var_a);
        return uint208(storage_map_af[var_a] >> 0x30);
        return 0;
    }
    
    /// @custom:selector    0x7ecebe00
    /// @custom:signature   nonces(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function nonces(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0xb2055558
    /// @custom:signature   Unresolved_b2055558(uint256 arg0, bool arg1) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["bool", "uint8", "bytes1", "int8"]
    function Unresolved_b2055558(uint256 arg0, bool arg1) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(bytes1(arg1) - arg1);
        address var_a = msg.sender;
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(!arg0, CustomError_e29a9ce3());
        require(!(bytes1(arg1) < 0x04), CustomError_e29a9ce3());
        require(bytes1(arg1) > 0x14, CustomError_e29a9ce3());
        var_a = address(msg.sender);
        require((uint32(storage_map_j[var_a] >> 0x08) + 0x01) > 0xffffffff, CustomError_e29a9ce3());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = arg0;
        storage_map_j[var_a] = (bytes1(arg1)) | (uint248(storage_map_j[var_a]));
        storage_map_j[var_a] = (uint224(storage_map_j[var_a])) | (uint32(((storage_map_j[var_a] >> 0x08) + 0x01) << 0x08));
        storage_map_t[var_a] = 0;
        storage_map_v[var_a] = uint248(storage_map_v[var_a]);
        var_a = address(msg.sender);
        require(storage_map_b[var_a], CustomError_e29a9ce3());
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_95626c8b(address(msg.sender), arg0, 0x01 << (bytes1(arg1)));
        emit Event_95626c8b(address(msg.sender), arg0, 0x01 << (bytes1(arg1)));
        require(bytes1(arg1) < 0x04, CustomError_e29a9ce3());
    }
    
    /// @custom:selector    0xf1127ed8
    /// @custom:signature   checkpoints(address arg0, uint32 arg1) public pure
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint32", "bytes4", "int32"]
    function checkpoints(address arg0, uint32 arg1) public pure {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(arg1 - (uint32(arg1)));
        require(((var_a + 0x40) > 0xffffffffffffffff) | ((var_a + 0x40) < var_a));
    }
    
    /// @custom:selector    0x77b12842
    /// @custom:signature   Unresolved_77b12842(address arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_77b12842(address arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x80);
        require(arg0 - (address(arg0)));
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(arg3 > 0xffffffffffffffff);
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        require(arg2 > 0xffffffffffffffff);
        require(((var_c + (uint248((0x20 + (0x1f + (arg2))) + 0x1f))) > 0xffffffffffffffff) | ((var_c + (uint248((0x20 + (0x1f + (arg2))) + 0x1f))) < var_c));
    }
    
    /// @custom:selector    0x2e652388
    /// @custom:signature   Unresolved_2e652388(uint256 arg0, bool arg1) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["bool", "uint8", "bytes1", "int8"]
    function Unresolved_2e652388(uint256 arg0, bool arg1) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(bytes1(arg1) - arg1);
        address var_a = msg.sender;
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(!arg0, CustomError_e29a9ce3());
        require(!(bytes1(arg1) < 0x04), CustomError_e29a9ce3());
        require(bytes1(arg1) > 0x14, CustomError_e29a9ce3());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_0ce4fbf1());
        var_a = address(msg.sender);
        require(storage_map_b[var_a], CustomError_0ce4fbf1());
        var_a = address(msg.sender);
        storage_map_b[var_a] = arg0;
        storage_map_b[var_a] = (bytes1(arg1)) | (uint248(storage_map_b[var_a]));
        emit Event_0ce284f3(address(msg.sender), arg0, 0x01 << (bytes1(arg1)));
        require(bytes1(arg1) < 0x04, CustomError_e29a9ce3());
    }
    
    /// @custom:selector    0x84b0196e
    /// @custom:signature   eip712Domain() public view returns (uint256)
    function eip712Domain() public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(0x4f62736375726100000000000000000000000000000000000000000000000007 == 0xff, CustomError_b3512b0c());
        require(!(bytes1(store_ag)), CustomError_b3512b0c());
        require(((store_ag >> 0x01) < 0x20) == (bytes1(store_ag)), CustomError_b3512b0c());
        require(!(bytes1(store_ag)), CustomError_b3512b0c());
        require(0x01 == (bytes1(store_ag)), CustomError_b3512b0c());
        require(0 < (store_ag >> 0x01), CustomError_b3512b0c());
        require(((var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f))) < var_d), CustomError_b3512b0c());
        uint248 var_d = var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f));
        require(0x3100000000000000000000000000000000000000000000000000000000000001 == 0xff, CustomError_b3512b0c());
        require(!(bytes1(store_ah)), CustomError_b3512b0c());
        require(((store_ah >> 0x01) < 0x20) == (bytes1(store_ah)), CustomError_b3512b0c());
        require(!(bytes1(store_ah)), CustomError_b3512b0c());
        require(0x01 == (bytes1(store_ah)), CustomError_b3512b0c());
        require(0 < (store_ah >> 0x01), CustomError_b3512b0c());
        require(((var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f))) > 0xffffffffffffffff) | ((var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f))) < var_d), CustomError_b3512b0c());
        var_d = var_d + (uint248((((var_d + 0) + 0x20) - var_d) + 0x1f));
        require(((var_d + 0x20) > 0xffffffffffffffff) | ((var_d + 0x20) < var_d), CustomError_b3512b0c());
        var_d = var_d + 0x20;
        return abi.encodePacked(0x0f00000000000000000000000000000000000000000000000000000000000000, 0xe0, (uint248(0x1f + var_d.length) + (var_d + 0xe0) + 0x20) - var_d, block.chainid, address(this), 0, (uint248(0x1f + var_d.length) + (uint248(0x1f + var_d.length) + (var_d + 0xe0) + 0x20) + 0x20) - var_d, var_d.length, var_d.length, var_d.length);
        require(0x01 > 0x1f, CustomError_b3512b0c());
        if (((var_d + 0x40) > 0xffffffffffffffff) | ((var_d + 0x40) < var_d)) {
        }
    }
    
    /// @custom:selector    0x87aa8799
    /// @custom:signature   Unresolved_87aa8799() public payable
    function Unresolved_87aa8799() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(!(address(unresolved_4d4dc1c4)), CustomError_db294cc3());
        require(block.timestamp < unresolved_b1c8fffb, CustomError_db294cc3());
        pqVerifier = (address(unresolved_4d4dc1c4)) | (uint96(pqVerifier));
        unresolved_4d4dc1c4 = uint96(unresolved_4d4dc1c4);
        unresolved_b1c8fffb = 0;
        emit Event_477742cd(address(pqVerifier), address(unresolved_4d4dc1c4));
    }
    
    /// @custom:selector    0x1997286b
    /// @custom:signature   Unresolved_1997286b(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_1997286b(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0xb58652d8
    /// @custom:signature   Unresolved_b58652d8(address arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function Unresolved_b58652d8(address arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x60);
        require(arg0 - (address(arg0)));
        require(arg2 > 0xffffffffffffffff);
        address var_a = address(msg.sender);
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        require(!(storage_map_t[var_a] < (0x01 << (bytes1(storage_map_u[var_a])))), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        var_a = address(msg.sender);
        require((uint32(storage_map_u[var_a] >> 0x08) + 0x01) > 0xffffffff, CustomError_118f6218());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a];
        storage_map_u[var_a] = (uint248(storage_map_u[var_a])) | (bytes1(storage_map_b[var_a]));
        storage_map_u[var_a] = (uint224(storage_map_u[var_a])) | (uint32(((storage_map_u[var_a] >> 0x08) + 0x01) << 0x08));
        storage_map_t[var_a] = 0;
        storage_map_v[var_a] = uint248(storage_map_v[var_a]);
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_aba2dbd7(address(msg.sender), storage_map_b[var_a], 0x01 << (bytes1(storage_map_b[var_a])));
        require(!((arg2 + 0x80) < (0x01 << (bytes1(storage_map_b[var_a])))), CustomError_118f6218());
        var_a = 0x118f621800000000000000000000000000000000000000000000000000000000;
        require(arg2 + (arg2 + 0xa0) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0xa0) - (bytes1(storage_map_b[var_a])), CustomError_598862d1());
        var_a = uint32((storage_map_u[var_a] >> 0x08) + 0x01);
        var_a = (arg2 + 0x80) >> 0x08;
        require(storage_map_b[var_a] & (0x01 << (bytes1(arg2 + 0x80))), CustomError_a7a77970());
        require(arg2 + (arg2) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0x20) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0x40) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0xa0) > 0xffffffffffffffff);
        require(arg2 + (arg2) > 0x07ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
    }
    
    /// @custom:selector    0xa9059cbb
    /// @custom:signature   Unresolved_a9059cbb(address arg0, uint208 arg1) public payable returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint208", "bytes26", "int208"]
    function Unresolved_a9059cbb(address arg0, uint208 arg1) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(!(address(msg.sender)), CustomError_40a8c7d2());
        require(!(address(arg0)), CustomError_40a8c7d2());
        address var_a = address(msg.sender);
        require(bytes1(storage_map_b[var_a]), CustomError_40a8c7d2());
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_40a8c7d2());
        uint256 var_c = var_c + 0x80;
        require(var_c.length, CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(msg.sender))), CustomError_40a8c7d2());
        require(!(!(address(var_i)) == (address(msg.sender))), CustomError_40a8c7d2());
        require(!(address(var_i) == (address(msg.sender))), CustomError_40a8c7d2());
        store_c = 0;
        store_d = 0;
        store_e = 0;
        require(!(!address(msg.sender)), CustomError_e450d38c());
        var_a = address(msg.sender);
        require(storage_map_b[var_a] < arg1, CustomError_e450d38c());
        var_a = 0xe450d38c00000000000000000000000000000000000000000000000000000000;
        var_a = address(msg.sender);
        storage_map_b[var_a] = storage_map_b[var_a] - arg1;
        require(address(arg0), CustomError_6dfcc650());
        var_a = address(arg0);
        storage_map_b[var_a] = storage_map_b[var_a] + arg1;
        emit Transfer(address(msg.sender), address(arg0), arg1);
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(msg.sender)), CustomError_6dfcc650());
        require(!(address(arg0)), CustomError_6dfcc650());
        var_a = address(arg0);
        require(!(address(storage_map_b[var_a]) == (address(storage_map_b[var_a]))), CustomError_6dfcc650());
        require(arg1, CustomError_6dfcc650());
        require(address(storage_map_b[var_a]), CustomError_6dfcc650());
        require(arg1 > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_6dfcc650());
        var_a = 0x6dfcc65000000000000000000000000000000000000000000000000000000000;
        require(storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        var_a = keccak256(var_a);
        require(uint208(storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (uint208(arg1)) > 0xffffffffffffffffffffffffffffffffffffffffffffffffffff, CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!storage_map_b[var_a], CustomError_2520601d());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_2520601d());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_2520601d());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(uint48(var_c.length) > (uint48(block.timestamp)), CustomError_2520601d());
        var_a = 0x2520601d00000000000000000000000000000000000000000000000000000000;
        require(uint48(var_c.length) - (uint48(block.timestamp)), CustomError_1cb15d26());
        require((storage_map_b[var_a] + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > storage_map_b[var_a], CustomError_1cb15d26());
        var_a = keccak256(var_a);
        storage_map_g[var_a] = (uint48(storage_map_g[var_a])) | (uint208((storage_map_f[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg1) << 0x30));
        emit DelegateVotesChanged(address(storage_map_b[var_a]), uint208(var_i), uint208((storage_map_h[keccak256(var_a) + storage_map_b[var_a]] >> 0x30) - (arg1)));
        require(address(storage_map_b[var_a]), CustomError_1cb15d26());
        return 0x01;
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x40;
        require(!(storage_map_b[var_a] < 0x010000000000000000), CustomError_1cb15d26());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a] + 0x01;
        require(!(storage_map_b[var_a] < storage_map_b[var_a]), CustomError_1cb15d26());
        require(0, CustomError_1cb15d26());
        return 0x01;
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_1cb15d26());
        require(totalSupply > 0x0c9f2c9cd04674edea40000000, CustomError_9e79f854());
        require(totalSupply > (totalSupply + arg1), CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(var_c.length, CustomError_40a8c7d2());
        require(!var_c.length, CustomError_40a8c7d2());
    }
    
    /// @custom:selector    0xf76e95e5
    /// @custom:signature   remainingMintable() public view returns (uint256)
    function remainingMintable() public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        if (totalSupply < 0x0c9f2c9cd04674edea40000000) {
            return 0;
            if ((0x0c9f2c9cd04674edea40000000 - totalSupply) > 0x0c9f2c9cd04674edea40000000) {
                return 0x0c9f2c9cd04674edea40000000 - totalSupply;
            }
        }
    }
    
    /// @custom:selector    0x1bf82c98
    /// @custom:signature   Unresolved_1bf82c98(address arg0, uint256 arg1) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_1bf82c98(address arg0, uint256 arg1) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(((var_j + 0xe0) > 0xffffffffffffffff) | ((var_j + 0xe0) < var_j));
        return keccak256(var_m);
    }
    
    /// @custom:selector    0x70a08231
    /// @custom:signature   balanceOf(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function balanceOf(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0x4beb394c
    /// @custom:signature   quoteBuy(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function quoteBuy(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0);
        require(totalSupply > (totalSupply + arg0));
        require(0x0c9f2c9cd04674edea40000000 < (totalSupply + arg0));
        return abi.encodePacked(0, 0);
        require(totalSupply > (totalSupply + arg0));
        require(totalSupply > (totalSupply + (totalSupply + arg0)));
        require(((0x0f4240 * (totalSupply + (totalSupply + arg0))) / 0x0f4240) - (totalSupply + (totalSupply + arg0)));
        require(0x193e5939a08ce9dbd480000000 > (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))));
        require(arg0 | (((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) / arg0) == (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))));
        require((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) > ((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) + 0x01812f9cf7920e2b66973e2000000000));
        require((0x01812f9cf7920e2b66973e1fffffffff + (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))) > ((arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0))))) + 0x01812f9cf7920e2b66973e2000000000));
        return abi.encodePacked(0x01, (0x01812f9cf7920e2b66973e1fffffffff + (arg0 * (0x193e5939a08ce9dbd480000000 + (0x0f4240 * (totalSupply + (totalSupply + arg0)))))) / 0x01812f9cf7920e2b66973e2000000000);
        require(!arg0);
        return abi.encodePacked(0, 0);
    }
    
    /// @custom:selector    0x10f442a7
    /// @custom:signature   Unresolved_10f442a7(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_10f442a7(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_t[var_a];
    }
    
    /// @custom:selector    0x8e539e8c
    /// @custom:signature   Unresolved_8e539e8c(uint48 arg0) public view returns (uint208)
    /// @param              arg0 ["uint48", "bytes6", "int48"]
    function Unresolved_8e539e8c(uint48 arg0) public view returns (uint208) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_ecd3f81e());
        require(!(arg0 < (uint48(block.timestamp))), CustomError_ecd3f81e());
        require(arg0 > 0xffffffffffff, CustomError_6dfcc650());
        if (store_ai > 0x05) {
            require(store_ai > 0x05);
            require(!store_ai);
            require(store_ai >> 0x80);
            require((store_ai >> 0x80) >> 0x40);
            require(((store_ai >> 0x80) >> 0x40) >> 0x20);
            require((((store_ai >> 0x80) >> 0x40) >> 0x20) >> 0x10);
            require(((((store_ai >> 0x80) >> 0x40) >> 0x20) >> 0x10) >> 0x08);
            require((((((store_ai >> 0x80) >> 0x40) >> 0x20) >> 0x10) >> 0x08) >> 0x04);
            require(((((((store_ai >> 0x80) >> 0x40) >> 0x20) >> 0x10) >> 0x08) >> 0x04) >> 0x02);
            require((((((((store_ai >> 0x80) >> 0x40) >> 0x20) >> 0x10) >> 0x08) >> 0x04) >> 0x02) >> 0x01);
            require(!0x80000000000000000000000000000000);
        }
        require((store_ai - 0) > store_ai);
        var_a = 0x0a;
        require(0 == (uint48(arg0) < (uint48(storage_map_aj[var_a]))));
        require(0 < (store_ai - 0));
        require(0 & (store_ai - 0) > (0 & (store_ai - 0) + ((0 ^ (store_ai - 0)) >> 0x01)));
        var_a = 0x0a;
        require(0 == (uint48(arg0) < (uint48(storage_map_ak[var_a]))));
        require(0 & (store_ai - 0) + ((0 ^ (store_ai - 0)) >> 0x01) > (0 & (store_ai - 0) + ((0 ^ (store_ai - 0)) >> 0x01) + 0x01));
        require(store_ai - 0);
        require(((store_ai - 0) + 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) > (store_ai - 0));
        return uint208(store_al >> 0x30);
        return 0;
    }
    
    /// @custom:selector    0xdd62ed3e
    /// @custom:signature   allowance(address arg0, address arg1) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    function allowance(address arg0, address arg1) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(arg1 - (address(arg1)));
        var_a = address(arg1);
        return storage_map_b[var_a];
    }
    
    /// @custom:selector    0x476929aa
    /// @custom:signature   Unresolved_476929aa(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["bool", "uint8", "bytes1", "int8"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    function Unresolved_476929aa(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3, bool arg4, uint256 arg5) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg2 > 0xffffffffffffffff);
        require(store_a == 0x02, CustomError_3ee5aeb5());
        store_a = 0x02;
        address var_a = address(msg.sender);
        require(((var_k + 0x0100) > 0xffffffffffffffff) | ((var_k + 0x0100) < var_k), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        require(!(storage_map_t[var_a] < (0x01 << (bytes1(storage_map_u[var_a])))), CustomError_118f6218());
        var_a = address(msg.sender);
        require(!storage_map_b[var_a], CustomError_118f6218());
        var_a = address(msg.sender);
        require((uint32(storage_map_u[var_a] >> 0x08) + 0x01) > 0xffffffff, CustomError_118f6218());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_b[var_a] = storage_map_b[var_a];
        storage_map_u[var_a] = (uint248(storage_map_u[var_a])) | (bytes1(storage_map_b[var_a]));
        storage_map_u[var_a] = (uint224(storage_map_u[var_a])) | (uint32(((storage_map_u[var_a] >> 0x08) + 0x01) << 0x08));
        storage_map_t[var_a] = 0;
        storage_map_v[var_a] = uint248(storage_map_v[var_a]);
        var_a = address(msg.sender);
        storage_map_b[var_a] = 0;
        storage_map_b[var_a] = uint248(storage_map_b[var_a]);
        emit Event_aba2dbd7(address(msg.sender), storage_map_b[var_a], 0x01 << (bytes1(storage_map_b[var_a])));
        require(!((arg2 + 0x80) < (0x01 << (bytes1(storage_map_b[var_a])))), CustomError_118f6218());
        var_a = 0x118f621800000000000000000000000000000000000000000000000000000000;
        require(arg2 + (arg2 + 0xa0) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0xa0) - (bytes1(storage_map_b[var_a])), CustomError_598862d1());
        var_a = uint32((storage_map_u[var_a] >> 0x08) + 0x01);
        var_a = (arg2 + 0x80) >> 0x08;
        require(storage_map_b[var_a] & (0x01 << (bytes1(arg2 + 0x80))), CustomError_a7a77970());
        require(arg2 + (arg2) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0x20) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0x40) > 0xffffffffffffffff);
        require(arg2 + (arg2 + 0xa0) > 0xffffffffffffffff);
        require(arg2 + (arg2) > 0x07ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff);
    }
}