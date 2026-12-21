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
    uint256 public constant unresolved_f9ae1660 = 5184000;
    bytes public constant unresolved_8c854883 = 0xBytes([68, 101, 102, 101, 110, 115, 105, 118, 101, 32, 65, 110, 116, 97, 114, 99, 116, 105, 99, 32, 105, 99, 101, 32, 112, 114, 111, 116, 101, 99, 116, 105, 111, 110, 32, 111, 110, 108, 121, 58, 32, 40, 49, 41, 32, 112, 114, 111, 116, 101, 99, 116, 32, 105, 99, 101, 32, 102, 114, 111, 109, 32, 119, 97, 114, 109, 32, 111, 99, 101, 97, 110, 32, 119, 97, 116, 101, 114, 59, 32, 40, 50, 41, 32, 112, 114, 111, 116, 101, 99, 116, 32, 108, 97, 114, 103, 101, 32, 105, 99, 101, 47, 103, 108, 97, 99, 105, 101, 114, 32, 115, 112, 111, 116, 115, 32, 119, 105, 116, 104, 32, 100, 101, 102, 101, 110, 115, 105, 118, 101, 32, 115, 99, 105, 101, 110, 99, 101, 32, 102, 114, 111, 109, 32, 110, 117, 99, 108, 101, 97, 114, 45, 98, 108, 97, 115, 116, 47, 114, 97, 100, 105, 97, 116, 105, 111, 110, 47, 116, 104, 101, 114, 109, 97, 108, 45, 115, 104, 111, 99, 107, 32, 101, 102, 102, 101, 99, 116, 115, 44, 32, 78, 79, 32, 119, 101, 97, 112, 111, 110, 105, 122, 97, 116, 105, 111, 110, 59, 32, 40, 51, 41, 32, 99, 108, 111, 117, 100, 32, 113, 117, 97, 110, 116, 117, 109, 32, 99, 111, 109, 112, 117, 116, 105, 110, 103, 32, 115, 105, 109, 115, 32, 98, 121, 32, 114, 111, 98, 111, 116, 115, 32, 116, 111, 32, 104, 101, 108, 112, 32, 116, 104, 101, 32, 112, 114, 111, 106, 101, 99, 116, 32, 115, 117, 99, 99, 101, 101, 100, 46, 32, 70, 117, 110, 100, 115, 32, 117, 110, 108, 111, 99, 107, 32, 111, 110, 108, 121, 32, 97, 102, 116, 101, 114, 32, 53, 66, 32, 68, 65, 73, 32, 98, 111, 110, 100, 105, 110, 103, 45, 99, 117, 114, 118, 101, 32, 116, 97, 114, 103, 101, 116, 59, 32, 114, 101, 108, 101, 97, 115, 101, 115, 32, 114, 101, 113, 117, 105, 114, 101, 32, 112, 97, 115, 115, 101, 100, 32, 103, 111, 118, 101, 114, 110, 97, 110, 99, 101, 32, 43, 32, 114, 111, 98, 111, 116, 32, 80, 81, 67, 32, 97, 117, 116, 104, 32, 101, 118, 101, 114, 121, 32, 50, 32, 109, 111, 110, 116, 104, 115, 32, 43, 32, 116, 114, 97, 110, 99, 104, 101, 32, 116, 105, 109, 101, 111, 117, 116, 115, 46]);
    uint256 public constant unresolved_35e12aef = 1;
    uint256 public constant unresolved_439859b4 = 1;
    uint256 public constant unresolved_7bc9c837 = 100;
    uint256 public constant unresolved_856c075e = 1;
    uint256 public constant MAX_PROJECTS = 3;
    uint256 public constant unresolved_c6e5547b = 5000000000000000000000000000;
    uint256 public constant unresolved_487cc474 = 1001014672556140418273971261330510456146752568206;
    uint256 public constant unresolved_6e611f2d = 3;
    bytes public constant projectIds = 000000000000000000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000003;
    uint256 public constant unresolved_eb07ad2b = 50;
    uint256 public constant DAI = 1244916853298529880220974280737388995941582769569;
    uint256 public constant unresolved_49e28670 = 2;
    uint256 public constant EPOCH_LENGTH = 2592000;
    uint256 public constant VOTING_PERIOD = 604800;
    uint256 public constant OBS_TOKEN = 84084352361632758490604742879788493692980554440;
    uint256 public constant unresolved_90fe3a71 = 112883781583921638661728599526451439637763460242;
    uint256 public constant unresolved_be63f8ad = 50;
    
    mapping(bytes32 => bytes32) storage_map_u;
    mapping(bytes32 => bytes32) storage_map_bd;
    mapping(bytes32 => bytes32) storage_map_p;
    mapping(bytes32 => bytes32) storage_map_am;
    mapping(bytes32 => bytes32) storage_map_aj;
    mapping(bytes32 => bytes32) storage_map_as;
    mapping(bytes32 => bytes32) storage_map_ao;
    mapping(bytes32 => bytes32) storage_map_c;
    mapping(bytes32 => bytes32) storage_map_ap;
    mapping(bytes32 => bytes32) storage_map_au;
    uint256 public unresolved_261765a4;
    mapping(bytes32 => bytes32) storage_map_e;
    mapping(bytes32 => bytes32) storage_map_ak;
    mapping(bytes32 => bytes32) storage_map_t;
    mapping(bytes32 => bytes32) storage_map_at;
    bool public unresolved_928515c7;
    mapping(bytes32 => bytes32) storage_map_ba;
    mapping(bytes32 => bytes32) storage_map_d;
    mapping(bytes32 => bytes32) storage_map_k;
    mapping(bytes32 => bytes32) storage_map_bc;
    mapping(bytes32 => bytes32) storage_map_i;
    mapping(bytes32 => bytes32) storage_map_bb;
    mapping(bytes32 => bytes32) storage_map_bh;
    mapping(bytes32 => bytes32) storage_map_az;
    mapping(bytes32 => bytes32) storage_map_f;
    mapping(bytes32 => bytes32) storage_map_j;
    mapping(bytes32 => bytes32) storage_map_be;
    mapping(bytes32 => bytes32) storage_map_aa;
    mapping(bytes32 => bytes32) storage_map_av;
    mapping(bytes32 => bytes32) storage_map_n;
    mapping(bytes32 => bytes32) storage_map_b;
    uint256 public totalDaiRaised;
    bytes32 store_g;
    mapping(bytes32 => bytes32) storage_map_ar;
    mapping(bytes32 => bytes32) storage_map_ai;
    mapping(bytes32 => bytes32) storage_map_ah;
    mapping(bytes32 => bytes32) storage_map_s;
    mapping(bytes32 => bytes32) storage_map_w;
    mapping(bytes32 => bytes32) storage_map_ay;
    mapping(bytes32 => bytes32) storage_map_ac;
    uint256 public unresolved_0a39f528;
    uint256 unresolved_b1dcac0ae;
    mapping(bytes32 => bytes32) storage_map_m;
    mapping(bytes32 => bytes32) storage_map_ax;
    uint256 public unresolved_3909f7c8;
    mapping(bytes32 => bytes32) storage_map_q;
    uint256 public proposalCount;
    mapping(bytes32 => bytes32) storage_map_v;
    mapping(bytes32 => bytes32) storage_map_an;
    mapping(bytes32 => bytes32) storage_map_l;
    mapping(bytes32 => bytes32) storage_map_r;
    mapping(bytes32 => bytes32) storage_map_ab;
    mapping(bytes32 => bytes32) storage_map_af;
    mapping(bytes32 => bytes32) storage_map_al;
    mapping(bytes32 => bytes32) storage_map_bf;
    bool public unresolved_b1dcac0a;
    uint256 public unresolved_752debbb;
    mapping(bytes32 => bytes32) storage_map_aw;
    mapping(bytes32 => bytes32) storage_map_o;
    mapping(bytes32 => bytes32) storage_map_aq;
    mapping(bytes32 => bytes32) storage_map_bg;
    mapping(bytes32 => bytes32) storage_map_ad;
    
    event Event_0ef63819();
    event ProposalCanceled(uint256);
    event Event_d47dc736();
    event Event_3e6f6b86();
    event Event_41878b9c();
    event Event_2ac4c50b();
    event Event_3eea0ecb();
    error ProposalNotPassed();
    
    /// @custom:selector    0x7945d63c
    /// @custom:signature   Unresolved_7945d63c(uint256 arg0, uint256 arg1, address arg2, uint256 arg3) public view
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_7945d63c(uint256 arg0, uint256 arg1, address arg2, uint256 arg3) public view {
        require(arg2 == (address(arg2)));
        require(!arg3 > 0xffffffffffffffff);
        require(!(arg3) > 0xffffffffffffffff);
        uint256 var_a = arg0;
        require(0 - storage_map_b[var_a], CustomError_77019677());
        var_a = arg0;
        require(!(bytes1(storage_map_c[var_a])), CustomError_77019677());
        require(!(bytes1(storage_map_c[var_a] / 0x0100)), CustomError_77019677());
        require(0 - arg1, CustomError_ec25802c());
        require(address(arg2), CustomError_ec25802c());
        require(storage_map_d[var_a], CustomError_ec25802c());
        require(!(arg1 > (storage_map_e[var_a] / (storage_map_d[var_a]))), CustomError_ec25802c());
        require(!(storage_map_f[var_a] > (arg1 + (storage_map_f[var_a]))), CustomError_54598b2b());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!((arg1 + (storage_map_f[var_a])) > (storage_map_e[var_a])), CustomError_54598b2b());
        require(0x278d00, CustomError_d56cdf68());
        var_a = block.timestamp / 0x278d00;
        require(!(storage_map_b[var_a] > (0x32 + storage_map_b[var_a])), CustomError_d56cdf68());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!((0x32 + storage_map_b[var_a]) > 0x64), CustomError_d56cdf68());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(!bytes1(storage_map_c[var_a])), CustomError_77019677());
    }
    
    /// @custom:selector    0x76671808
    /// @custom:signature   currentEpoch() public view returns (uint256)
    function currentEpoch() public view returns (uint256) {
        if (0x278d00) {
            return block.timestamp / 0x278d00;
        }
    }
    
    /// @custom:selector    0x9acfd2cd
    /// @custom:signature   Unresolved_9acfd2cd(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_9acfd2cd(address arg0) public view returns (uint256) {
        require(arg0 == (address(arg0)));
        require(0x278d00);
        var_a = block.timestamp / 0x278d00;
        require(storage_map_b[var_a] < 0x64);
        return 0;
        require(!(0x64 - storage_map_b[var_a]) > 0x64);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return 0x64 - storage_map_b[var_a];
    }
    
    /// @custom:selector    0x2a67d080
    /// @custom:signature   depositOBS(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function depositOBS(uint256 arg0) public payable {
        require(0x01 == store_g, CustomError_90b8ec18());
        store_g = 0x02;
        require(0 - arg0, CustomError_90b8ec18());
        uint256 var_d = 0x64 + (var_e - var_e);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).transfer(0);
        require(ret0.length == 0, CustomError_90b8ec18());
        emit Event_0ef63819(msg.sender, arg0);
        store_g = 0x01;
        require(!var_j);
        require(!((0x80 + var_j) - 0x80) < 0x20);
        require(var_d == var_d);
        var_e = var_e + (uint248(ret0.length + 0x3f));
        emit Event_0ef63819(msg.sender, arg0);
        store_g = 0x01;
        require(!var_e.length, CustomError_90b8ec18());
        require(!var_e.length, CustomError_90b8ec18());
        emit Event_0ef63819(msg.sender, arg0);
        store_g = 0x01;
    }
    
    /// @custom:selector    0x013cf08b
    /// @custom:signature   proposals(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function proposals(uint256 arg0) public view returns (bool) {
        uint256 var_b = arg0;
        require(bytes1(storage_map_i[var_b]));
        require(bytes1(storage_map_i[var_b]) - ((storage_map_i[var_b] >> 0x01) < 0x20));
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint256 var_d = var_d + (0x20 + (((0x1f + (storage_map_i[var_b] >> 0x01)) / 0x20) * 0x20));
        require(bytes1(storage_map_i[var_b]));
        require(bytes1(storage_map_i[var_b]) - ((storage_map_i[var_b] >> 0x01) < 0x20));
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_i[var_b]) >> 0x01);
        require(0x1f < (storage_map_i[var_b] >> 0x01));
        var_b = keccak256(var_b) + 0x05;
        require((0x20 + var_d) + (storage_map_i[var_b] >> 0x01) > (0x20 + (0x20 + var_d)));
        return abi.encodePacked(storage_map_j[var_b], address(storage_map_k[var_b]), storage_map_l[var_b], storage_map_m[var_b], address(storage_map_n[var_b]), 0x01a0, storage_map_o[var_b], storage_map_p[var_b], storage_map_q[var_b], storage_map_r[var_b], !(!bytes1(storage_map_s[var_b])), !(!bytes1(storage_map_s[var_b] / 0x0100)), storage_map_t[var_b], var_d.length);
    }
    
    /// @custom:selector    0x3b4b6d3c
    /// @custom:signature   Unresolved_3b4b6d3c(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_3b4b6d3c(uint256 arg0) public view returns (uint256) {
        var_a = storage_map_c[var_a];
        require(!0x01 > (storage_map_u[var_a] + 0x01));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return keccak256(var_q);
    }
    
    /// @custom:selector    0x8e3abd59
    /// @custom:signature   Unresolved_8e3abd59(uint256 arg0, uint256 arg1) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_8e3abd59(uint256 arg0, uint256 arg1) public payable {
        require(!arg1 > 0xffffffffffffffff);
        require(!(arg1) > 0xffffffffffffffff);
        require(0x01 == store_g, CustomError_51618d53());
        store_g = 0x02;
        require(bytes1(unresolved_928515c7), CustomError_51618d53());
        require(bytes1(unresolved_b1dcac0a / 0x0100), CustomError_51618d53());
        uint256 var_a = arg0;
        require(0 - storage_map_b[var_a], CustomError_51618d53());
        require(!(bytes1(storage_map_aa[var_a])), CustomError_51618d53());
        require(!(bytes1(storage_map_aa[var_a] / 0x0100)), CustomError_7fe099a0());
        var_a = arg0;
        require(!storage_map_b[var_a], CustomError_66ebab8e());
        require(bytes1(storage_map_aa[var_a] / 0x0100), CustomError_66ebab8e());
        require(!(bytes1(storage_map_aa[var_a] / 0x0100)), CustomError_66ebab8e());
        require(0, CustomError_66ebab8e());
        var_a = storage_map_c[var_a];
        require(0 - storage_map_b[var_a], CustomError_66ebab8e());
        require(bytes1(storage_map_c[var_a]), CustomError_66ebab8e());
        require(!(bytes1(storage_map_c[var_a] / 0x0100)), CustomError_66ebab8e());
        require(!unresolved_261765a4, CustomError_ae765b36());
        require(!(unresolved_261765a4 > (0x4f1a00 + unresolved_261765a4)), CustomError_ae765b36());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(block.timestamp < (0x4f1a00 + unresolved_261765a4)), CustomError_ae765b36());
        require(!(storage_map_ab[var_a]), CustomError_ec25802c());
        require(storage_map_ac[var_a] < (storage_map_d[var_a]), CustomError_ec25802c());
        require(!(0x01 > (storage_map_ac[var_a] + 0x01)), CustomError_ec25802c());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(storage_map_d[var_a], CustomError_ec25802c());
        require(!(storage_map_e[var_a] > (storage_map_e[var_a] / (storage_map_d[var_a]))), CustomError_ec25802c());
        require(!(storage_map_f[var_a] > (storage_map_e[var_a] + (storage_map_f[var_a]))), CustomError_54598b2b());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_e[var_a] + (storage_map_f[var_a]) > (storage_map_e[var_a])), CustomError_54598b2b());
        address var_e = address(this);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_70a08231(var_e); // staticcall
        uint256 var_f = var_f + (uint248(ret0.length + 0x1f));
        require(!(((var_f + ret0.length) - var_f) < 0x20), CustomError_54598b2b());
        require(!(storage_map_e[var_a] > var_f.length), CustomError_54598b2b());
        var_a = keccak256(var_r);
        require(!(bytes1(storage_map_b[var_a])), CustomError_eae13ce1());
        require(bytes1(unresolved_b1dcac0ae), CustomError_eae13ce1());
        require(bytes1(unresolved_b1dcac0ae) - ((unresolved_b1dcac0ae >> 0x01) < 0x20), CustomError_eae13ce1());
        var_f = var_f + (0x20 + (((0x1f + (unresolved_b1dcac0ae >> 0x01)) / 0x20) * 0x20));
        require(bytes1(unresolved_b1dcac0ae), CustomError_eae13ce1());
        require(bytes1(unresolved_b1dcac0ae) - ((unresolved_b1dcac0ae >> 0x01) < 0x20), CustomError_eae13ce1());
        require(!(unresolved_b1dcac0ae >> 0x01), CustomError_eae13ce1());
        require(0x1f < (unresolved_b1dcac0ae >> 0x01), CustomError_eae13ce1());
        var_a = 0x01;
        require((0x20 + var_f) + (unresolved_b1dcac0ae >> 0x01) > (0x20 + (0x20 + var_f)), CustomError_eae13ce1());
        require(0 - var_f.length, CustomError_eae13ce1());
        require(0, CustomError_eae13ce1());
        var_a = keccak256(var_r);
        storage_map_b[var_a] = 0x01 | (uint248(storage_map_b[var_a]));
        storage_map_aa[var_a] = 0x01 | (uint248(storage_map_aa[var_a]));
        require(!(storage_map_w[var_a] > (storage_map_e[var_a] + (storage_map_w[var_a]))), CustomError_eae13ce1());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        if (block.timestamp > (storage_map_af[var_a])) {
        }
        if (!storage_map_b[var_a]) {
            require(!storage_map_b[var_a], CustomError_be8aa6fc());
        }
    }
    
    /// @custom:selector    0xddb90a81
    /// @custom:signature   Unresolved_ddb90a81(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_ddb90a81(uint256 arg0) public view returns (bool) {
        uint256 var_b = arg0;
        return !(!bytes1(storage_map_j[var_b]));
    }
    
    /// @custom:selector    0xdee01669
    /// @custom:signature   Unresolved_dee01669() public view returns (uint256)
    function Unresolved_dee01669() public view returns (uint256) {
        if (unresolved_b1dcac0ag < 0x1027e72f1f12813088000000) {
            return 0x2710;
            if ((unresolved_b1dcac0ag == ((unresolved_b1dcac0ag * 0x2710) / 0x2710)) | !0x2710) {
                if (0x1027e72f1f12813088000000) {
                    return (unresolved_b1dcac0ag * 0x2710) / 0x1027e72f1f12813088000000;
                }
            }
        }
    }
    
    /// @custom:selector    0xe0a8f6f5
    /// @custom:signature   cancelProposal(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function cancelProposal(uint256 arg0) public payable {
        uint256 var_a = arg0;
        require(0 - storage_map_b[var_a], CustomError_51618d53());
        require(msg.sender == (address(storage_map_ah[var_a])), CustomError_51618d53());
        require(!(!0xaf570ce3b32d765b1236635b0f541a7487a1fb8e == msg.sender), CustomError_51618d53());
        require(!(bytes1(storage_map_aa[var_a])), CustomError_51618d53());
        require(!(bytes1(storage_map_aa[var_a] / 0x0100)), CustomError_7fe099a0());
        storage_map_aa[var_a] = 0x0100 | (uint248(storage_map_aa[var_a]));
        emit ProposalCanceled(arg0);
        require(!(!msg.sender == (address(storage_map_ah[var_a]))), CustomError_5b5c4d76());
    }
    
    /// @custom:selector    0x824ea8ed
    /// @custom:signature   canExecuteProposal(uint256 arg0) public payable returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function canExecuteProposal(uint256 arg0) public payable returns (bool) {
        uint256 var_a = arg0;
        require(0 - storage_map_b[var_a]);
        require(!bytes1(storage_map_aa[var_a]));
        uint256 var_c = 0x40 + var_c;
        return abi.encodePacked(0, 0x40, var_c.length);
        return abi.encodePacked(0, 0x40, var_c.length, var_l);
        require(!bytes1(storage_map_aa[var_a] / 0x0100));
        require(bytes1(unresolved_928515c7));
        require(bytes1(unresolved_b1dcac0a / 0x0100));
        var_a = arg0;
        require(!storage_map_b[var_a]);
        require(bytes1(storage_map_aa[var_a] / 0x0100));
        require(!bytes1(storage_map_aa[var_a] / 0x0100));
        require(0);
        var_a = storage_map_c[var_a];
        require(!storage_map_b[var_a]);
        require(!bytes1(storage_map_c[var_a]));
        require(!bytes1(storage_map_c[var_a] / 0x0100));
        require(!unresolved_261765a4);
        require(!unresolved_261765a4 > (0x4f1a00 + unresolved_261765a4));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!block.timestamp < (0x4f1a00 + unresolved_261765a4));
        require(!storage_map_ab[var_a]);
        require(!storage_map_ab[var_a]);
        require(storage_map_ac[var_a] < (storage_map_d[var_a]));
        require(storage_map_d[var_a]);
        require(!(storage_map_e[var_a]) > (storage_map_e[var_a] / (storage_map_d[var_a])));
        require(!(storage_map_f[var_a]) > (storage_map_e[var_a] + (storage_map_f[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_e[var_a] + (storage_map_f[var_a])) > (storage_map_e[var_a]));
        address var_n = address(this);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).balanceOf(var_n); // staticcall
        var_c = var_c + (uint248(ret0.length + 0x1f));
        if (!((var_c + ret0.length) - var_c) < 0x20) {
            require(!((var_c + ret0.length) - var_c) < 0x20);
        }
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        if (storage_map_c[var_a]) {
        }
        if (block.timestamp > (storage_map_af[var_a])) {
            if (!(storage_map_ai[var_a]) > (storage_map_aj[var_a] + (storage_map_ai[var_a]))) {
                var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
                require(block.timestamp > (storage_map_af[var_a]));
            }
            require(!(storage_map_ai[var_a]) > (storage_map_aj[var_a] + (storage_map_ai[var_a])));
            require(!storage_map_b[var_a]);
        }
    }
    
    /// @custom:selector    0x75cc4328
    /// @custom:signature   Unresolved_75cc4328(uint256 arg0, uint256 arg1, uint256 arg2) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_75cc4328(uint256 arg0, uint256 arg1, uint256 arg2) public payable {
        require(!arg0 > 0xffffffffffffffff);
        require(!(arg0) > 0xffffffffffffffff);
        require(0xaf570ce3b32d765b1236635b0f541a7487a1fb8e == msg.sender, CustomError_1ee16775());
        require(!(bytes1(unresolved_b1dcac0a)), CustomError_1ee16775());
        require(0 - (arg0), CustomError_4f42be3d());
        require(!(arg0 > 0xffffffffffffffff), CustomError_4f42be3d());
        require(bytes1(unresolved_b1dcac0ae), CustomError_4f42be3d());
        require(bytes1(unresolved_b1dcac0ae) - ((unresolved_b1dcac0ae >> 0x01) < 0x20), CustomError_4f42be3d());
        require(!((unresolved_b1dcac0ae >> 0x01) > 0x1f), CustomError_4f42be3d());
        var_b = 0x01;
        require(!(arg0 < 0x20), CustomError_4f42be3d());
        require(!(keccak256(var_b) + ((arg0 + 0x1f) >> 0x05) < (keccak256(var_b) + (((unresolved_b1dcac0ae >> 0x01) + 0x1f) >> 0x05))), CustomError_4f42be3d());
        require((arg0 > 0x1f) == 0x01, CustomError_4f42be3d());
        var_b = 0x01;
        require(!(0 < (uint248(arg0))), CustomError_4f42be3d());
        require(!(uint248(arg0) < (arg0)), CustomError_4f42be3d());
        storage_map_j[var_b] = ((arg0 + 0x20) + 0) & (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (bytes1(arg0 << 0x03))));
        unresolved_b1dcac0ae = (arg0 << 0x01) + 0x01;
        unresolved_3909f7c8 = arg1;
        unresolved_752debbb = arg2;
        unresolved_b1dcac0a = 0x0100 | (uint248(unresolved_b1dcac0a));
        emit Event_d47dc736(arg1, arg2, 0x20, (arg0));
        unresolved_b1dcac0ae = (arg0 << 0x01) + 0x01;
        unresolved_3909f7c8 = arg1;
        unresolved_752debbb = arg2;
        unresolved_b1dcac0a = 0x0100 | (uint248(unresolved_b1dcac0a));
        emit Event_d47dc736(arg1, arg2, 0x20, (arg0));
        require(!(arg0), CustomError_4f42be3d());
        unresolved_b1dcac0ae = (arg0 << 0x01) | (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (arg0 << 0x03)) & (0 + (arg0 + 0x20)));
        unresolved_3909f7c8 = arg1;
        unresolved_752debbb = arg2;
        unresolved_b1dcac0a = 0x0100 | (uint248(unresolved_b1dcac0a));
        emit Event_d47dc736(arg1, arg2, 0x20, (arg0));
        unresolved_b1dcac0ae = (arg0 << 0x01) | (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (arg0 << 0x03)) & (0));
        unresolved_3909f7c8 = arg1;
        unresolved_752debbb = arg2;
        unresolved_b1dcac0a = 0x0100 | (uint248(unresolved_b1dcac0a));
        emit Event_d47dc736(arg1, arg2, 0x20, (arg0));
    }
    
    /// @custom:selector    0xd46a5d7e
    /// @custom:signature   Unresolved_d46a5d7e(uint256 arg0, uint256 arg1, uint256 arg2) public view
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_d46a5d7e(uint256 arg0, uint256 arg1, uint256 arg2) public view {
        require(arg1 == arg1);
        uint256 var_a = arg0;
        require(0 - storage_map_b[var_a], CustomError_7fe099a0());
        require(!(bytes1(storage_map_aa[var_a] / 0x0100)), CustomError_7fe099a0());
        require(block.timestamp < (storage_map_ac[var_a]), CustomError_7becc13f());
        require(!(block.timestamp < (storage_map_ac[var_a])), CustomError_7becc13f());
        require(0 - arg2, CustomError_7c9a1cf9());
        var_a = msg.sender;
        require(!storage_map_b[var_a], CustomError_7c9a1cf9());
        require(0x278d00, CustomError_d56cdf68());
        var_a = block.timestamp / 0x278d00;
        require(!(storage_map_b[var_a] > (arg2 + storage_map_b[var_a])), CustomError_d56cdf68());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!((arg2 + storage_map_b[var_a]) > 0x64), CustomError_d56cdf68());
        require(!(block.timestamp > (storage_map_af[var_a])), CustomError_7becc13f());
    }
    
    /// @custom:selector    0x7eae1911
    /// @custom:signature   proposalPassed(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function proposalPassed(uint256 arg0) public view returns (bool) {
        uint256 var_a = arg0;
        require(!storage_map_b[var_a]);
        require(bytes1(storage_map_aa[var_a] / 0x0100));
        require(!bytes1(storage_map_aa[var_a] / 0x0100));
        return 0;
        require(block.timestamp > (storage_map_af[var_a]));
        return 0;
        require(!(storage_map_ai[var_a]) > (storage_map_aj[var_a] + (storage_map_ai[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_aj[var_a] + (storage_map_ai[var_a])) < 0x32);
        return !(!(storage_map_ak[var_a]) > (storage_map_al[var_a]));
        return 0;
        require(!storage_map_b[var_a]);
        require(storage_map_b[var_a]);
        return 0;
    }
    
    /// @custom:selector    0xb267223e
    /// @custom:signature   Unresolved_b267223e(address arg0, uint256 arg1) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_b267223e(address arg0, uint256 arg1) public view returns (uint256) {
        require(arg0 == (address(arg0)));
        address var_b = arg0;
        var_b = arg1;
        return storage_map_j[var_b];
    }
    
    /// @custom:selector    0x942e4777
    /// @custom:signature   Unresolved_942e4777(uint256 arg0, uint256 arg1) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_942e4777(uint256 arg0, uint256 arg1) public view returns (bool) {
        require(!arg1 > 0xffffffffffffffff);
        require(!(arg1) > 0xffffffffffffffff);
        require(bytes1(unresolved_b1dcac0ae));
        require(bytes1(unresolved_b1dcac0ae) - ((unresolved_b1dcac0ae >> 0x01) < 0x20));
        uint256 var_c = var_c + (0x20 + (((0x1f + (unresolved_b1dcac0ae >> 0x01)) / 0x20) * 0x20));
        require(bytes1(unresolved_b1dcac0ae));
        require(bytes1(unresolved_b1dcac0ae) - ((unresolved_b1dcac0ae >> 0x01) < 0x20));
        require(!unresolved_b1dcac0ae >> 0x01);
        require(0x1f < (unresolved_b1dcac0ae >> 0x01));
        var_a = 0x01;
        require((0x20 + var_c) + (unresolved_b1dcac0ae >> 0x01) > (0x20 + (0x20 + var_c)));
        require(0 - var_c.length);
        return 0;
    }
    
    /// @custom:selector    0xc7f758a8
    /// @custom:signature   getProposal(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProposal(uint256 arg0) public view returns (bool) {
        uint256 var_o = arg0;
        require(bytes1(storage_map_ar[var_o]));
        require(bytes1(storage_map_ar[var_o]) - ((storage_map_ar[var_o] >> 0x01) < 0x20));
        var_o = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_a = var_a + (0x20 + (((0x1f + (storage_map_ar[var_o] >> 0x01)) / 0x20) * 0x20));
        require(bytes1(storage_map_ar[var_o]));
        require(bytes1(storage_map_ar[var_o]) - ((storage_map_ar[var_o] >> 0x01) < 0x20));
        var_o = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_ar[var_o]) >> 0x01);
        require(0x1f < (storage_map_ar[var_o] >> 0x01));
        var_o = keccak256(var_o) + 0x05;
        require((0x20 + var_a) + (storage_map_ar[var_o] >> 0x01) > (0x20 + (0x20 + var_a)));
        require(!0 < (var_ar));
        return abi.encodePacked(0x20, var_a.length, address(var_bh), var_bi, var_bj, address(var_bk), 0x01a0, var_bl, var_bm, var_bn, var_bo, !(!var_bp), !(!var_bq), var_br, var_bs);
    }
    
    /// @custom:selector    0xf0f3f2c8
    /// @custom:signature   getProject(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function getProject(uint256 arg0) public view returns (bool) {
        uint256 var_l = arg0;
        require(bytes1(storage_map_az[var_l]));
        require(bytes1(storage_map_az[var_l]) - ((storage_map_az[var_l] >> 0x01) < 0x20));
        var_l = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_a = var_a + (0x20 + (((0x1f + (storage_map_az[var_l] >> 0x01)) / 0x20) * 0x20));
        require(bytes1(storage_map_az[var_l]));
        require(bytes1(storage_map_az[var_l]) - ((storage_map_az[var_l] >> 0x01) < 0x20));
        var_l = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_az[var_l]) >> 0x01);
        require(0x1f < (storage_map_az[var_l] >> 0x01));
        var_l = keccak256(var_l) + 0x01;
        require((0x20 + var_a) + (storage_map_az[var_l] >> 0x01) > (0x20 + (0x20 + var_a)));
        require(!0 < (var_ad));
        return abi.encodePacked(0x20, var_a.length, 0x0140, !(!var_av), !(!var_aw), var_ax, var_ay, var_az, var_ba, var_bb, var_bc, var_bd);
    }
    
    /// @custom:selector    0xc451b331
    /// @custom:signature   Unresolved_c451b331() public view returns (bytes memory)
    function Unresolved_c451b331() public view returns (bytes memory) {
        if (unresolved_b1dcac0ae) {
            if (unresolved_b1dcac0ae - ((unresolved_b1dcac0ae >> 0x01) < 0x20)) {
                uint256 var_c = var_c + (0x20 + (((0x1f + (unresolved_b1dcac0ae >> 0x01)) / 0x20) * 0x20));
                if (unresolved_b1dcac0ae) {
                    if (unresolved_b1dcac0ae - ((unresolved_b1dcac0ae >> 0x01) < 0x20)) {
                        if (!unresolved_b1dcac0ae >> 0x01) {
                            if (0x1f < (unresolved_b1dcac0ae >> 0x01)) {
                                var_a = 0x01;
                                if ((0x20 + var_c) + (unresolved_b1dcac0ae >> 0x01) > (0x20 + (0x20 + var_c))) {
                                    return abi.encodePacked(0x20, var_c.length);
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    
    /// @custom:selector    0x84345fa0
    /// @custom:signature   Unresolved_84345fa0(address arg0) public pure
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_84345fa0(address arg0) public pure {
        require(arg0 == (address(arg0)));
    }
    
    /// @custom:selector    0x107046bd
    /// @custom:signature   projects(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function projects(uint256 arg0) public view returns (bool) {
        uint256 var_b = arg0;
        require(bytes1(storage_map_k[var_b]));
        require(bytes1(storage_map_k[var_b]) - ((storage_map_k[var_b] >> 0x01) < 0x20));
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint256 var_d = var_d + (0x20 + (((0x1f + (storage_map_k[var_b] >> 0x01)) / 0x20) * 0x20));
        require(bytes1(storage_map_k[var_b]));
        require(bytes1(storage_map_k[var_b]) - ((storage_map_k[var_b] >> 0x01) < 0x20));
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_k[var_b]) >> 0x01);
        require(0x1f < (storage_map_k[var_b] >> 0x01));
        var_b = keccak256(var_b) + 0x01;
        require((0x20 + var_d) + (storage_map_k[var_b] >> 0x01) > (0x20 + (0x20 + var_d)));
        return abi.encodePacked(storage_map_j[var_b], 0x0140, !(!bytes1(storage_map_l[var_b])), !(!bytes1(storage_map_l[var_b] / 0x0100)), storage_map_m[var_b], storage_map_n[var_b], storage_map_i[var_b], storage_map_o[var_b], storage_map_p[var_b], storage_map_q[var_b], var_d.length);
    }
    
    /// @custom:selector    0x929aa892
    /// @custom:signature   Unresolved_929aa892() public payable
    function Unresolved_929aa892() public payable {
        require(0xaf570ce3b32d765b1236635b0f541a7487a1fb8e == msg.sender, CustomError_1ee16775());
        require(!(bytes1(unresolved_b1dcac0a)), CustomError_1ee16775());
        require(bytes1(unresolved_b1dcac0a / 0x0100), CustomError_4838f75c());
        unresolved_b1dcac0a = 0x01 | (uint248(unresolved_b1dcac0a));
        emit Event_3e6f6b86(msg.sender, block.timestamp);
    }
    
    /// @custom:selector    0xa40c4a74
    /// @custom:signature   Unresolved_a40c4a74() public payable returns (uint256)
    function Unresolved_a40c4a74() public payable returns (uint256) {
        address var_b = address(this);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_70a08231(var_b); // staticcall
        uint256 var_c = var_c + (uint248(ret0.length + 0x1f));
        require(!((var_c + ret0.length) - var_c) < 0x20);
        return var_c.length;
    }
    
    /// @custom:selector    0x05b57c34
    /// @custom:signature   Unresolved_05b57c34(uint256 arg0, uint256 arg1, uint256 arg2) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_05b57c34(uint256 arg0, uint256 arg1, uint256 arg2) public payable {
        require(!arg0 > 0xffffffffffffffff);
        require(!(arg0) > 0xffffffffffffffff);
        require(0xaf570ce3b32d765b1236635b0f541a7487a1fb8e == msg.sender, CustomError_1ee16775());
        require(!(bytes1(unresolved_b1dcac0a)), CustomError_1ee16775());
        require(0 - (arg0), CustomError_4f42be3d());
        require(!(arg0 > 0xffffffffffffffff), CustomError_4f42be3d());
        require(bytes1(unresolved_b1dcac0ae), CustomError_4f42be3d());
        require(bytes1(unresolved_b1dcac0ae) - ((unresolved_b1dcac0ae >> 0x01) < 0x20), CustomError_4f42be3d());
        require(!((unresolved_b1dcac0ae >> 0x01) > 0x1f), CustomError_4f42be3d());
        var_b = 0x01;
        require(!(arg0 < 0x20), CustomError_4f42be3d());
        require(!(keccak256(var_b) + ((arg0 + 0x1f) >> 0x05) < (keccak256(var_b) + (((unresolved_b1dcac0ae >> 0x01) + 0x1f) >> 0x05))), CustomError_4f42be3d());
        require((arg0 > 0x1f) == 0x01, CustomError_4f42be3d());
        var_b = 0x01;
        require(!(0 < (uint248(arg0))), CustomError_4f42be3d());
        require(!(uint248(arg0) < (arg0)), CustomError_4f42be3d());
        storage_map_j[var_b] = ((arg0 + 0x20) + 0) & (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (bytes1(arg0 << 0x03))));
        unresolved_b1dcac0ae = (arg0 << 0x01) + 0x01;
        unresolved_3909f7c8 = arg1;
        unresolved_752debbb = arg2;
        unresolved_b1dcac0a = 0x0100 | (uint248(unresolved_b1dcac0a));
        emit Event_2ac4c50b(arg1, arg2, 0x20, (arg0));
        unresolved_b1dcac0ae = (arg0 << 0x01) + 0x01;
        unresolved_3909f7c8 = arg1;
        unresolved_752debbb = arg2;
        unresolved_b1dcac0a = 0x0100 | (uint248(unresolved_b1dcac0a));
        emit Event_2ac4c50b(arg1, arg2, 0x20, (arg0));
        require(!(arg0), CustomError_4f42be3d());
        unresolved_b1dcac0ae = (arg0 << 0x01) | (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (arg0 << 0x03)) & (0 + (arg0 + 0x20)));
        unresolved_3909f7c8 = arg1;
        unresolved_752debbb = arg2;
        unresolved_b1dcac0a = 0x0100 | (uint248(unresolved_b1dcac0a));
        emit Event_2ac4c50b(arg1, arg2, 0x20, (arg0));
        unresolved_b1dcac0ae = (arg0 << 0x01) | (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (arg0 << 0x03)) & (0));
        unresolved_3909f7c8 = arg1;
        unresolved_752debbb = arg2;
        unresolved_b1dcac0a = 0x0100 | (uint248(unresolved_b1dcac0a));
        emit Event_2ac4c50b(arg1, arg2, 0x20, (arg0));
    }
    
    /// @custom:selector    0x384f025b
    /// @custom:signature   Unresolved_384f025b() public payable
    function Unresolved_384f025b() public payable {
        address var_b = address(this);
        (bool success, bytes memory ret0) = address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).Unresolved_70a08231(var_b); // staticcall
        uint256 var_c = var_c + (uint248(ret0.length + 0x1f));
        require(!((var_c + ret0.length) - var_c) < 0x20);
        require(!var_c.length > unresolved_b1dcac0ag);
        require(bytes1(unresolved_928515c7));
        require(bytes1(unresolved_928515c7));
        unresolved_928515c7 = 0x01 | (uint248(unresolved_928515c7));
        emit Event_41878b9c(unresolved_b1dcac0ag, block.timestamp);
        require(unresolved_b1dcac0ag < 0x1027e72f1f12813088000000);
        unresolved_928515c7 = 0x01 | (uint248(unresolved_928515c7));
        emit Event_41878b9c(unresolved_b1dcac0ag, block.timestamp);
    }
    
    /// @custom:selector    0x0b8b1e25
    /// @custom:signature   contributeDAI(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function contributeDAI(uint256 arg0) public payable {
        require(0x01 == store_g, CustomError_90b8ec18());
        store_g = 0x02;
        require(0 - arg0, CustomError_90b8ec18());
        uint256 var_c = arg0;
        uint256 var_d = 0x64 + (var_e - var_e);
        (bool success, bytes memory ret0) = address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).transfer(0);
        require(ret0.length == 0, CustomError_90b8ec18());
        require(!unresolved_b1dcac0ag > (arg0 + unresolved_b1dcac0ag));
        unresolved_b1dcac0ag = var_c + unresolved_b1dcac0ag;
        emit Event_3eea0ecb(msg.sender, arg0, unresolved_b1dcac0ag);
        require(bytes1(unresolved_928515c7));
        require(bytes1(unresolved_928515c7));
        store_g = 0x01;
        unresolved_928515c7 = store_g | (uint248(unresolved_928515c7));
        emit Event_41878b9c(unresolved_b1dcac0ag, block.timestamp);
        store_g = 0x01;
        require(unresolved_b1dcac0ag < 0x1027e72f1f12813088000000);
        unresolved_928515c7 = store_g | (uint248(unresolved_928515c7));
        emit Event_41878b9c(unresolved_b1dcac0ag, block.timestamp);
        store_g = 0x01;
        store_g = 0x01;
        require(!var_m);
        require(!((0x80 + var_m) - 0x80) < 0x20);
        require(var_d == var_d);
        var_e = var_e + (uint248(ret0.length + 0x3f));
        require(!var_e.length, CustomError_90b8ec18());
        require(!var_e.length, CustomError_90b8ec18());
    }
    
    /// @custom:selector    0x11f57f20
    /// @custom:signature   Unresolved_11f57f20(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_11f57f20(uint256 arg0) public view returns (uint256) {
        uint256 var_a = arg0;
        require(0 - storage_map_b[var_a]);
        require(0 - (storage_map_af[var_a]));
        require(!(storage_map_af[var_a]) > (storage_map_ai[var_a] + (storage_map_af[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return (storage_map_ai[var_a]) + (storage_map_af[var_a]);
        return 0;
        return 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff;
    }
    
    /// @custom:selector    0x9a9e511a
    /// @custom:signature   Unresolved_9a9e511a() public payable returns (uint256)
    function Unresolved_9a9e511a() public payable returns (uint256) {
        address var_b = address(this);
        (bool success, bytes memory ret0) = address(0xda10009cbd5d07dd0cecc66161fc93d7c9000da1).Unresolved_70a08231(var_b); // staticcall
        uint256 var_c = var_c + (uint248(ret0.length + 0x1f));
        require(!((var_c + ret0.length) - var_c) < 0x20);
        return var_c.length;
    }
    
    /// @custom:selector    0xa914fb98
    /// @custom:signature   Unresolved_a914fb98(uint256 arg0, address arg1) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_a914fb98(uint256 arg0, address arg1) public view returns (uint256) {
        require(arg1 == (address(arg1)));
        uint256 var_b = arg0;
        var_b = arg1;
        return storage_map_j[var_b];
    }
}