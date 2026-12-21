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
    uint256 public constant unresolved_be58dd54 = 5000000000000000000000000000;
    uint256 public constant unresolved_026e8584 = 21;
    bytes public constant unresolved_d6833693 = ;
    uint256 public constant MEALS_PER_DAY = 3;
    uint256 public constant REVOKE_DELAY = 604800;
    bytes public constant unresolved_3557e481 = 000000000000000000000000000000000000000000000000000000000000004300000000000000000000000000000000000000000000000000000000000008600000000000000000000000000000000000000000000000000000000000001961;
    bytes public constant unresolved_941f294d = 0xBytes([79, 70, 70, 71, 82, 73, 68, 95, 86, 69, 82, 84, 73, 67, 65, 76, 95, 71, 82, 79, 87, 95, 73, 78, 68, 73, 65, 95, 73, 83, 75, 79, 78, 95, 66, 65, 84, 84, 69, 82, 89, 95, 65, 87, 71, 95, 68, 79, 78, 65, 84, 69, 68, 95, 70, 82, 69, 69]);
    uint256 public constant unresolved_2424347a = 60;
    uint256 public constant unresolved_1ce0ea6a = 5184000;
    uint256 public constant unresolved_9569a039 = 10000;
    uint256 public constant unresolved_c49460c9 = 1001014672556140418273971261330510456146752568206;
    uint256 public constant unresolved_a020d9a1 = 84084352361632758490604742879788493692980554440;
    uint256 public constant unresolved_ba1b7078 = 50000000000000000000;
    uint256 public constant obsToken = 84084352361632758490604742879788493692980554440;
    uint256 public constant CREATOR_WALLET = 1001014672556140418273971261330510456146752568206;
    uint256 public constant unresolved_33894a15 = 2144;
    bytes public constant unresolved_c7f758a8 = ;
    uint256 public constant unresolved_2741efa9 = 6497;
    uint256 public constant unresolved_695a42a5 = 114;
    bytes public constant unresolved_6919a913 = 0xBytes([72, 105, 110, 100, 117, 32, 116, 101, 109, 112, 108, 101, 32, 100, 111, 114, 109, 115, 44, 32, 104, 101, 97, 116, 101, 100, 32, 79, 108, 121, 109, 112, 105, 99, 32, 112, 111, 111, 108, 44, 32, 49, 104, 32, 100, 97, 105, 108, 121, 32, 109, 101, 100, 105, 116, 97, 116, 105, 111, 110, 32, 40, 82, 111, 111, 109, 105, 101, 32, 118, 101, 114, 105, 102, 105, 101, 115, 41, 44, 32, 112, 104, 111, 110, 101, 115, 32, 105, 110, 32, 100, 111, 114, 109, 115, 32, 43, 32, 108, 97, 110, 100, 108, 105, 110, 101, 32, 98, 111, 111, 116, 104, 44, 32, 97, 121, 117, 114, 118, 101, 100, 97, 32, 109, 101, 100, 105, 99, 97, 108, 47, 104, 101, 114, 98, 115, 44, 32, 118, 101, 114, 116, 105, 99, 97, 108, 45, 103, 114, 111, 119, 32, 98, 117, 102, 102, 101, 116, 115, 32, 51, 120, 47, 100, 97, 121, 44, 32, 111, 102, 102, 103, 114, 105, 100, 32, 115, 111, 108, 97, 114, 47, 98, 97, 116, 116, 101, 114, 121, 47, 65, 87, 71, 47, 99, 111, 109, 112, 111, 115, 116, 105, 110, 103, 32, 116, 111, 105, 108, 101, 116, 115, 44, 32, 53, 48, 49, 40, 99, 41, 40, 55, 41, 32, 109, 101, 109, 98, 101, 114, 115, 45, 111, 110, 108, 121, 32, 50, 49, 43, 32, 111, 110, 115, 105, 116, 101, 32, 115, 109, 111, 107, 105, 110, 103, 32, 105, 110, 32, 119, 101, 101, 100, 45, 108, 101, 103, 97, 108, 32, 85, 83, 32, 115, 116, 97, 116, 101, 115, 46]);
    bytes public constant unresolved_214b672f = 0xBytes([67, 114, 101, 97, 116, 111, 114, 32, 119, 97, 108, 108, 101, 116, 32, 48, 120, 97, 70, 53, 55, 48, 99, 101, 51, 98, 51, 50, 68, 55, 54, 53, 98, 49, 50, 51, 54, 54, 51, 53, 66, 48, 102, 53, 52, 49, 97, 55, 52, 56, 55, 65, 49, 102, 66, 56, 101, 58, 32, 108, 105, 102, 101, 116, 105, 109, 101, 32, 100, 111, 114, 109, 32, 97, 116, 32, 101, 118, 101, 114, 121, 32, 72, 105, 110, 100, 117, 32, 102, 97, 99, 105, 108, 105, 116, 121, 46]);
    bytes public constant unresolved_48cdedf4 = 000000000000000000000000af570ce3b32d765b1236635b0f541a7487a1fb8e00000000000000000000000000000000000000000000000000000000000027100000000000000000000000000000000000000000000000000000000000000060000000000000000000000000000000000000000000000000000000000000006143726561746f722077616c6c6574203078614635373063653362333244373635623132333636333542306635343161373438374131664238653a206c69666574696d6520646f726d2061742065766572792048696e647520666163696c6974792e00000000000000000000000000000000000000000000000000000000000000;
    bytes public constant unresolved_ce392c78 = 0xBytes([86, 101, 114, 116, 105, 99, 97, 108, 32, 71, 114, 111, 119, 32, 73, 110, 100, 105, 97, 32, 73, 83, 75, 67, 79, 78, 32, 68, 65, 79, 32, 101, 115, 116, 97, 98, 108, 105, 115, 104, 101, 115, 32, 102, 117, 108, 108, 121, 32, 111, 102, 102, 45, 103, 114, 105, 100, 32, 118, 101, 114, 116, 105, 99, 97, 108, 32, 103, 114, 111, 119, 115, 44, 32, 98, 97, 116, 116, 101, 114, 121, 32, 115, 116, 111, 114, 97, 103, 101, 44, 32, 97, 110, 100, 32, 97, 116, 109, 111, 115, 112, 104, 101, 114, 105, 99, 32, 119, 97, 116, 101, 114, 32, 103, 101, 110, 101, 114, 97, 116, 105, 111, 110, 32, 102, 97, 99, 105, 108, 105, 116, 105, 101, 115, 32, 105, 110, 32, 73, 110, 100, 105, 97, 44, 32, 100, 111, 110, 97, 116, 101, 100, 32, 49, 48, 48, 32, 112, 101, 114, 99, 101, 110, 116, 32, 102, 114, 101, 101, 32, 97, 110, 100, 32, 110, 111, 110, 112, 114, 111, 102, 105, 116, 32, 116, 111, 32, 73, 83, 75, 67, 79, 78, 46, 32, 70, 97, 99, 105, 108, 105, 116, 105, 101, 115, 32, 97, 114, 101, 32, 72, 105, 110, 100, 117, 32, 116, 101, 109, 112, 108, 101, 115, 32, 119, 105, 116, 104, 32, 100, 111, 114, 109, 32, 104, 111, 117, 115, 105, 110, 103, 44, 32, 104, 101, 97, 116, 101, 100, 32, 111, 117, 116, 100, 111, 111, 114, 32, 79, 108, 121, 109, 112, 105, 99, 32, 112, 111, 111, 108, 44, 32, 109, 101, 100, 105, 116, 97, 116, 105, 111, 110, 32, 104, 97, 108, 108, 44, 32, 97, 121, 117, 114, 118, 101, 100, 97, 32, 109, 101, 100, 105, 99, 97, 108, 32, 97, 110, 100, 32, 104, 101, 114, 98, 115, 44, 32, 111, 110, 115, 105, 116, 101, 32, 118, 101, 114, 116, 105, 99, 97, 108, 32, 103, 114, 111, 119, 115, 44, 32, 115, 111, 108, 97, 114, 32, 98, 97, 116, 116, 101, 114, 121, 32, 97, 116, 109, 111, 115, 112, 104, 101, 114, 105, 99, 32, 119, 97, 116, 101, 114, 32, 97, 110, 100, 32, 99, 111, 109, 112, 111, 115, 116, 105, 110, 103, 32, 116, 111, 105, 108, 101, 116, 115, 44, 32, 102, 117, 108, 108, 121, 32, 111, 102, 102, 103, 114, 105, 100, 46]);
    uint256 public constant unresolved_171ae729 = 84084352361632758490604742879788493692980554440;
    bytes public constant unresolved_6c1e3577 = 0xBytes([65, 108, 107, 97, 108, 105, 110, 101, 32, 119, 97, 116, 101, 114, 124, 74, 97, 99, 107, 102, 114, 117, 105, 116, 124, 83, 119, 101, 101, 116, 32, 112, 111, 116, 97, 116, 111, 101, 115, 124, 67, 117, 116, 105, 101, 32, 111, 114, 97, 110, 103, 101, 115, 124, 82, 105, 99, 101, 124, 75, 97, 108, 101, 124, 83, 112, 105, 110, 97, 99, 104, 124, 65, 118, 111, 99, 97, 100, 111, 115, 124, 75, 105, 119, 105, 115, 124, 76, 105, 109, 101, 115, 124, 76, 101, 109, 111, 110, 115, 124, 80, 105, 110, 101, 97, 112, 112, 108, 101, 124, 65, 115, 104, 119, 97, 103, 97, 110, 100, 104, 97, 124, 76, 105, 111, 110, 115, 109, 97, 110, 101, 124, 80, 111, 114, 116, 111, 98, 101, 108, 108, 111, 124, 83, 104, 105, 105, 116, 97, 107, 101, 32, 109, 117, 115, 104, 114, 111, 111, 109, 124, 69, 103, 103, 32, 108, 97, 121, 105, 110, 103, 32, 104, 101, 110, 115, 124, 73, 114, 105, 115, 104, 32, 109, 111, 115, 115, 124, 67, 104, 111, 110, 100, 114, 117, 115, 32, 99, 114, 105, 115, 112, 117, 115, 124, 87, 104, 101, 97, 116, 124, 87, 97, 116, 101, 114, 109, 101, 108, 111, 110, 124, 66, 97, 110, 97, 110, 97, 124, 67, 97, 110, 116, 97, 108, 111, 117, 112, 101, 124, 77, 97, 110, 103, 111, 124, 87, 97, 116, 101, 114, 103, 101, 110, 124, 77, 111, 110, 107, 32, 102, 114, 117, 105, 116, 124, 65, 108, 109, 111, 110, 100, 115, 124, 65, 108, 109, 111, 110, 100, 32, 109, 105, 108, 107, 32, 101, 113, 117, 105, 112, 109, 101, 110, 116, 124, 67, 104, 101, 114, 114, 105, 101, 115, 124, 77, 97, 110, 100, 97, 114, 105, 110, 115, 124, 67, 111, 99, 111, 110, 117, 116, 124, 80, 117, 109, 112, 107, 105, 110, 124, 67, 105, 110, 110, 97, 109, 111, 110, 124, 71, 105, 110, 103, 101, 114, 124, 78, 117, 116, 109, 101, 103, 124, 67, 108, 111, 118, 101, 115, 124, 86, 97, 110, 105, 108, 108, 97, 32, 112, 108, 97, 110, 105, 102, 111, 108, 105, 97, 124, 71, 111, 97, 116, 115, 124, 83, 104, 101, 101, 112, 124, 80, 111, 116, 97, 116, 111, 101, 115, 124, 84, 111, 109, 97, 116, 111, 101, 115, 124, 67, 97, 99, 97, 111, 124, 82, 101, 100, 32, 115, 101, 97, 119, 101, 101, 100, 124, 67, 104, 105, 99, 107, 112, 101, 97, 115, 124, 65, 112, 112, 108, 101, 115, 124, 71, 114, 97, 112, 101, 115, 124, 79, 110, 105, 111, 110, 124, 71, 97, 114, 108, 105, 99, 124, 67, 97, 112, 115, 105, 99, 117, 109, 32, 97, 110, 110, 117, 117, 109, 124, 80, 101, 112, 112, 101, 114, 124, 67, 117, 99, 117, 109, 98, 101, 114, 115, 124, 80, 97, 114, 115, 108, 101, 121, 124, 67, 104, 105, 118, 101, 115, 124, 77, 111, 108, 97, 115, 115, 101, 115, 124, 78, 97, 110, 110, 111, 99, 104, 108, 111, 114, 111, 112, 115, 105, 115, 32, 111, 99, 101, 97, 110, 105, 99, 97, 124, 83, 112, 105, 114, 117, 108, 105, 110, 97, 124, 76, 111, 110, 103, 32, 112, 101, 112, 112, 101, 114, 124, 80, 105, 112, 112, 97, 108, 105, 124, 66, 108, 97, 99, 107, 32, 112, 101, 112, 112, 101, 114, 124, 72, 97, 114, 105, 116, 97, 107, 105, 124, 66, 105, 98, 104, 105, 116, 97, 107, 105, 124, 65, 109, 108, 97, 124, 65, 109, 97, 108, 97, 107, 105, 124, 67, 117, 109, 105, 110, 124, 70, 101, 110, 110, 101, 108, 124, 67, 111, 114, 105, 97, 110, 100, 101, 114, 124, 65, 106, 119, 97, 105, 110, 124, 77, 117, 115, 116, 97, 114, 100, 32, 115, 101, 101, 100, 124, 82, 111, 99, 107, 32, 115, 97, 108, 116, 124, 78, 101, 101, 109, 124, 84, 117, 114, 109, 101, 114, 105, 99, 124, 72, 97, 114, 105, 100, 114, 97, 124, 71, 117, 100, 117, 99, 104, 105, 124, 71, 105, 108, 111, 121, 124, 77, 97, 110, 106, 105, 115, 116, 104, 97, 124, 75, 117, 116, 107, 105, 124, 65, 108, 111, 101, 32, 118, 101, 114, 97, 124, 75, 117, 109, 97, 114, 105, 124, 84, 114, 105, 112, 104, 97, 108, 97, 124, 68, 97, 114, 117, 104, 97, 114, 105, 100, 114, 97, 124, 83, 97, 114, 105, 118, 97, 124, 66, 114, 97, 104, 109, 105, 124, 83, 104, 97, 110, 107, 104, 112, 117, 115, 104, 112, 105, 124, 86, 97, 99, 104, 97, 124, 74, 97, 116, 97, 109, 97, 110, 115, 105, 124, 84, 97, 103, 97, 114, 97, 124, 84, 117, 108, 115, 105, 124, 77, 97, 110, 100, 117, 107, 97, 112, 97, 114, 110, 105, 124, 71, 111, 116, 117, 32, 107, 111, 108, 97, 124, 83, 104, 97, 116, 97, 118, 97, 114, 105, 124, 71, 104, 101, 101, 124, 66, 97, 108, 97, 124, 86, 105, 100, 97, 114, 105, 32, 107, 97, 110, 100, 124, 76, 105, 99, 111, 114, 105, 99, 101, 124, 86, 97, 115, 97, 107, 97, 124, 75, 97, 110, 116, 97, 107, 97, 114, 105, 124, 66, 104, 97, 114, 97, 110, 103, 105, 124, 78, 105, 114, 103, 117, 110, 100, 105, 124, 83, 104, 97, 108, 108, 97, 107, 105, 124, 71, 117, 103, 103, 117, 108, 117, 124, 69, 114, 97, 110, 100, 97, 124, 68, 97, 115, 104, 109, 111, 111, 108, 97, 124, 65, 115, 104, 111, 107, 97, 124, 76, 111, 100, 104, 114, 97, 124, 83, 97, 110, 100, 97, 108, 119, 111, 111, 100, 124, 75, 104, 97, 100, 105, 114, 97, 124, 65, 114, 106, 117, 110, 97, 124, 80, 117, 110, 97, 114, 110, 97, 118, 97, 124, 66, 104, 114, 105, 110, 103, 114, 97, 106, 124, 71, 111, 107, 115, 104, 117, 114, 97, 124, 83, 104, 121, 111, 110, 97, 107, 97, 124, 80, 97, 116, 97, 108, 97, 124, 65, 103, 110, 105, 109, 97, 110, 116, 104, 97, 124, 71, 97, 109, 98, 104, 97, 114, 105]);
    uint256 public constant unresolved_90fe3a71 = 112883781583921638661728599526451439637763460242;
    uint256 public constant unresolved_8297b2fc = 172800;
    bytes public constant unresolved_b84c7f7e = 0xBytes([86, 101, 114, 116, 105, 99, 97, 108, 32, 71, 114, 111, 119, 32, 73, 110, 100, 105, 97, 32, 73, 83, 75, 67, 79, 78, 32, 68, 65, 79, 32, 101, 115, 116, 97, 98, 108, 105, 115, 104, 101, 115, 32, 102, 117, 108, 108, 121, 32, 111, 102, 102, 45, 103, 114, 105, 100, 32, 118, 101, 114, 116, 105, 99, 97, 108, 32, 103, 114, 111, 119, 115, 44, 32, 98, 97, 116, 116, 101, 114, 121, 32, 115, 116, 111, 114, 97, 103, 101, 44, 32, 97, 110, 100, 32, 97, 116, 109, 111, 115, 112, 104, 101, 114, 105, 99, 32, 119, 97, 116, 101, 114, 32, 103, 101, 110, 101, 114, 97, 116, 105, 111, 110, 32, 102, 97, 99, 105, 108, 105, 116, 105, 101, 115, 32, 105, 110, 32, 73, 110, 100, 105, 97, 44, 32, 100, 111, 110, 97, 116, 101, 100, 32, 49, 48, 48, 32, 112, 101, 114, 99, 101, 110, 116, 32, 102, 114, 101, 101, 32, 97, 110, 100, 32, 110, 111, 110, 112, 114, 111, 102, 105, 116, 32, 116, 111, 32, 73, 83, 75, 67, 79, 78, 46, 32, 70, 97, 99, 105, 108, 105, 116, 105, 101, 115, 32, 97, 114, 101, 32, 72, 105, 110, 100, 117, 32, 116, 101, 109, 112, 108, 101, 115, 32, 119, 105, 116, 104, 32, 100, 111, 114, 109, 32, 104, 111, 117, 115, 105, 110, 103, 44, 32, 104, 101, 97, 116, 101, 100, 32, 111, 117, 116, 100, 111, 111, 114, 32, 79, 108, 121, 109, 112, 105, 99, 32, 112, 111, 111, 108, 44, 32, 109, 101, 100, 105, 116, 97, 116, 105, 111, 110, 32, 104, 97, 108, 108, 44, 32, 97, 121, 117, 114, 118, 101, 100, 97, 32, 109, 101, 100, 105, 99, 97, 108, 32, 97, 110, 100, 32, 104, 101, 114, 98, 115, 44, 32, 111, 110, 115, 105, 116, 101, 32, 118, 101, 114, 116, 105, 99, 97, 108, 32, 103, 114, 111, 119, 115, 44, 32, 115, 111, 108, 97, 114, 32, 98, 97, 116, 116, 101, 114, 121, 32, 97, 116, 109, 111, 115, 112, 104, 101, 114, 105, 99, 32, 119, 97, 116, 101, 114, 32, 97, 110, 100, 32, 99, 111, 109, 112, 111, 115, 116, 105, 110, 103, 32, 116, 111, 105, 108, 101, 116, 115, 44, 32, 102, 117, 108, 108, 121, 32, 111, 102, 102, 103, 114, 105, 100, 46]);
    uint256 public constant unresolved_3627390e = 100000000000000000000;
    
    mapping(bytes32 => bytes32) storage_map_p;
    uint256 public unresolved_597d7714;
    mapping(bytes32 => bytes32) storage_map_z;
    mapping(bytes32 => bytes32) storage_map_s;
    mapping(bytes32 => bytes32) storage_map_w;
    uint256 public unresolved_f8aff21f;
    uint256 public getMemberCount;
    mapping(bytes32 => bytes32) storage_map_m;
    uint256 public unresolved_e2ab3c0e;
    uint256 public unresolved_70da2633;
    mapping(bytes32 => bytes32) storage_map_t;
    mapping(bytes32 => bytes32) storage_map_q;
    uint256 public proposalCount;
    mapping(bytes32 => bytes32) storage_map_k;
    address public unresolved_c43a7ff7;
    mapping(bytes32 => bytes32) storage_map_h;
    mapping(bytes32 => bytes32) storage_map_a;
    bool public unresolved_9ebcab6d;
    mapping(bytes32 => bytes32) storage_map_i;
    mapping(bytes32 => bytes32) storage_map_r;
    bool public unresolved_091b9b18;
    uint256 store_f;
    mapping(bytes32 => bytes32) storage_map_j;
    uint256 public unresolved_54f8ddad;
    uint256 public unresolved_cffb8a32;
    uint256 public unresolved_3435b145;
    bool public fundsUnlocked;
    uint256 public disbursementCount;
    address public pendingMaster;
    
    event Event_6d36612d();
    event Event_75ff98f3();
    event Event_84c4f00a();
    event ProposalCreated(uint256, address, string, uint256, uint256, uint256);
    event MemberApproved(address);
    event EthSwept(address, uint256);
    event Event_b1e51fbd();
    event Event_9670c316();
    event Event_535fe207();
    event VaultDeposited(address, uint256, uint256);
    event Event_9547cdf7();
    event MemberJoined(address, uint256);
    event FundsUnlocked(uint256);
    event Voted(uint256, address, bool, uint256);
    event Event_93dfc543();
    event Event_66346e71();
    event Event_3a56e537();
    
    /// @custom:selector    0xbb4d4436
    /// @custom:signature   getVotingPower(address arg0) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function getVotingPower(address arg0) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(!(!block.timestamp / 0x278d00) | (0x278d00 == (((block.timestamp / 0x278d00) * 0x278d00) / (block.timestamp / 0x278d00))));
        var_a = (block.timestamp / 0x278d00) * 0x278d00;
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0x576c599b
    /// @custom:signature   Unresolved_576c599b(address arg0, uint256 arg1) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_576c599b(address arg0, uint256 arg1) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        require(arg1 > 0xffffffffffffffff);
        require(arg1 > 0xffffffffffffffff);
        require(!(msg.sender == (address(fundsUnlocked >> 0x08))), "Unauthorized: Master Controller only");
        require(!(bytes1(unresolved_9ebcab6d)), "Invalid PQC public key");
        require(!(address(arg0)), "Invalid PQC public key");
        require(!(arg1 == 0x0860), "Invalid PQC public key");
        require(arg1 > 0xffffffffffffffff, "Invalid PQC public key");
        require(((var_h + (uint248((0x20 + (0x1f + (arg1))) + 0x1f))) > 0xffffffffffffffff) | ((var_h + (uint248((0x20 + (0x1f + (arg1))) + 0x1f))) < var_h), "Invalid PQC public key");
        var_i = msg.data[36:36];
        require(!(keccak256(var_i)), "Invalid PQC public key");
        unresolved_c43a7ff7 = (uint96(unresolved_c43a7ff7)) | (address(arg0));
        unresolved_cffb8a32 = keccak256(var_i);
        unresolved_9ebcab6d = (uint248(unresolved_9ebcab6d)) | 0x0100;
        store_f = block.timestamp;
        emit Event_9547cdf7(msg.sender, address(arg0), keccak256(var_i));
    }
    
    /// @custom:selector    0xed12e8ef
    /// @custom:signature   getVaultBalance() public payable returns (uint256)
    function getVaultBalance() public payable returns (uint256) {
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
    
    /// @custom:selector    0x4d08e491
    /// @custom:signature   Unresolved_4d08e491() public payable returns (bool)
    function Unresolved_4d08e491() public payable returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(bytes1(fundsUnlocked));
        return 0x01;
        var_a = 0x04;
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c));
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_57d0e873(var_f); // staticcall
        require(!ret0.length);
        require((((0x60 + var_g) + 0x20) - 0x80) < 0x20);
        require(0x01);
        return 0x01;
        return !(var_a < 0x1027e72f1f12813088000000);
        if (!var_g < 0x20) {
        }
        if (ret0.length > 0xffffffffffffffff) {
        }
    }
    
    /// @custom:selector    0x4e29cba6
    /// @custom:signature   disbursements(uint256 arg0) public view
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function disbursements(uint256 arg0) public view {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        require(!bytes1(storage_map_h[var_a]));
        require(((storage_map_h[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_h[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!bytes1(storage_map_h[var_a]));
        require(0x01 == (bytes1(storage_map_h[var_a])));
        var_a = keccak256(var_a) + 0x03;
        require(0 < (storage_map_h[var_a] >> 0x01));
        require(((var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f))) < var_e));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint248 var_e = var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f));
        require(!bytes1(storage_map_i[var_a]));
        require(((storage_map_i[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_i[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!bytes1(storage_map_i[var_a]));
        require(0x01 == (bytes1(storage_map_i[var_a])));
        var_a = keccak256(var_a) + 0x07;
        require(0 < (storage_map_i[var_a] >> 0x01));
        require(((var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f))) < var_e));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        var_e = var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f));
        require(((var_e + (uint248((0 - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((0 - var_e) + 0x1f))) < var_e));
    }
    
    /// @custom:selector    0x1ed529eb
    /// @custom:signature   Unresolved_1ed529eb(uint256 arg0) public pure returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_1ed529eb(uint256 arg0) public pure returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(((var_c + (uint248((0x20 + (0x1f + (arg0))) + 0x1f))) > 0xffffffffffffffff) | ((var_c + (uint248((0x20 + (0x1f + (arg0))) + 0x1f))) < var_c));
        uint256 var_c = var_c + (uint248((0x20 + (0x1f + (arg0))) + 0x1f));
        require(!var_c.length);
        require(((var_c + 0x0460) > 0xffffffffffffffff) | ((var_c + 0x0460) < var_c));
        return 0;
    }
    
    /// @custom:selector    0x29213a2f
    /// @custom:signature   approveMember(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function approveMember(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(!(msg.sender == (address(fundsUnlocked >> 0x08))), "Unauthorized: Master Controller only");
        require(!(address(arg0)), "Invalid member");
        address var_f = address(arg0);
        storage_map_m[var_f] = (uint248(storage_map_m[var_f])) | 0x01;
        emit MemberApproved(address(arg0));
    }
    
    /// @custom:selector    0x08ae4b0c
    /// @custom:signature   members(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function members(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0xddd1b67e
    /// @custom:signature   getCurrentMonth() public view returns (uint256)
    function getCurrentMonth() public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        if (!(!block.timestamp / 0x278d00) | (0x278d00 == (((block.timestamp / 0x278d00) * 0x278d00) / (block.timestamp / 0x278d00)))) {
            return (block.timestamp / 0x278d00) * 0x278d00;
        }
    }
    
    /// @custom:selector    0x013cf08b
    /// @custom:signature   proposals(uint256 arg0) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function proposals(uint256 arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        uint256 var_a = arg0;
        require(!bytes1(storage_map_k[var_a]));
        require(((storage_map_k[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_k[var_a])));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        require(!bytes1(storage_map_k[var_a]));
        require(0x01 == (bytes1(storage_map_k[var_a])));
        var_a = keccak256(var_a) + 0x02;
        require(0 < (storage_map_k[var_a] >> 0x01));
        require(((var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f))) < var_e));
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        uint248 var_e = var_e + (uint248((((var_e + 0) + 0x20) - var_e) + 0x1f));
        return abi.encodePacked(storage_map_a[var_a], address(storage_map_j[var_a]), 0x0120, storage_map_h[var_a], storage_map_p[var_a], storage_map_q[var_a], storage_map_r[var_a], storage_map_i[var_a], !(!bytes1(storage_map_s[var_a])), var_e.length);
        require(((var_e + (uint248((0 - var_e) + 0x1f))) > 0xffffffffffffffff) | ((var_e + (uint248((0 - var_e) + 0x1f))) < var_e));
    }
    
    /// @custom:selector    0xc9d27afe
    /// @custom:signature   Unresolved_c9d27afe(uint256 arg0, uint256 arg1) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_c9d27afe(uint256 arg0, uint256 arg1) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 - arg1);
        address var_a = msg.sender;
        require(!(bytes1(storage_map_a[var_a])), "Already voted on this proposal");
        var_a = arg0;
        require(!storage_map_a[var_a], "Already voted on this proposal");
        require(!(block.timestamp < (storage_map_r[var_a])), "Already voted on this proposal");
        var_a = msg.sender;
        require(bytes1(storage_map_a[var_a]), "Already voted on this proposal");
        require(!((!block.timestamp / 0x278d00) | (0x278d00 == (((block.timestamp / 0x278d00) * 0x278d00) / (block.timestamp / 0x278d00)))), "No active voting weight available");
        var_a = (block.timestamp / 0x278d00) * 0x278d00;
        require(!storage_map_a[var_a], "No active voting weight available");
        require(!((!block.timestamp / 0x278d00) | (0x278d00 == (((block.timestamp / 0x278d00) * 0x278d00) / (block.timestamp / 0x278d00)))), "No active voting weight available");
        var_a = (block.timestamp / 0x278d00) * 0x278d00;
        storage_map_a[var_a] = 0;
        var_a = msg.sender;
        storage_map_a[var_a] = 0x01 | (uint248(storage_map_a[var_a]));
        require(!arg1, "No active voting weight available");
        require(storage_map_t[var_a] > (storage_map_t[var_a] + storage_map_a[var_a]), "No active voting weight available");
        var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
        storage_map_t[var_a] = (storage_map_t[var_a]) + storage_map_a[var_a];
        emit Voted(arg0, msg.sender, arg1, storage_map_a[var_a]);
    }
    
    /// @custom:selector    0xf63d13d7
    /// @custom:signature   joinDAO() public payable
    function joinDAO() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(!(bytes1(unresolved_091b9b18)), "Already a member");
        require(!(bytes1(unresolved_091b9b18)), "Already a member");
        address var_a = msg.sender;
        require(bytes1(storage_map_a[var_a]), "Already a member");
        var_a = msg.sender;
        storage_map_a[var_a] = (uint248(storage_map_a[var_a])) | 0x01;
        require(!(getMemberCount < 0x010000000000000000), "Already claimed for this month");
        getMemberCount = getMemberCount + 0x01;
        require(!(getMemberCount < getMemberCount), "Already claimed for this month");
        var_a = 0x02;
        storage_map_w[var_a] = (uint96(storage_map_w[var_a])) | (msg.sender << 0);
        emit MemberJoined(msg.sender, block.timestamp);
        require(!((!block.timestamp / 0x278d00) | (0x278d00 == (((block.timestamp / 0x278d00) * 0x278d00) / (block.timestamp / 0x278d00)))), "Already claimed for this month");
        var_a = (block.timestamp / 0x278d00) * 0x278d00;
        require(bytes1(storage_map_a[var_a]), "Already claimed for this month");
        var_a = (block.timestamp / 0x278d00) * 0x278d00;
        storage_map_a[var_a] = (uint248(storage_map_a[var_a])) | 0x01;
        var_a = (block.timestamp / 0x278d00) * 0x278d00;
        storage_map_a[var_a] = 0x056bc75e2d63100000;
        emit Event_9670c316(address(msg.sender), (block.timestamp / 0x278d00) * 0x278d00, 0x056bc75e2d63100000);
    }
    
    /// @custom:selector    0xa3cc2e90
    /// @custom:signature   Unresolved_a3cc2e90() public payable returns (bool)
    function Unresolved_a3cc2e90() public payable returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(bytes1(fundsUnlocked));
        return 0x01;
        var_a = 0x04;
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c));
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_57d0e873(var_f); // staticcall
        require(!ret0.length);
        require((((0x60 + var_g) + 0x20) - 0x80) < 0x20);
        require(!0x01);
        return 0;
        require(!var_a < 0x1027e72f1f12813088000000);
        fundsUnlocked = 0x01 | (uint248(fundsUnlocked));
        emit FundsUnlocked(var_a);
        return 0x01;
        return 0;
        if (!var_g < 0x20) {
        }
        if (ret0.length > 0xffffffffffffffff) {
        }
    }
    
    /// @custom:selector    0xddc09042
    /// @custom:signature   Unresolved_ddc09042(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function Unresolved_ddc09042(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(!(address(fundsUnlocked >> 0x08) == msg.sender), "Unauthorized: Master Controller only");
        require(!(address(arg0)), "Already master");
        require(address(arg0) == (address(fundsUnlocked >> 0x08)), "Already master");
        pendingMaster = (uint96(pendingMaster)) | (address(arg0));
        unresolved_e2ab3c0e = block.timestamp;
        require(block.timestamp > (block.timestamp + 0x02a300), "Already master");
        emit Event_3a56e537(address(fundsUnlocked >> 0x08), address(arg0), unresolved_e2ab3c0e + 0x02a300);
    }
    
    /// @custom:selector    0xe82935dd
    /// @custom:signature   cancelMasterTransfer() public payable
    function cancelMasterTransfer() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(!(msg.sender == (address(fundsUnlocked >> 0x08))), "Unauthorized: Master Controller only");
        pendingMaster = uint96(pendingMaster);
        unresolved_e2ab3c0e = 0;
    }
    
    /// @custom:selector    0x93c94933
    /// @custom:signature   Unresolved_93c94933() public payable returns (uint256)
    function Unresolved_93c94933() public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        var_b = 0x04;
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c));
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_57d0e873(var_f); // staticcall
        require(!ret0.length);
        require((((0x60 + var_g) + 0x20) - 0x80) < 0x20);
        return var_b;
        if (!var_g < 0x20) {
        }
        if (ret0.length > 0xffffffffffffffff) {
        }
    }
    
    /// @custom:selector    0x2241928b
    /// @custom:signature   Unresolved_2241928b(uint256 arg0, uint256 arg1, uint256 arg2) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_2241928b(uint256 arg0, uint256 arg1, uint256 arg2) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(!(!bytes1(unresolved_9ebcab6d >> 0x10)), "Disbursements paused");
        require(arg1 - unresolved_70da2633, "Invalid DAO nonce");
        var_e = msg.data[36:36];
        require(((var_g + (uint248(((((var_g + (arg0)) - var_g) + 0x20) + 0x20) + 0x1f))) > 0xffffffffffffffff) | ((var_g + (uint248(((((var_g + (arg0)) - var_g) + 0x20) + 0x20) + 0x1f))) < var_g), "DAO PQC Failure: hybrid WOTS+ECDSA invalid or signer not master");
        require(arg2 - 0x1961, "DAO PQC Failure: hybrid WOTS+ECDSA invalid or signer not master");
        require(!(keccak256(var_e)), "DAO PQC Failure: hybrid WOTS+ECDSA invalid or signer not master");
        require(!0, "DAO PQC Failure: hybrid WOTS+ECDSA invalid or signer not master");
        unresolved_3435b145 = 0;
        require(unresolved_70da2633 == 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff, "DAO PQC Failure: hybrid WOTS+ECDSA invalid or signer not master");
        unresolved_70da2633 = 0x01 + unresolved_70da2633;
        emit Event_93dfc543(arg1, keccak256(var_e));
        if (!address(fundsUnlocked >> 0x08)) {
            require(!address(fundsUnlocked >> 0x08));
            require(!unresolved_3435b145);
            require(0x0860 > (arg2));
            require(0x10c0 > (arg2));
            require(0x1920 > (arg2));
            require(0x1961 > (arg2));
            require(0x0860 > 0xffffffffffffffff);
            var_g = var_g + 0x0880;
            var_e = msg.data[2180:4324];
            require(((var_g + 0x0880) > 0xffffffffffffffff) | ((var_g + 0x0880) < var_g));
            require(keccak256(var_e) - unresolved_3435b145);
            require(0x0860 > 0xffffffffffffffff);
            var_g = var_g + 0x0880;
            require(((var_g + 0x0880) > 0xffffffffffffffff) | ((var_g + 0x0880) < var_g));
        }
    }
    
    /// @custom:selector    0xb307fc6d
    /// @custom:signature   memberList(uint256 arg0) public view returns (address)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function memberList(uint256 arg0) public view returns (address) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(!arg0 < getMemberCount);
        require(!arg0 < getMemberCount);
        var_a = 0x02;
        return address(storage_map_z[var_a] >> 0);
    }
    
    /// @custom:selector    0x6695fd8b
    /// @custom:signature   Unresolved_6695fd8b() public payable returns (uint256)
    function Unresolved_6695fd8b() public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        var_b = 0x04;
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c));
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_a8f9e43d(var_f); // staticcall
        require(!ret0.length);
        return 0;
        require(((0x60 + var_h) - 0x60) < 0x20);
        require(var_b - (address(var_b)));
        return address(var_b);
        if (var_h < 0x20) {
            return 0;
            if (ret0.length > 0xffffffffffffffff) {
            }
        }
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
    
    /// @custom:selector    0x1163b2b0
    /// @custom:signature   sweepETH(address arg0) public payable
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function sweepETH(address arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        require(!(msg.sender == (address(fundsUnlocked >> 0x08))), "Unauthorized: Master Controller only");
        require(!(address(arg0)), "No ETH to sweep");
        require(!address(this).balance, "No ETH to sweep");
        (bool success, bytes memory ret0) = address(arg0).transfer(address(this).balance);
        require(!ret0.length, "ETH sweep failed");
        emit EthSwept(address(arg0), address(this).balance);
        require(ret0.length > 0xffffffffffffffff, "Invalid recipient");
        require(((var_h + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f))) > 0xffffffffffffffff) | ((var_h + (uint248((0x20 + (0x1f + ret0.length)) + 0x1f))) < var_h), "Invalid recipient");
    }
    
    /// @custom:selector    0x222889d6
    /// @custom:signature   Unresolved_222889d6(address arg0, uint256 arg1, uint256 arg2, uint256 arg3, uint256 arg4, uint256 arg5, uint256 arg6) public view
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    /// @param              arg3 ["uint256", "bytes32", "int256"]
    /// @param              arg4 ["uint256", "bytes32", "int256"]
    /// @param              arg5 ["uint256", "bytes32", "int256"]
    /// @param              arg6 ["uint256", "bytes32", "int256"]
    function Unresolved_222889d6(address arg0, uint256 arg1, uint256 arg2, uint256 arg3, uint256 arg4, uint256 arg5, uint256 arg6) public view {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0xe0);
        require(arg0 - (address(arg0)));
        require(arg2 > 0xffffffffffffffff);
        require(arg2 > 0xffffffffffffffff);
        require(arg4 > 0xffffffffffffffff);
        require(arg4 > 0xffffffffffffffff);
        require(arg5 > 0xffffffffffffffff);
        require(arg5 > 0xffffffffffffffff);
        require(!(bytes1(fundsUnlocked)), "Disbursements paused");
        require(!(bytes1(unresolved_9ebcab6d >> 0x08)), "Disbursements paused");
        require(!(!bytes1(unresolved_9ebcab6d >> 0x10)), "Disbursements paused");
        require(unresolved_f8aff21f > (unresolved_f8aff21f + 0x4f1a00), "Robot timeout active: Funds can only be released 1 time every 2 months");
        require(block.timestamp < (unresolved_f8aff21f + 0x4f1a00), "Robot timeout active: Funds can only be released 1 time every 2 months");
        require(arg3 - unresolved_54f8ddad, "Invalid execution nonce");
        require(!address(arg0));
        require(!arg1);
        require(arg2 > 0xffffffffffffffff);
        require(((var_i + (uint248((0x20 + (0x1f + (arg2))) + 0x1f))) > 0xffffffffffffffff) | ((var_i + (uint248((0x20 + (0x1f + (arg2))) + 0x1f))) < var_i));
    }
    
    /// @custom:selector    0xa8d1f669
    /// @custom:signature   Unresolved_a8d1f669(uint256 arg0) public pure
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_a8d1f669(uint256 arg0) public pure {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(((var_c + (uint248((0x20 + (0x1f + (arg0))) + 0x1f))) > 0xffffffffffffffff) | ((var_c + (uint248((0x20 + (0x1f + (arg0))) + 0x1f))) < var_c));
    }
    
    /// @custom:selector    0x934f4b31
    /// @custom:signature   Unresolved_934f4b31(uint256 arg0) public payable returns (uint256)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_934f4b31(uint256 arg0) public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        address var_b = msg.sender;
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).{ value: 0 ether }Unresolved_23b872dd(var_b); // call
        require(!0);
        var_b = address(this);
        (bool success, bytes memory ret0) = address(0x0eba7906fbef9cba9b18a25e407a004a7dd9eac8).Unresolved_70a08231(var_b); // staticcall
        emit VaultDeposited(msg.sender, arg0, 0);
        return 0x01;
        require(0x20 > ret0.length);
        require(((var_f + 0x20) > 0xffffffffffffffff) | ((var_f + 0x20) < var_f));
        uint256 var_f = var_f + 0x20;
        require(((var_f + 0x20) - var_f) < 0x20);
        emit VaultDeposited(msg.sender, arg0, var_f.length);
        return 0x01;
        if (0x20 > ret0.length) {
        }
    }
    
    /// @custom:selector    0x7a4db2da
    /// @custom:signature   Unresolved_7a4db2da() public payable returns (uint256)
    function Unresolved_7a4db2da() public payable returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        (bool success, bytes memory ret0) = address(this).Unresolved_6695fd8b(var_b); // staticcall
        return 0x13c5e242e0de4edb17eba6eb466fb8cda6440c92 == 0;
        require(0x20 > ret0.length);
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        uint256 var_c = var_c + 0x20;
        require(((var_c + 0x20) - var_c) < 0x20);
        require(var_c.length - (address(var_c.length)));
        return 0x13c5e242e0de4edb17eba6eb466fb8cda6440c92 == (address(var_c.length));
    }
    
    /// @custom:selector    0xafe8439f
    /// @custom:signature   Unresolved_afe8439f() public payable
    function Unresolved_afe8439f() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(!(address(pendingMaster)), "Not pending master");
        require(msg.sender - (address(pendingMaster)), "Not pending master");
        require(unresolved_e2ab3c0e > (unresolved_e2ab3c0e + 0x02a300), "Master transfer delay active");
        require(block.timestamp < (unresolved_e2ab3c0e + 0x02a300), "Master transfer delay active");
        fundsUnlocked = (address(pendingMaster << 0x08)) | (uint96(fundsUnlocked));
        pendingMaster = uint96(pendingMaster);
        unresolved_e2ab3c0e = 0;
        emit Event_b1e51fbd(address(fundsUnlocked >> 0x08), address((pendingMaster << 0x08) | (uint96(fundsUnlocked)) >> 0x08));
    }
    
    /// @custom:selector    0x28545036
    /// @custom:signature   Unresolved_28545036() public payable
    function Unresolved_28545036() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        require(!(msg.sender == (address(fundsUnlocked >> 0x08))), "Unauthorized: Master Controller only");
        require(!(bytes1(unresolved_9ebcab6d)), "Revoke delay active: 7 days after last config change");
        require(!(address(unresolved_c43a7ff7)), "Revoke delay active: 7 days after last config change");
        require(!unresolved_cffb8a32, "Revoke delay active: 7 days after last config change");
        require(store_f > (store_f + 0x093a80), "Revoke delay active: 7 days after last config change");
        require(block.timestamp < (store_f + 0x093a80), "Revoke delay active: 7 days after last config change");
        unresolved_9ebcab6d = uint248(unresolved_9ebcab6d);
        emit Event_66346e71(msg.sender, block.timestamp);
        emit Event_535fe207(msg.sender, block.timestamp);
    }
    
    /// @custom:selector    0x049872ca
    /// @custom:signature   Unresolved_049872ca() public payable returns (bool)
    function Unresolved_049872ca() public payable returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        (bool success, bytes memory ret0) = address(this).Unresolved_4d08e491(var_b); // staticcall
        return 0;
        require(0x20 > ret0.length);
        require(((var_c + 0x20) > 0xffffffffffffffff) | ((var_c + 0x20) < var_c));
        uint256 var_c = var_c + 0x20;
        require(((var_c + 0x20) - var_c) < 0x20);
        require(var_c.length - var_c.length);
        return var_c.length;
    }
    
    /// @custom:selector    0x9d3857bc
    /// @custom:signature   _getCurrentMonth() public view returns (uint256)
    function _getCurrentMonth() public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        if (!(!block.timestamp / 0x278d00) | (0x278d00 == (((block.timestamp / 0x278d00) * 0x278d00) / (block.timestamp / 0x278d00)))) {
            return (block.timestamp / 0x278d00) * 0x278d00;
        }
    }
    
    /// @custom:selector    0xa367c9f6
    /// @custom:signature   Unresolved_a367c9f6(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_a367c9f6(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - arg0);
        require(!(msg.sender == (address(fundsUnlocked >> 0x08))), "Unauthorized: Master Controller only");
        require(!(bytes1(unresolved_9ebcab6d)), "Configuration permanently locked");
        unresolved_9ebcab6d = (uint248(unresolved_9ebcab6d)) | (bytes1(arg0 << 0x10));
        emit Event_75ff98f3(msg.sender, arg0);
    }
    
    /// @custom:selector    0x22e2e12d
    /// @custom:signature   Unresolved_22e2e12d(uint256 arg0, uint256 arg1, uint256 arg2) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    /// @param              arg2 ["uint256", "bytes32", "int256"]
    function Unresolved_22e2e12d(uint256 arg0, uint256 arg1, uint256 arg2) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x60);
        require(arg0 > 0xffffffffffffffff);
        require(!((arg0 + 0x23) < msg.data.length), "Proposal must align with off-grid ISKON mission");
        require(arg0 > 0xffffffffffffffff, "Proposal must align with off-grid ISKON mission");
        require(((var_c + (uint248((0x20 + (0x1f + (arg0))) + 0x1f))) > 0xffffffffffffffff) | ((var_c + (uint248((0x20 + (0x1f + (arg0))) + 0x1f))) < var_c), "Proposal must align with off-grid ISKON mission");
        uint256 var_c = var_c + (uint248((0x20 + (0x1f + (arg0))) + 0x1f));
        uint256 var_d = (arg0);
        require((arg0 + 0x24) + var_d > msg.data.length, "Proposal must align with off-grid ISKON mission");
        address var_a = msg.sender;
        require(!(bytes1(storage_map_a[var_a])), "Proposal must align with off-grid ISKON mission");
        require(!var_c.length, "Proposal must align with off-grid ISKON mission");
        require(var_c.length < 0x0a, "Proposal must align with off-grid ISKON mission");
        require(((var_c + 0x40) > 0xffffffffffffffff) | ((var_c + 0x40) < var_c), "Proposal must align with off-grid ISKON mission");
        var_c = var_c + 0x40;
        require(!var_c.length, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        require(!0x01, "Proposal must align with off-grid ISKON mission");
        if (!(!block.timestamp / 0x278d00) | (0x278d00 == (((block.timestamp / 0x278d00) * 0x278d00) / (block.timestamp / 0x278d00)))) {
            var_a = (block.timestamp / 0x278d00) * 0x278d00;
            require(!((!block.timestamp / 0x278d00) | (0x278d00 == (((block.timestamp / 0x278d00) * 0x278d00) / (block.timestamp / 0x278d00)))), "Insufficient active monthly LP tokens (50 LP required for proposal)");
            require(storage_map_a[var_a] < 0x02b5e3af16b1880000, "Insufficient active monthly LP tokens (50 LP required for proposal)");
            var_a = (block.timestamp / 0x278d00) * 0x278d00;
            storage_map_a[var_a] = storage_map_a[var_a] + 0xfffffffffffffffffffffffffffffffffffffffffffffffd4a1c50e94e780000;
            require((storage_map_a[var_a] + 0xfffffffffffffffffffffffffffffffffffffffffffffffd4a1c50e94e780000) > storage_map_a[var_a], "Insufficient active monthly LP tokens (50 LP required for proposal)");
            proposalCount = 0x01 + proposalCount;
            var_a = 0x01 + proposalCount;
            storage_map_a[var_a] = 0x01 + proposalCount;
            storage_map_j[var_a] = msg.sender | (uint96(storage_map_j[var_a]));
            require(proposalCount == 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff, "Insufficient active monthly LP tokens (50 LP required for proposal)");
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(var_c.length > 0xffffffffffffffff, "Insufficient active monthly LP tokens (50 LP required for proposal)");
            require(!(bytes1(storage_map_k[var_a])), "Insufficient active monthly LP tokens (50 LP required for proposal)");
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            require(((storage_map_k[var_a] >> 0x01) < 0x20) == (bytes1(storage_map_k[var_a])), "Insufficient active monthly LP tokens (50 LP required for proposal)");
            var_a = keccak256(var_a) + 0x02;
            require((storage_map_k[var_a] >> 0x01) > 0x1f, "Insufficient active monthly LP tokens (50 LP required for proposal)");
            require(var_c.length < 0x20, "Insufficient active monthly LP tokens (50 LP required for proposal)");
            require(keccak256(var_a) + ((var_c.length + 0x1f) >> 0x05) < (((0x1f + (storage_map_k[var_a] >> 0x01)) >> 0x05) + keccak256(var_a)), "Insufficient active monthly LP tokens (50 LP required for proposal)");
            var_a = keccak256(var_a) + 0x02;
            require(0x01 == (var_c.length > 0x1f), "Insufficient active monthly LP tokens (50 LP required for proposal)");
            require(0 < (uint248(var_c.length)), "Insufficient active monthly LP tokens (50 LP required for proposal)");
            storage_map_a[var_a] = (~(0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff >> (bytes1(var_c.length << 0x03)))) & (var_n);
            storage_map_k[var_a] = (var_c.length << 0x01) + 0x01;
            storage_map_h[var_a] = arg1;
            require(uint248(var_c.length) < var_c.length, "Insufficient active monthly LP tokens (50 LP required for proposal)");
            require(!(!arg2 | (0x015180 == ((arg2 * 0x015180) / arg2))), "Insufficient active monthly LP tokens (50 LP required for proposal)");
            var_a = 0x4e487b7100000000000000000000000000000000000000000000000000000000;
            storage_map_r[var_a] = block.timestamp + (arg2 * 0x015180);
            storage_map_i[var_a] = 0x02b5e3af16b1880000;
            emit ProposalCreated(0x01 + proposalCount, msg.sender, 0x80, arg1, block.timestamp + (arg2 * 0x015180), 0x02b5e3af16b1880000, var_c.length);
            require(block.timestamp > (block.timestamp + (arg2 * 0x015180)), "Insufficient active monthly LP tokens (50 LP required for proposal)");
        }
        require(var_c.length < var_c.length, "Proposal must align with off-grid ISKON mission");
        require((var_c.length - var_c.length) > var_c.length, "Proposal must align with off-grid ISKON mission");
        require(0 > (var_c.length - var_c.length), "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        require(!0, "Proposal must align with off-grid ISKON mission");
        if (0x01) {
            if (0 == 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff) {
                if ((var_c.length - var_c.length) > var_c.length) {
                    if (0 > 0) {
                        require(0x01, "Empty description");
                        require(0 == 0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff, "Empty description");
                        require((var_c.length - var_c.length) > var_c.length, "Empty description");
                        require(0 > 0, "Empty description");
                        require(!((var_u >> 0xf8) > 0x5a), "Empty description");
                        require(bytes1(var_u >> 0xf8) - (bytes1(var_u >> 0xf8)), "Empty description");
                    }
                    require((bytes1(var_u >> 0xf8) + 0x20) > 0xff, "Empty description");
                    require(!((var_u >> 0xf8) < 0x41), "Empty description");
                }
            }
        }
    }
    
    /// @custom:selector    0x600303d8
    /// @custom:signature   hasVotedOnProposal(uint256 arg0, address arg1) public view returns (bool)
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    /// @param              arg1 ["address", "uint160", "bytes20", "int160"]
    function hasVotedOnProposal(uint256 arg0, address arg1) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg1 - (address(arg1)));
        var_a = address(arg1);
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0x4c3b5ee4
    /// @custom:signature   Unresolved_4c3b5ee4(address arg0, uint256 arg1) public view returns (uint256)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    /// @param              arg1 ["uint256", "bytes32", "int256"]
    function Unresolved_4c3b5ee4(address arg0, uint256 arg1) public view returns (uint256) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x40);
        require(arg0 - (address(arg0)));
        var_a = arg1;
        return storage_map_a[var_a];
    }
    
    /// @custom:selector    0xa677053f
    /// @custom:signature   Unresolved_a677053f(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_a677053f(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 > 0xffffffffffffffff);
        require(arg0 > 0xffffffffffffffff);
        require(!(msg.sender == (address(fundsUnlocked >> 0x08))), "Unauthorized: Master Controller only");
        require(!bytes1(unresolved_9ebcab6d));
        require(!(arg0) == 0x0860);
        require(arg0 > 0xffffffffffffffff);
        require(((var_h + (uint248((0x20 + (0x1f + (arg0))) + 0x1f))) > 0xffffffffffffffff) | ((var_h + (uint248((0x20 + (0x1f + (arg0))) + 0x1f))) < var_h));
        var_i = msg.data[36:36];
        unresolved_3435b145 = keccak256(var_i);
        store_f = block.timestamp;
        emit Event_6d36612d(msg.sender, keccak256(var_i));
    }
    
    /// @custom:selector    0xc9031934
    /// @custom:signature   approvedMembers(address arg0) public view returns (bool)
    /// @param              arg0 ["address", "uint160", "bytes20", "int160"]
    function approvedMembers(address arg0) public view returns (bool) {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - (address(arg0)));
        address var_a = address(arg0);
        return !(!bytes1(storage_map_a[var_a]));
    }
    
    /// @custom:selector    0xcd19ffc4
    /// @custom:signature   Unresolved_cd19ffc4() public payable
    function Unresolved_cd19ffc4() public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0);
        address var_a = msg.sender;
        require(!(bytes1(storage_map_a[var_a])), "Already claimed for this month");
        require(!((!block.timestamp / 0x278d00) | (0x278d00 == (((block.timestamp / 0x278d00) * 0x278d00) / (block.timestamp / 0x278d00)))), "Already claimed for this month");
        var_a = (block.timestamp / 0x278d00) * 0x278d00;
        require(bytes1(storage_map_a[var_a]), "Already claimed for this month");
        var_a = (block.timestamp / 0x278d00) * 0x278d00;
        storage_map_a[var_a] = (uint248(storage_map_a[var_a])) | 0x01;
        var_a = (block.timestamp / 0x278d00) * 0x278d00;
        storage_map_a[var_a] = 0x056bc75e2d63100000;
        emit Event_9670c316(address(msg.sender), (block.timestamp / 0x278d00) * 0x278d00, 0x056bc75e2d63100000);
    }
    
    /// @custom:selector    0xa30d2fdf
    /// @custom:signature   Unresolved_a30d2fdf(uint256 arg0) public payable
    /// @param              arg0 ["uint256", "bytes32", "int256"]
    function Unresolved_a30d2fdf(uint256 arg0) public payable {
        require(msg.value);
        require((0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffc + msg.data.length) < 0x20);
        require(arg0 - arg0);
        require(!(msg.sender == (address(fundsUnlocked >> 0x08))), "Unauthorized: Master Controller only");
        unresolved_091b9b18 = (bytes1(arg0)) | (uint248(unresolved_091b9b18));
        emit Event_84c4f00a(arg0);
    }
}