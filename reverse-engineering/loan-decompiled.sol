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
    uint256 public constant unresolved_eb890ace = 5000;
    uint256 public constant GRACE_PERIOD = 604800;
    uint256 public constant MAX_ANNUAL_RATE_BPS = 5000;
    uint256 public constant MAX_CREDIT_SCORE = 850;
    uint256 public constant unresolved_b0b59c32 = 50;
    uint256 public constant LIQUIDATION_BOUNTY_BPS = 500;
    uint256 public constant unresolved_39cd0723 = 500;
    uint256 public constant MIN_ANNUAL_RATE_BPS = 200;
    uint256 public constant BPS = 10000;
    uint256 public constant unresolved_cdb6a343 = 800;
    uint256 public constant unresolved_e9f0813d = 2000;
    uint256 public constant unresolved_fe6968df = 1315531307380633435016348222165181195967917010849;
    uint256 public constant MIN_CREDIT_SCORE = 500;
    uint256 public constant unresolved_066b08f2 = 1000;
    uint256 public constant unresolved_bc790dd3 = 15000;
    uint256 public constant unresolved_befa3c77 = 2500;
    uint256 public constant LTV_TIER_2 = 10000;
    uint256 public constant RESERVE_FEE_BPS = 500;
    uint256 public constant OBS = 938855607588215144517450957347304037195028223920;
    uint256 public constant LTV_TIER_3 = 12500;
    uint256 public constant unresolved_72728eca = 938855607588215144517450957347304037195028223920;
    uint256 public constant MIN_STAKE = 1000000000000000;
    uint256 public constant unresolved_420b97c8 = 2500;
    uint256 public constant LTV_TIER_1 = 7500;
    uint256 public constant unresolved_1a71c45b = 1;
    uint256 public constant MAX_UTILIZATION_BPS = 9000;
    
    mapping(bytes32 => bytes32) storage_map_l;
    mapping(bytes32 => bytes32) storage_map_h;
    mapping(bytes32 => bytes32) storage_map_a;
    uint256 public totalPoolAssets;
    mapping(bytes32 => bytes32) storage_map_i;
    mapping(bytes32 => bytes32) storage_map_s;
    uint256 public accruedReserve;
    mapping(bytes32 => bytes32) storage_map_f;
    mapping(bytes32 => bytes32) storage_map_j;
    uint256 public insuranceReserve;
    uint256 public availableLiquidity;
    mapping(bytes32 => bytes32) storage_map_m;
    mapping(bytes32 => bytes32) storage_map_g;
    mapping(bytes32 => bytes32) storage_map_e;
    mapping(bytes32 => bytes32) storage_map_n;
    uint256 public unresolved_e8ed0672;
    uint256 public totalShares;
    uint256 public totalPrincipalOut;
    uint256 public unresolved_342cfaf2;
    uint256 public unresolved_6655067a;
    mapping(bytes32 => bytes32) storage_map_k;
    bytes32 store_d;
    
    event PqcKeyRegistered(address, bytes32);
    error NotLiquidatable();
    
    /// @custom:selector    0x22224d68
    /// @custom:signature   Unresolved_22224d68(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_22224d68(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0xc6e6f592
    /// @custom:signature   convertToShares(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function convertToShares(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(totalShares > (totalShares + 0x0f4240));
        require(!(((arg0 * (totalShares + 0x0f4240)) / arg0) == (totalShares + 0x0f4240)) | !arg0);
        require(totalPoolAssets > (totalPoolAssets + 0x01));
        require(!totalPoolAssets + 0x01);
        return (arg0 * (totalShares + 0x0f4240)) / (totalPoolAssets + 0x01);
    }
    
    /// @custom:selector    0xf42f507d
    /// @custom:signature   Unresolved_f42f507d(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_f42f507d(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(!storage_map_a[var_a]);
        require(storage_map_a[var_a] < 0x01f4);
        require(storage_map_a[var_a] > 0x0352);
        return 0x0352;
        return storage_map_a[var_a];
        return 0x01f4;
        return 0x01f4;
    }
    
    /// @custom:selector    0xc0fa5788
    /// @custom:signature   registerPqcKey(bytes32 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function registerPqcKey(bytes32 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20, CustomError_c1b2d5ad());
        require(!arg0, CustomError_c1b2d5ad());
        address var_a = msg.sender;
        require(storage_map_a[var_a], CustomError_c1b2d5ad());
        var_a = msg.sender;
        storage_map_a[var_a] = arg0;
        emit PqcKeyRegistered(msg.sender, arg0);
    }
    
    /// @custom:selector    0x95eac358
    /// @custom:signature   Unresolved_95eac358(uint256 arg0, uint256 arg1) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_95eac358(uint256 arg0, uint256 arg1) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x08a0, CustomError_3ee5aeb5());
        require(0x08a4 > msg.data.length, CustomError_3ee5aeb5());
        require(store_d == 0x02, CustomError_3ee5aeb5());
        store_d = 0x02;
        address var_a = msg.sender;
        require(!storage_map_a[var_a], CustomError_ae0b067c());
        require(!arg0, CustomError_ae0b067c());
        require(arg0 > storage_map_a[var_a], CustomError_ae0b067c());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_c1b2d5ad());
        uint256 var_c = var_c + 0x40;
        var_a = msg.sender;
        require(!storage_map_a[var_a], CustomError_c1b2d5ad());
        require(!arg1, CustomError_c1b2d5ad());
        var_a = address(msg.sender);
        address var_g = address(this);
        uint256 var_l = arg0;
        require(((var_c + 0x0120) > 0xffffffffffffffff) | ((var_c + 0x0120) < var_c), CustomError_c1b2d5ad());
        var_c = var_c + 0x0120;
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_c1b2d5ad());
        var_a = address(msg.sender);
        require(!storage_map_a[var_a]);
        require((block.timestamp - (storage_map_e[var_a])) > block.timestamp);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!block.timestamp - (storage_map_e[var_a]));
        require(arg0 > (arg0 + (storage_map_f[var_a])));
        address var_u = address(this);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).balanceOf(var_u); // staticcall
        var_a = 0x23b872dd00000000000000000000000000000000000000000000000000000000;
        address var_d = address(msg.sender);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).gasprice_bit_ether(var_d); // call
        require(!(success & (var_a == 0x01)), CustomError_5274afe7());
        var_c = var_c;
        var_u = address(this);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).balanceOf(var_u); // staticcall
        require(0x20 > ret0.length);
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        var_c = var_c + 0x20;
        require(((var_c + 0x20) - var_c) < 0x20);
        require(bytes1(!success));
        var_c = var_c;
        require(!((!ret0.length) & (address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).code.length) & (success)), CustomError_5274afe7());
        require(0x20 > ret0.length);
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        var_c = var_c + 0x20;
        require(((var_c + 0x20) - var_c) < 0x20);
        var_a = 0x23b872dd00000000000000000000000000000000000000000000000000000000;
        var_d = address(msg.sender);
        var_v = address(this);
        var_w = var_l + (storage_map_f[var_a]);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).transferFrom(var_d, var_v, var_w); // call
        require(!(success & (var_a == 0x01)), CustomError_5274afe7());
        address var_y = address(this);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).balanceOf(var_y); // staticcall
        if (0x20 > ret0.length) {
        }
        require(bytes1(!success));
        require(!((!ret0.length) & (address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).code.length) & (success)), CustomError_5274afe7());
        var_a = 0x5274afe700000000000000000000000000000000000000000000000000000000;
        storage_map_e[var_a] = block.timestamp;
        require(!(storage_map_a[var_a] * (storage_map_g[var_a]) / storage_map_a[var_a] == (storage_map_g[var_a]) | !storage_map_a[var_a]), CustomError_1f2a2005());
    }
    
    /// @custom:selector    0x2f865568
    /// @custom:signature   liquidate(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function liquidate(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(store_d == 0x02, CustomError_3ee5aeb5());
        store_d = 0x02;
        require(((var_c + 0x0180) > 0xffffffffffffffff) | ((var_c + 0x0180) < var_c), CustomError_ddeb79ba());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint256 var_c = var_c + 0x0180;
        require(!(bytes1(storage_map_n[var_a]) < 0x04), CustomError_ddeb79ba());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!var_c.length, CustomError_ddeb79ba());
        require(var_q > (var_q + 0x093a80), CustomError_ddeb79ba());
        require(block.timestamp > (var_q + 0x093a80), CustomError_ddeb79ba());
        require(((var_c + 0x0180) > 0xffffffffffffffff) | ((var_c + 0x0180) < var_c), CustomError_ddeb79ba());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x0180;
        require(!(bytes1(storage_map_n[var_a]) < 0x04), CustomError_ddeb79ba());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!var_c.length, CustomError_ddeb79ba());
        require((block.timestamp - (var_ad)) > block.timestamp, CustomError_ddeb79ba());
        require(!(((var_c.length * (var_ae)) / var_c.length) == (var_ae) | !var_c.length), CustomError_ddeb79ba());
        require(var_c.length > (var_c.length + 0), CustomError_ddeb79ba());
        require(!(var_af), CustomError_ddeb79ba());
        require(!((!var_c.length + 0) | (0x2710 == (((var_c.length + 0) * 0x2710) / (var_c.length + 0)))), CustomError_ddeb79ba());
        require(!(var_af), CustomError_ddeb79ba());
        require(var_ag < (((var_c.length + 0) * 0x2710) / (var_ah)), CustomError_ddeb79ba());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_ddeb79ba());
        require(!0x01, CustomError_ddeb79ba());
        var_a = address(arg0);
        if (!storage_map_a[var_a]) {
            var_a = address(arg0);
            require(!storage_map_a[var_a]);
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            var_c = var_c + 0x0120;
            require(((var_c + 0x0120) > 0xffffffffffffffff) | ((var_c + 0x0120) < var_c));
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(!(!storage_map_h[var_a]) | (0x01f4 == ((storage_map_h[var_a] * 0x01f4) / (storage_map_h[var_a]))));
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(var_at - ((storage_map_h[var_a] * 0x01f4) / 0x2710) > (var_at));
        }
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c));
    }
    
    /// @custom:selector    0x975e900e
    /// @custom:signature   utilizationBps() public payable
    function utilizationBps() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_b = address(this);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).Unresolved_70a08231(var_b); // staticcall
        require(availableLiquidity > (availableLiquidity + insuranceReserve));
        require(!0 > (availableLiquidity + insuranceReserve));
        require((0 - (availableLiquidity + insuranceReserve)) > 0);
        require(0x20 > ret0.length);
        require(((var_e + 0x20) > 0xffffffffffffffff) | ((var_e + 0x20) < var_e));
        uint256 var_e = var_e + 0x20;
        require(((var_e + 0x20) - var_e) < 0x20);
        if (availableLiquidity > (availableLiquidity + insuranceReserve)) {
            if (!var_e.length > (availableLiquidity + insuranceReserve)) {
            }
        }
    }
    
    /// @custom:selector    0x07a2d13a
    /// @custom:signature   convertToAssets(uint256 arg0) public view returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function convertToAssets(uint256 arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(totalPoolAssets > (totalPoolAssets + 0x01));
        require(!(((arg0 * (totalPoolAssets + 0x01)) / arg0) == (totalPoolAssets + 0x01)) | !arg0);
        require(totalShares > (totalShares + 0x0f4240));
        require(!totalShares + 0x0f4240);
        return (arg0 * (totalPoolAssets + 0x01)) / (totalShares + 0x0f4240);
    }
    
    /// @custom:selector    0xa7ace852
    /// @custom:signature   Unresolved_a7ace852(address arg0, uint256 arg1) public pure
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_a7ace852(address arg0, uint256 arg1) public pure {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0xa0);
        require(arg0 - (address(arg0)));
        require(arg1 > 0xffffffffffffffff);
        require(!(arg1 + 0x23) < msg.data.length);
        require(arg1 > 0xffffffffffffffff);
        require(((var_c + (uint248((0x20 + (0x1f + (arg1))) + 0x1f))) > 0xffffffffffffffff) | ((var_c + (uint248((0x20 + (0x1f + (arg1))) + 0x1f))) < var_c));
        require(((arg1 + (arg1)) + 0x24) > msg.data.length);
    }
    
    /// @custom:selector    0xa4e945be
    /// @custom:signature   Unresolved_a4e945be(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_a4e945be(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
        uint256 var_a = var_a + 0xc0;
        address var_b = address(arg0);
        require(!storage_map_s[var_b]);
        require(storage_map_s[var_b] < 0x01f4);
        require(storage_map_s[var_b] > 0x0352);
        var_b = address(arg0);
        require(storage_map_s[var_b]);
        var_b = address(arg0);
        require((block.timestamp - storage_map_s[var_b]) > block.timestamp);
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_a = var_a + 0xc0;
        return abi.encodePacked(var_a.length, var_ab, var_ac, var_ad, var_ae, (var_af));
        var_b = address(arg0);
        require(storage_map_s[var_b]);
        var_b = address(arg0);
        require((block.timestamp - storage_map_s[var_b]) > block.timestamp);
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_a = var_a + 0xc0;
        return abi.encodePacked(var_a.length, var_ab, var_ac, var_ad, var_ae, (var_af));
    }
    
    /// @custom:selector    0x9c5cdaef
    /// @custom:signature   Unresolved_9c5cdaef(uint256 arg0, uint256 arg1) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_9c5cdaef(uint256 arg0, uint256 arg1) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x08a0, CustomError_3ee5aeb5());
        require(0x08a4 > msg.data.length, CustomError_3ee5aeb5());
        require(store_d == 0x02, CustomError_3ee5aeb5());
        store_d = 0x02;
        address var_a = msg.sender;
        require(!storage_map_a[var_a], CustomError_c1b2d5ad());
        require(!arg0, CustomError_c1b2d5ad());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_c1b2d5ad());
        uint256 var_c = var_c + 0x40;
        var_a = msg.sender;
        require(!storage_map_a[var_a], CustomError_c1b2d5ad());
        require(!arg1, CustomError_c1b2d5ad());
        var_a = address(msg.sender);
        address var_g = address(this);
        require(((var_c + 0x0120) > 0xffffffffffffffff) | ((var_c + 0x0120) < var_c), CustomError_c1b2d5ad());
        var_c = var_c + 0x0120;
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_c1b2d5ad());
        var_a = address(msg.sender);
        require(!storage_map_a[var_a]);
        require((block.timestamp - (storage_map_e[var_a])) > block.timestamp);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!block.timestamp - (storage_map_e[var_a]));
        require(arg0 > (storage_map_f[var_a]));
        require(!storage_map_f[var_a]);
        address var_u = address(this);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).balanceOf(var_u); // staticcall
        var_a = 0x23b872dd00000000000000000000000000000000000000000000000000000000;
        address var_d = address(msg.sender);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).gasprice_bit_ether(var_d); // call
        require(!(success & (var_a == 0x01)), CustomError_5274afe7());
        var_u = address(this);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).balanceOf(var_u); // staticcall
        if (0x20 > ret0.length) {
        }
        require(bytes1(!success));
        require(!((!ret0.length) & (address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).code.length) & (success)), CustomError_5274afe7());
        if (0x20 > ret0.length) {
        }
        var_a = 0x1f2a200500000000000000000000000000000000000000000000000000000000;
        storage_map_e[var_a] = block.timestamp;
        require(!(storage_map_a[var_a] * (storage_map_g[var_a]) / storage_map_a[var_a] == (storage_map_g[var_a]) | !storage_map_a[var_a]), CustomError_1f2a2005());
    }
    
    /// @custom:selector    0x1fef888c
    /// @custom:signature   Unresolved_1fef888c(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_1fef888c(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x92023503
    /// @custom:signature   Unresolved_92023503() public payable returns (bytes memory)
    function Unresolved_92023503() public payable returns (bytes memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        (bool success, bytes memory ret0) = address(0xe66e76ca63b51a45710d4f400cc5cb01e4a12fa1).modelVersion(); // staticcall
        return abi.encodePacked(0x20, var_c);
        require(((var_e + (uint248(ret0.length + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248(ret0.length + 0x1f))) < var_e));
        uint256 var_e = var_e + (uint248(ret0.length + 0x1f));
        require(((var_e + ret0.length) - var_e) < 0x20);
        require(var_e.length > 0xffffffffffffffff);
        require(!((var_e + var_e.length) + 0x1f) < (var_e + ret0.length));
        require(var_g > 0xffffffffffffffff);
        require(((var_e + (uint248((0x20 + (0x1f + (var_h))) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((0x20 + (0x1f + (var_h))) + 0x1f))) < var_e));
        var_e = var_e + (uint248((0x20 + (0x1f + (var_h))) + 0x1f));
        require(((var_e + var_e.length) + (var_h) + 0x20) > (var_e + ret0.length));
        return abi.encodePacked(0x20, var_e.length);
    }
    
    /// @custom:selector    0x46944a35
    /// @custom:signature   Unresolved_46944a35(uint256 arg0, uint256 arg1) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_46944a35(uint256 arg0, uint256 arg1) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x08a0, CustomError_3ee5aeb5());
        require(0x08a4 > msg.data.length, CustomError_3ee5aeb5());
        require(store_d == 0x02, CustomError_3ee5aeb5());
        store_d = 0x02;
        require(arg0 < 0x038d7ea4c68000, CustomError_c1b2d5ad());
        require(((var_b + 0x40) > 0xffffffffffffffff) | ((var_b + 0x40) < var_b), CustomError_c1b2d5ad());
        uint256 var_b = var_b + 0x40;
        address var_a = msg.sender;
        require(!storage_map_a[var_a], CustomError_c1b2d5ad());
        require(!arg1, CustomError_c1b2d5ad());
        var_a = address(msg.sender);
        address var_g = address(this);
        require(((var_b + 0x0120) > 0xffffffffffffffff) | ((var_b + 0x0120) < var_b), CustomError_c1b2d5ad());
        var_b = var_b + 0x0120;
        require(((var_b + 0x80) > 0xffffffffffffffff) | ((var_b + 0x80) < var_b), CustomError_c1b2d5ad());
        address var_u = address(this);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).balanceOf(var_u); // staticcall
        var_a = 0x23b872dd00000000000000000000000000000000000000000000000000000000;
        address var_c = address(msg.sender);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).gasprice_bit_ether(var_c); // call
        require(!(success & (var_a == 0x01)), CustomError_5274afe7());
        var_u = address(this);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).balanceOf(var_u); // staticcall
        require(0 > 0, CustomError_1f2a2005());
        require(totalShares > (totalShares + 0x0f4240), CustomError_1f2a2005());
        require(!(((0 * (totalShares + 0x0f4240)) / 0) == (totalShares + 0x0f4240) | !0), CustomError_1f2a2005());
        require(totalPoolAssets > (totalPoolAssets + 0x01), CustomError_1f2a2005());
        require(!(totalPoolAssets + 0x01), CustomError_1f2a2005());
        require(!((0 * (totalShares + 0x0f4240)) / (totalPoolAssets + 0x01)), CustomError_1f2a2005());
        require(totalShares > (totalShares + ((0 * (totalShares + 0x0f4240)) / (totalPoolAssets + 0x01))), CustomError_1f2a2005());
        totalShares = totalShares + ((0 * (totalShares + 0x0f4240)) / (totalPoolAssets + 0x01));
        var_a = msg.sender;
        require(storage_map_a[var_a] > (storage_map_a[var_a] + ((0 * (totalShares + 0x0f4240)) / (totalPoolAssets + 0x01))), CustomError_1f2a2005());
        if (0x20 > ret0.length) {
        }
        require(bytes1(!success));
        require(!((!ret0.length) & (address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).code.length) & (success)), CustomError_5274afe7());
        if (0x20 > ret0.length) {
        }
    }
    
    /// @custom:selector    0x01893d07
    /// @custom:signature   defaults(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function defaults(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x1ddb99c6
    /// @custom:signature   Unresolved_1ddb99c6(uint256 arg0, uint256 arg1) public pure returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_1ddb99c6(uint256 arg0, uint256 arg1) public pure returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(!arg0 < 0x04);
        if (!arg0 < 0x04) {
            if (!arg0) {
                if (arg0 == 0x01) {
                    require(!arg0 < 0x04);
                    require(!arg0);
                    require(arg0 == 0x01);
                    require(arg1 > 0x76a700);
                    require(!arg0 < 0x04);
                    require(!arg0);
                    return 0x28;
                    require(arg0 == 0x01);
                    require(!(0x76a700 == 0x76a700) | !0x28);
                    require(!0x76a700);
                    return 0xaf;
                    require(!(0x76a700 == 0x76a700) | !0xaf);
                    require(!0x76a700);
                    return 0x07d0;
                    require(!(0x76a700 == 0x76a700) | !0x07d0);
                    require(!0x76a700);
                    return 0x0c;
                    require(!(0x76a700 == 0x76a700) | !0x0c);
                    require(!0x76a700);
                    require(!arg0 < 0x04);
                    require(!arg0);
                }
            }
            require(arg0 == 0x01);
        }
    }
    
    /// @custom:selector    0x7fc46957
    /// @custom:signature   Unresolved_7fc46957(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_7fc46957(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x8ce1b4ce
    /// @custom:signature   Unresolved_8ce1b4ce(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    function Unresolved_8ce1b4ce(uint256 arg0, uint256 arg1, uint256 arg2, uint256 arg3) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x08e0);
        require(!arg2 < 0x04);
        require(0x08e4 > msg.data.length, CustomError_3ee5aeb5());
        require(store_d == 0x02, CustomError_3ee5aeb5());
        store_d = 0x02;
        require(arg0, CustomError_f16664fd());
        require(!arg1, CustomError_f16664fd());
        address var_a = msg.sender;
        require(storage_map_a[var_a], CustomError_f16664fd());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_c1b2d5ad());
        uint256 var_c = var_c + 0x40;
        var_a = msg.sender;
        require(!storage_map_a[var_a], CustomError_c1b2d5ad());
        require(!arg3, CustomError_c1b2d5ad());
        var_a = address(msg.sender);
        address var_g = address(this);
        require(((var_c + 0x0120) > 0xffffffffffffffff) | ((var_c + 0x0120) < var_c), CustomError_c1b2d5ad());
        var_c = var_c + 0x0120;
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_c1b2d5ad());
        require(((var_c + 0x0100) > 0xffffffffffffffff) | ((var_c + 0x0100) < var_c));
        var_c = var_c + 0x0100;
        uint256 var_p = arg0;
        require(!arg2 < 0x04);
        require(!(0x2710 == ((arg0 * 0x2710) / arg0)) | !arg0);
        require(!arg1);
        require(!arg0 > arg1);
        require((arg0 - arg1) > arg0);
        require(((var_c + 0xc0) > 0xffffffffffffffff) | ((var_c + 0xc0) < var_c));
        var_c = var_c + 0xc0;
        var_a = address(msg.sender);
        require(!storage_map_a[var_a]);
        require(storage_map_a[var_a] < 0x01f4);
        require(storage_map_a[var_a] > 0x0352);
        var_a = address(msg.sender);
        require(storage_map_a[var_a]);
        var_a = address(msg.sender);
        require((block.timestamp - storage_map_a[var_a]) > block.timestamp);
        require(((var_c + 0xc0) > 0xffffffffffffffff) | ((var_c + 0xc0) < var_c));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0xc0;
        uint256 var_ae = var_c.length;
        (bool success, bytes memory ret0) = address(0xe66e76ca63b51a45710d4f400cc5cb01e4a12fa1).Unresolved_f5634884(var_ae); // staticcall
        if (0 > 0x32) {
            require(0 > 0x32);
        }
        require(0x20 > ret0.length);
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        var_c = var_c + 0x20;
        require(((var_c + 0x20) - var_c) < 0x20);
        var_a = address(msg.sender);
        require(storage_map_a[var_a], CustomError_1f2a2005());
        var_a = address(msg.sender);
        require((block.timestamp - storage_map_a[var_a]) > block.timestamp, CustomError_1f2a2005());
        require(((var_c + 0xc0) > 0xffffffffffffffff) | ((var_c + 0xc0) < var_c), CustomError_1f2a2005());
    }
    
    /// @custom:selector    0x72f33801
    /// @custom:signature   Unresolved_72f33801(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_72f33801(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
        uint256 var_a = var_a + 0xc0;
        address var_b = address(arg0);
        require(!storage_map_s[var_b]);
        require(storage_map_s[var_b] < 0x01f4);
        require(storage_map_s[var_b] > 0x0352);
        var_b = address(arg0);
        require(storage_map_s[var_b]);
        var_b = address(arg0);
        require((block.timestamp - storage_map_s[var_b]) > block.timestamp);
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_a = var_a + 0xc0;
        uint256 var_r = var_a.length;
        (bool success, bytes memory ret0) = address(0xe66e76ca63b51a45710d4f400cc5cb01e4a12fa1).Unresolved_f5634884(var_r); // staticcall
        if (0 > 0x32) {
            require(0 > 0x32);
        }
        require(0x20 > ret0.length);
        require(((var_a + 0x20) > 0xffffffffffffffff) | ((var_a + 0x20) < var_a));
        var_a = var_a + 0x20;
        require(((var_a + 0x20) - var_a) < 0x20);
        var_b = address(arg0);
        require(storage_map_s[var_b]);
        var_b = address(arg0);
        require((block.timestamp - storage_map_s[var_b]) > block.timestamp);
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
    }
    
    /// @custom:selector    0x4f1cd1aa
    /// @custom:signature   Unresolved_4f1cd1aa(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_4f1cd1aa(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(((var_e + 0x80) > 0xffffffffffffffff) | ((var_e + 0x80) < var_e));
        return keccak256(var_i);
    }
    
    /// @custom:selector    0x62a5be7b
    /// @custom:signature   Unresolved_62a5be7b(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_62a5be7b(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x9a199e70
    /// @custom:signature   Unresolved_9a199e70(address arg0, uint256 arg1, uint256 arg2) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_9a199e70(address arg0, uint256 arg1, uint256 arg2) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(!arg2);
        require(arg1 | (0x2710 == ((arg1 * 0x2710) / arg1)));
        require(!arg2);
        require(!arg1 > arg2);
        require((arg1 - arg2) > arg1);
        require(((var_c + 0xc0) > 0xffffffffffffffff) | ((var_c + 0xc0) < var_c));
        uint256 var_c = var_c + 0xc0;
        address var_a = address(arg0);
        require(!storage_map_a[var_a]);
        require(storage_map_a[var_a] < 0x01f4);
        require(storage_map_a[var_a] > 0x0352);
        var_a = address(arg0);
        require(storage_map_a[var_a]);
        var_a = address(arg0);
        require((block.timestamp - storage_map_a[var_a]) > block.timestamp);
        require(((var_c + 0xc0) > 0xffffffffffffffff) | ((var_c + 0xc0) < var_c));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0xc0;
        uint256 var_r = var_c.length;
        (bool success, bytes memory ret0) = address(0xe66e76ca63b51a45710d4f400cc5cb01e4a12fa1).Unresolved_f5634884(var_r); // staticcall
        if (0 > 0x32) {
            require(0 > 0x32);
        }
        require(0x20 > ret0.length);
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        var_c = var_c + 0x20;
        require(((var_c + 0x20) - var_c) < 0x20);
        var_a = address(arg0);
        require(storage_map_a[var_a], CustomError_1f2a2005());
        var_a = address(arg0);
        require((block.timestamp - storage_map_a[var_a]) > block.timestamp, CustomError_1f2a2005());
        require(((var_c + 0xc0) > 0xffffffffffffffff) | ((var_c + 0xc0) < var_c), CustomError_1f2a2005());
    }
    
    /// @custom:selector    0xa06b704c
    /// @custom:signature   Unresolved_a06b704c(address arg0, uint256 arg1, uint256 arg2) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_a06b704c(address arg0, uint256 arg1, uint256 arg2) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 - (address(arg0)));
        require(!address(this).code.length);
        var_a = 0x9a199e7000000000000000000000000000000000000000000000000000000000;
        address var_b = address(arg0);
        (bool success, bytes memory ret0) = address(this).Unresolved_9a199e70(var_b); // staticcall
        require(!ret0.length);
        require(!var_e < 0x04);
        require(var_e < 0x04);
        require(uint32(var_a) == 0xb68590ad00000000000000000000000000000000000000000000000000000000);
        require((var_e + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) > var_e);
        require((var_e + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) > 0xffffffffffffffff);
        require(((var_f + (uint248((0x20 + (0x1f + (var_e + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc))) + 0x1f))) > 0xffffffffffffffff) | ((var_f + (uint248((0x20 + (0x1f + (var_e + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc))) + 0x1f))) < var_f));
    }
    
    /// @custom:selector    0x5f310853
    /// @custom:signature   Unresolved_5f310853(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_5f310853(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0xf7e590ee
    /// @custom:signature   creditScore(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function creditScore(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
        uint256 var_a = var_a + 0xc0;
        address var_b = address(arg0);
        require(!storage_map_s[var_b]);
        require(storage_map_s[var_b] < 0x01f4);
        require(storage_map_s[var_b] > 0x0352);
        var_b = address(arg0);
        require(storage_map_s[var_b]);
        var_b = address(arg0);
        require((block.timestamp - storage_map_s[var_b]) > block.timestamp);
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_a = var_a + 0xc0;
        uint256 var_r = var_a.length;
        (bool success, bytes memory ret0) = address(0xe66e76ca63b51a45710d4f400cc5cb01e4a12fa1).Unresolved_f5634884(var_r); // staticcall
        if (0 > 0x32) {
            require(0 > 0x32);
        }
        require(0x20 > ret0.length);
        require(((var_a + 0x20) > 0xffffffffffffffff) | ((var_a + 0x20) < var_a));
        var_a = var_a + 0x20;
        require(((var_a + 0x20) - var_a) < 0x20);
        var_b = address(arg0);
        require(storage_map_s[var_b]);
        var_b = address(arg0);
        require((block.timestamp - storage_map_s[var_b]) > block.timestamp);
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
    }
    
    /// @custom:selector    0x7eadb4db
    /// @custom:signature   Unresolved_7eadb4db(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_7eadb4db(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x2f5462b4
    /// @custom:signature   Unresolved_2f5462b4(uint256 arg0, uint256 arg1) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_2f5462b4(uint256 arg0, uint256 arg1) public payable {
        require(msg.value);
        require((msg.data.length + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc) < 0x08a0, CustomError_3ee5aeb5());
        require(0x08a4 > msg.data.length, CustomError_3ee5aeb5());
        require(store_d == 0x02, CustomError_3ee5aeb5());
        store_d = 0x02;
        require(!arg0, CustomError_1f2a2005());
        address var_a = msg.sender;
        require(arg0 > storage_map_a[var_a], CustomError_1f2a2005());
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), CustomError_c1b2d5ad());
        uint256 var_c = var_c + 0x40;
        var_a = msg.sender;
        require(!storage_map_a[var_a], CustomError_c1b2d5ad());
        require(!arg1, CustomError_c1b2d5ad());
        var_a = address(msg.sender);
        address var_g = address(this);
        uint256 var_m = 0;
        require(((var_c + 0x0120) > 0xffffffffffffffff) | ((var_c + 0x0120) < var_c), CustomError_c1b2d5ad());
        var_c = var_c + 0x0120;
        require(((var_c + 0x80) > 0xffffffffffffffff) | ((var_c + 0x80) < var_c), CustomError_c1b2d5ad());
        require(totalPoolAssets > (totalPoolAssets + 0x01));
        require(!(((arg0 * (totalPoolAssets + 0x01)) / arg0) == (totalPoolAssets + 0x01)) | !arg0);
        require(totalShares > (totalShares + 0x0f4240));
        require(!totalShares + 0x0f4240);
        address var_u = address(this);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).balanceOf(var_u); // staticcall
        require(availableLiquidity > (availableLiquidity + insuranceReserve), CustomError_a17e11d5());
        require(!(0 > (availableLiquidity + insuranceReserve)), CustomError_a17e11d5());
        require((0 - (availableLiquidity + insuranceReserve)) > 0, CustomError_a17e11d5());
        require((arg0 * (totalPoolAssets + 0x01)) / (totalShares + 0x0f4240) > (0 - (availableLiquidity + insuranceReserve)), CustomError_a17e11d5());
        var_a = msg.sender;
        if ((storage_map_a[var_a] - arg0) > storage_map_a[var_a]) {
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require((storage_map_a[var_a] - arg0) > storage_map_a[var_a], CustomError_1f2a2005());
        }
    }
    
    /// @custom:selector    0x042e02cf
    /// @custom:signature   isLiquidatable(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function isLiquidatable(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(((var_c + 0x0180) > 0xffffffffffffffff) | ((var_c + 0x0180) < var_c));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint256 var_c = var_c + 0x0180;
        require(!(bytes1(storage_map_n[var_a])) < 0x04);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!var_c.length);
        require(var_q > (var_q + 0x093a80));
        require(block.timestamp > (var_q + 0x093a80));
        require(((var_c + 0x0180) > 0xffffffffffffffff) | ((var_c + 0x0180) < var_c));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_c = var_c + 0x0180;
        require(!(bytes1(storage_map_n[var_a])) < 0x04);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!var_c.length);
        require((block.timestamp - (var_ad)) > block.timestamp);
        require(!(((var_c.length * (var_ae)) / var_c.length) == (var_ae)) | !var_c.length);
        require(var_c.length > (var_c.length + 0));
        require(!var_af);
        require(!(!var_c.length + 0) | (0x2710 == (((var_c.length + 0) * 0x2710) / (var_c.length + 0))));
        require(!var_af);
        require(var_ag < (((var_c.length + 0) * 0x2710) / (var_ah)));
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c));
        var_c = var_c + 0x40;
        return abi.encodePacked(0x01, 0x40, var_c.length);
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c));
        var_c = var_c + 0x40;
        return abi.encodePacked(0x01, 0x40, var_c.length);
    }
    
    /// @custom:selector    0x8734948b
    /// @custom:signature   Unresolved_8734948b(address arg0) public view
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_8734948b(address arg0) public view {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        if (((var_c + 0x0180) > 0xffffffffffffffff) | ((var_c + 0x0180) < var_c)) {
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            uint256 var_c = var_c + 0x0180;
            if (!(storage_map_n[var_a]) < 0x04) {
                var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
                if (!var_c.length) {
                    require(((var_c + 0x0180) > 0xffffffffffffffff) | ((var_c + 0x0180) < var_c));
                    var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
                    require(!(bytes1(storage_map_n[var_a])) < 0x04);
                    require(!var_c.length);
                    require(!(var_q) < 0x04);
                    require((block.timestamp - (var_r)) > block.timestamp);
                    require(!(var_q) < 0x04);
                    require(!var_q);
                    require(var_q == 0x01);
                    require((block.timestamp - (var_r)) > 0x76a700);
                    require(!(var_q) < 0x04);
                    require(!var_q);
                    var_a = address(arg0);
                    require(var_q == 0x01);
                    require(!(((0x28 * (block.timestamp - (var_r))) / 0x28) == (block.timestamp - (var_r))) | !0x28);
                    require(!0x76a700);
                    require(!storage_map_a[var_a]);
                    var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
                    require(storage_map_a[var_a] < 0x01f4);
                    require(storage_map_a[var_a] > 0x0352);
                    var_c = var_c + 0xc0;
                    require(0x0352 > (0x0352 + ((0x28 * (block.timestamp - (var_r))) / 0x76a700)));
                    require((0x0352 + ((0x28 * (block.timestamp - (var_r))) / 0x76a700)) > 0x0352);
                    require(((var_c + 0xc0) > 0xffffffffffffffff) | ((var_c + 0xc0) < var_c));
                    var_a = address(arg0);
                    require(!storage_map_a[var_a]);
                    var_a = address(arg0);
                    require(storage_map_a[var_a] < 0x01f4);
                    var_a = address(arg0);
                    require(storage_map_a[var_a] > 0x0352);
                    var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
                    var_c = var_c + 0xc0;
                    require(storage_map_a[var_a]);
                    var_a = address(arg0);
                    require((block.timestamp - storage_map_a[var_a]) > block.timestamp);
                    require(((var_c + 0xc0) > 0xffffffffffffffff) | ((var_c + 0xc0) < var_c));
                    require(!(((var_c.length * (var_ae)) / var_c.length) == (var_ae)) | !var_c.length);
                    var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
                    require(storage_map_a[var_a]);
                }
                require((block.timestamp - storage_map_a[var_a]) > block.timestamp);
                require(((var_c + 0xc0) > 0xffffffffffffffff) | ((var_c + 0xc0) < var_c));
                require(!(var_q) < 0x04);
                require(!var_q);
            }
            require(var_q == 0x01);
        }
    }
    
    /// @custom:selector    0xc7913fd4
    /// @custom:signature   Unresolved_c7913fd4(address arg0) public payable returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_c7913fd4(address arg0) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
        uint256 var_a = var_a + 0xc0;
        address var_b = address(arg0);
        require(!storage_map_s[var_b]);
        require(storage_map_s[var_b] < 0x01f4);
        require(storage_map_s[var_b] > 0x0352);
        var_b = address(arg0);
        require(storage_map_s[var_b]);
        var_b = address(arg0);
        require((block.timestamp - storage_map_s[var_b]) > block.timestamp);
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
        var_b = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_a = var_a + 0xc0;
        uint256 var_r = var_a.length;
        (bool success, bytes memory ret0) = address(0xe66e76ca63b51a45710d4f400cc5cb01e4a12fa1).Unresolved_f5634884(var_r); // staticcall
        return 0;
        require(0x20 > ret0.length);
        require(((var_a + 0x20) > 0xffffffffffffffff) | ((var_a + 0x20) < var_a));
        var_a = var_a + 0x20;
        require(((var_a + 0x20) - var_a) < 0x20);
        return var_a.length;
        var_b = address(arg0);
        require(storage_map_s[var_b]);
        var_b = address(arg0);
        require((block.timestamp - storage_map_s[var_b]) > block.timestamp);
        require(((var_a + 0xc0) > 0xffffffffffffffff) | ((var_a + 0xc0) < var_a));
    }
    
    /// @custom:selector    0x73b4086b
    /// @custom:signature   loans(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function loans(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        require(!(bytes1(storage_map_n[var_a])) < 0x04);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return abi.encodePacked(storage_map_a[var_a], storage_map_h[var_a], storage_map_f[var_a], storage_map_e[var_a], storage_map_i[var_a], storage_map_j[var_a], storage_map_g[var_a], storage_map_k[var_a], storage_map_l[var_a], storage_map_m[var_a], bytes1(storage_map_n[var_a]), (bytes1(storage_map_n[var_a] >> 0x08)));
    }
    
    /// @custom:selector    0xc8c4adfd
    /// @custom:signature   Unresolved_c8c4adfd(uint256 arg0, uint256 arg1) public pure returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_c8c4adfd(uint256 arg0, uint256 arg1) public pure returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(!arg1 < 0x04);
        if (arg0 < 0x01f4) {
            if (arg0 > 0x0352) {
                if (0x015e > 0x0352) {
                    require(arg0 < 0x01f4);
                    require(arg0 > 0x0352);
                    require(0x015e > 0x0352);
                    require(0);
                    require(0xc8 > 0x1388);
                    require(!arg1 < 0x04);
                    require(!arg1);
                    require(arg1 == 0x01);
                    return 0xc8;
                    return 0x1388;
                    require(!(0x6e == 0x6e) | !0xc8);
                    require(0xdc > 0x1388);
                    require(0x1388 < 0xc8);
                    require(!(0x7d == 0x7d) | !0xc8);
                    require(!(0xb4 == 0xb4) | !0xc8);
                    require(!(0x64 == 0x64) | !0xc8);
                    require((arg0 + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe0c) > arg0);
                    require(((0x12c0 * (arg0 + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe0c)) / 0x12c0) - (arg0 + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe0c));
                    require((0x1388 - ((0x12c0 * (arg0 + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe0c)) / 0x015e)) > 0x1388);
                    require(!arg1 < 0x04);
                    require(!arg1);
                    require(arg1 == 0x01);
                }
                require(!(((0x1388 - ((0x12c0 * (arg0 + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe0c)) / 0x015e)) * 0x6e) / (0x1388 - ((0x12c0 * (arg0 + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe0c)) / 0x015e)) == 0x6e) | (!0x1388 - ((0x12c0 * (arg0 + 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe0c)) / 0x015e)));
            }
        }
    }
    
    /// @custom:selector    0xd283e75f
    /// @custom:signature   debtOf(address arg0) public view returns (bytes memory)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function debtOf(address arg0) public view returns (bytes memory) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(((var_c + 0x0180) > 0xffffffffffffffff) | ((var_c + 0x0180) < var_c));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint256 var_c = var_c + 0x0180;
        require(!(bytes1(storage_map_n[var_a])) < 0x04);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!var_c.length);
        require((block.timestamp - (var_q)) > block.timestamp);
        require(!(((var_c.length * (var_r)) / var_c.length) == (var_r)) | !var_c.length);
        return abi.encodePacked(0, 0);
    }
    
    /// @custom:selector    0xb4ad4551
    /// @custom:signature   Unresolved_b4ad4551() public payable
    function Unresolved_b4ad4551() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_b = address(this);
        (bool success, bytes memory ret0) = address(0xa473bdd164f992717bdbd5f7e10f168c7ad5d7b0).Unresolved_70a08231(var_b); // staticcall
        require(availableLiquidity > (availableLiquidity + insuranceReserve));
        require(!0 > (availableLiquidity + insuranceReserve));
        require((0 - (availableLiquidity + insuranceReserve)) > 0);
        require(0x20 > ret0.length);
        require(((var_e + 0x20) > 0xffffffffffffffff) | ((var_e + 0x20) < var_e));
        uint256 var_e = var_e + 0x20;
        require(((var_e + 0x20) - var_e) < 0x20);
        if (availableLiquidity > (availableLiquidity + insuranceReserve)) {
            if (!var_e.length > (availableLiquidity + insuranceReserve)) {
            }
        }
    }
    
    /// @custom:selector    0x9159b206
    /// @custom:signature   balanceOfAssets(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function balanceOfAssets(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(totalPoolAssets > (totalPoolAssets + 0x01));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(storage_map_a[var_a] * (totalPoolAssets + 0x01) / storage_map_a[var_a] == (totalPoolAssets + 0x01)) | !storage_map_a[var_a]);
        require(totalShares > (totalShares + 0x0f4240));
        require(!totalShares + 0x0f4240);
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        return (storage_map_a[var_a] * (totalPoolAssets + 0x01)) / (totalShares + 0x0f4240);
    }
    
    /// @custom:selector    0xa673168c
    /// @custom:signature   Unresolved_a673168c(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_a673168c(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0xce7c2ac2
    /// @custom:signature   shares(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function shares(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0xc0fcc05c
    /// @custom:signature   Unresolved_c0fcc05c(uint256 arg0) public pure returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_c0fcc05c(uint256 arg0) public pure returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(!arg0 < 0x04);
        require(!arg0 < 0x04);
        require(!arg0);
        require(arg0 == 0x01);
        return 0x76a700;
        require(0x02 == arg0);
        return 0x01e13380;
        return 0x12cc0300;
        return 0x278d00;
    }
    
    /// @custom:selector    0x6680ac0b
    /// @custom:signature   accrue(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function accrue(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(store_d == 0x02, CustomError_3ee5aeb5());
        store_d = 0x02;
        address var_a = address(arg0);
        require(!storage_map_a[var_a], CustomError_af8f7a08());
        var_a = address(arg0);
        require(!storage_map_a[var_a], CustomError_af8f7a08());
        require((block.timestamp - (storage_map_e[var_a])) > block.timestamp, CustomError_af8f7a08());
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!(block.timestamp - (storage_map_e[var_a])), CustomError_af8f7a08());
        store_d = 0x01;
        storage_map_e[var_a] = block.timestamp;
        require(!(storage_map_a[var_a] * (storage_map_g[var_a]) / storage_map_a[var_a] == (storage_map_g[var_a]) | !storage_map_a[var_a]), CustomError_af8f7a08());
        store_d = 0x01;
    }
}