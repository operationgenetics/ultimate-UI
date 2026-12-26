// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {SSTORE2} from "../src/SSTORE2.sol";
import {SSTORE2Writer} from "../src/SSTORE2Writer.sol";
import {OnchainAssetRegistry} from "../src/OnchainAssetRegistry.sol";

interface Vm {
    function prank(address) external;
    function expectRevert() external;
    function expectRevert(bytes4) external;
    function addr(uint256) external returns (address);
}

contract OnchainAssetRegistryTest {
    Vm constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    OnchainAssetRegistry reg;
    SSTORE2Writer writer;
    address owner = address(0xA11CE);
    address other = address(0xB0B);

    function setUp() public {
        reg = new OnchainAssetRegistry(owner);
        writer = new SSTORE2Writer();
    }

    function _writeChunks(bytes memory data, uint256 chunkSize) internal returns (address[] memory chunks) {
        uint256 n = (data.length + chunkSize - 1) / chunkSize;
        chunks = new address[](n);
        for (uint256 i = 0; i < n; i++) {
            uint256 start = i * chunkSize;
            uint256 end = start + chunkSize;
            if (end > data.length) end = data.length;
            bytes memory part = new bytes(end - start);
            for (uint256 j = 0; j < part.length; j++) part[j] = data[start + j];
            chunks[i] = writer.write(part);
        }
    }

    function _assertEq(bytes memory a, bytes memory b) internal pure {
        require(a.length == b.length, "len mismatch");
        for (uint256 i = 0; i < a.length; i++) require(a[i] == b[i], "byte mismatch");
    }

    function test_chunking_and_reconstruction_roundtrip() public {
        bytes memory asset = bytes("<html><body><h1>Hello Arbitrum One</h1><p>On-chain UI</p></body></html>");
        address[] memory chunks = _writeChunks(asset, 17); // force multiple chunks
        require(chunks.length > 1, "expected multiple chunks");

        vm.prank(owner);
        uint256 v = reg.beginVersion("v1", "manifest-sha256-test");
        vm.prank(owner);
        reg.publishAsset(v, "/index.html", "text/html; charset=utf-8", chunks, asset.length, keccak256(asset));

        (string memory ct, uint256 size, bytes32 hash, address[] memory gotChunks, bool exists) = reg.getAsset(v, "/index.html");
        require(exists, "asset missing");
        require(size == asset.length, "size");
        require(hash == keccak256(asset), "hash");
        require(gotChunks.length == chunks.length, "chunk count");
        require(keccak256(bytes(ct)) == keccak256(bytes("text/html; charset=utf-8")), "ct");

        bytes memory readBack = reg.readAsset(v, "/index.html");
        _assertEq(readBack, asset);
    }

    function test_content_hash_verification_rejects_wrong_hash() public {
        bytes memory asset = bytes("abc123");
        address[] memory chunks = _writeChunks(asset, 2);
        vm.prank(owner);
        uint256 v = reg.beginVersion("v1", "");
        vm.prank(owner);
        vm.expectRevert(OnchainAssetRegistry.HashMismatch.selector);
        reg.publishAsset(v, "/a.txt", "text/plain", chunks, asset.length, keccak256(bytes("wrong")));
    }

    function test_rejects_missing_or_bad_chunk_pointer() public {
        bytes memory asset = bytes("abc123");
        address[] memory chunks = _writeChunks(asset, 3);
        chunks[1] = address(0x1234); // no code
        vm.prank(owner);
        uint256 v = reg.beginVersion("v1", "");
        vm.prank(owner);
        vm.expectRevert(OnchainAssetRegistry.BadChunk.selector);
        reg.publishAssetUnchecked(v, "/a.txt", "text/plain", chunks, asset.length, keccak256(asset));
    }

    function test_rejects_size_mismatch() public {
        bytes memory asset = bytes("abc123");
        address[] memory chunks = _writeChunks(asset, 2);
        vm.prank(owner);
        uint256 v = reg.beginVersion("v1", "");
        vm.prank(owner);
        vm.expectRevert(OnchainAssetRegistry.SizeMismatch.selector);
        reg.publishAssetUnchecked(v, "/a.txt", "text/plain", chunks, asset.length + 1, keccak256(asset));
    }

    function test_versioning_is_immutable_new_version_does_not_overwrite_old() public {
        bytes memory v1Asset = bytes("version-one");
        bytes memory v2Asset = bytes("version-two-changed");
        address[] memory c1 = _writeChunks(v1Asset, 4);
        address[] memory c2 = _writeChunks(v2Asset, 4);

        vm.prank(owner);
        uint256 v1 = reg.beginVersion("v1", "");
        vm.prank(owner);
        reg.publishAsset(v1, "/index.html", "text/plain", c1, v1Asset.length, keccak256(v1Asset));

        vm.prank(owner);
        uint256 v2 = reg.beginVersion("v2", "");
        vm.prank(owner);
        reg.publishAsset(v2, "/index.html", "text/plain", c2, v2Asset.length, keccak256(v2Asset));

        require(v2 == v1 + 1, "version increment");
        _assertEq(reg.readAsset(v1, "/index.html"), v1Asset);
        _assertEq(reg.readAsset(v2, "/index.html"), v2Asset);
        require(reg.latestVersion() == v2, "latest");
    }

    function test_cannot_publish_same_path_twice_in_same_version() public {
        bytes memory asset = bytes("hello");
        address[] memory c1 = _writeChunks(asset, 2);
        address[] memory c2 = _writeChunks(asset, 2);
        vm.prank(owner);
        uint256 v = reg.beginVersion("v1", "");
        vm.prank(owner);
        reg.publishAsset(v, "/index.html", "text/plain", c1, asset.length, keccak256(asset));
        vm.prank(owner);
        vm.expectRevert(OnchainAssetRegistry.AssetAlreadyExists.selector);
        reg.publishAsset(v, "/index.html", "text/plain", c2, asset.length, keccak256(asset));
    }

    function test_only_owner_can_publish() public {
        bytes memory asset = bytes("hello");
        address[] memory chunks = _writeChunks(asset, 2);
        vm.prank(owner);
        uint256 v = reg.beginVersion("v1", "");
        vm.prank(other);
        vm.expectRevert(OnchainAssetRegistry.NotOwner.selector);
        reg.publishAsset(v, "/index.html", "text/plain", chunks, asset.length, keccak256(asset));
    }
}
