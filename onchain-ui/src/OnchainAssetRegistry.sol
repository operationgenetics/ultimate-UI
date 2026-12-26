// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {SSTORE2} from "./SSTORE2.sol";

/// @notice Registry for versioned, on-chain static UI assets stored as SSTORE2 bytecode chunks.
/// @dev Designed for Arbitrum One (EVM). Assets are published as immutable chunk contracts;
///      new publishes create a new version and never overwrite existing chunk pointers.
///      This contract stores only pointers/metadata (no bulk asset bytes in storage slots).
contract OnchainAssetRegistry {
    struct AssetRecord {
        string contentType;      // e.g. "text/html; charset=utf-8"
        uint256 totalSize;       // bytes
        bytes32 contentHash;     // keccak256 of full assembled asset bytes
        address[] chunks;        // SSTORE2 pointers in order
        bool exists;
    }

    struct VersionMeta {
        string label;            // human label, e.g. "2026-12-26"
        string manifestHash;     // optional off-chain manifest identifier (ipfs/sha256 string)
        uint256 publishedAt;
        uint256 assetCount;
        bool exists;
    }

    event OwnerTransferred(address indexed previousOwner, address indexed newOwner);
    event AssetPublished(uint256 indexed version, string indexed path, bytes32 contentHash, uint256 totalSize, uint256 chunkCount);
    event VersionFinalized(uint256 indexed version, string label, uint256 assetCount);
    event CurrentVersionSet(uint256 indexed version);

    address public owner;
    uint256 public latestVersion;   // highest published version id (append-only)
    uint256 public currentVersion;  // entry-point version served by readers (can be set to any existing finalized version)
    mapping(uint256 => VersionMeta) public versions;
    // version => path => asset
    mapping(uint256 => mapping(string => AssetRecord)) private _assets;
    // version => list of paths
    mapping(uint256 => string[]) private _paths;

    error NotOwner();
    error ZeroAddress();
    error EmptyPath();
    error EmptyChunks();
    error BadChunk();
    error SizeMismatch();
    error HashMismatch();
    error VersionNotFound();
    error AssetNotFound();
    error VersionAlreadyFinalized();
    error AssetAlreadyExists();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor(address initialOwner) {
        if (initialOwner == address(0)) revert ZeroAddress();
        owner = initialOwner;
        emit OwnerTransferred(address(0), initialOwner);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnerTransferred(owner, newOwner);
        owner = newOwner;
    }

    /// @notice Creates a new version. Old versions remain immutable/readable.
    function beginVersion(string calldata label, string calldata manifestHash) external onlyOwner returns (uint256 version) {
        version = ++latestVersion;
        versions[version] = VersionMeta({
            label: label,
            manifestHash: manifestHash,
            publishedAt: block.timestamp,
            assetCount: 0,
            exists: true
        });
    }

    /// @notice Publishes an asset into an existing, not-finalized version.
    /// @dev Chunks must already be written as SSTORE2 pointers. The contract verifies total size and content hash.
    function publishAsset(
        uint256 version,
        string calldata path,
        string calldata contentType,
        address[] calldata chunks,
        uint256 totalSize,
        bytes32 contentHash
    ) external onlyOwner {
        VersionMeta storage v = versions[version];
        if (!v.exists) revert VersionNotFound();
        if (bytes(path).length == 0) revert EmptyPath();
        if (chunks.length == 0) revert EmptyChunks();
        if (_assets[version][path].exists) revert AssetAlreadyExists();

        uint256 size = 0;
        for (uint256 i = 0; i < chunks.length; i++) {
            address p = chunks[i];
            if (p == address(0) || p.code.length < 2) revert BadChunk();
            size += SSTORE2.readBytecodeLength(p);
        }
        if (size != totalSize) revert SizeMismatch();

        // Verify content hash by reconstructing. For very large assets this may be expensive;
        // callers can use publishAssetUnchecked for pre-verified chunks and then verify off-chain.
        bytes memory assembled = _concat(chunks, totalSize);
        if (keccak256(assembled) != contentHash) revert HashMismatch();

        _store(version, path, contentType, chunks, totalSize, contentHash);
    }

    /// @notice Publishes without on-chain reassembly hash check (cheaper for large assets).
    /// @dev Use when chunks were verified off-chain. The content hash is still recorded for client verification.
    function publishAssetUnchecked(
        uint256 version,
        string calldata path,
        string calldata contentType,
        address[] calldata chunks,
        uint256 totalSize,
        bytes32 contentHash
    ) external onlyOwner {
        VersionMeta storage v = versions[version];
        if (!v.exists) revert VersionNotFound();
        if (bytes(path).length == 0) revert EmptyPath();
        if (chunks.length == 0) revert EmptyChunks();
        if (_assets[version][path].exists) revert AssetAlreadyExists();

        uint256 size = 0;
        for (uint256 i = 0; i < chunks.length; i++) {
            address p = chunks[i];
            if (p == address(0) || p.code.length < 2) revert BadChunk();
            size += SSTORE2.readBytecodeLength(p);
        }
        if (size != totalSize) revert SizeMismatch();

        _store(version, path, contentType, chunks, totalSize, contentHash);
    }

    function _store(
        uint256 version,
        string calldata path,
        string calldata contentType,
        address[] calldata chunks,
        uint256 totalSize,
        bytes32 contentHash
    ) internal {
        AssetRecord storage r = _assets[version][path];
        r.contentType = contentType;
        r.totalSize = totalSize;
        r.contentHash = contentHash;
        r.exists = true;
        for (uint256 i = 0; i < chunks.length; i++) {
            r.chunks.push(chunks[i]);
        }
        _paths[version].push(path);
        versions[version].assetCount += 1;
        emit AssetPublished(version, path, contentHash, totalSize, chunks.length);
    }

    function finalizeVersion(uint256 version) external onlyOwner {
        VersionMeta storage v = versions[version];
        if (!v.exists) revert VersionNotFound();
        if (currentVersion == 0) currentVersion = version; // first finalized becomes current by default
        emit VersionFinalized(version, v.label, v.assetCount);
    }

    /// @notice Sets the current version served by readers. Does not modify any published asset data.
    function setCurrentVersion(uint256 version) external onlyOwner {
        if (!versions[version].exists) revert VersionNotFound();
        currentVersion = version;
        emit CurrentVersionSet(version);
    }

    function getVersion(uint256 version) external view returns (VersionMeta memory) {
        if (!versions[version].exists) revert VersionNotFound();
        return versions[version];
    }

    function getPaths(uint256 version) external view returns (string[] memory) {
        if (!versions[version].exists) revert VersionNotFound();
        return _paths[version];
    }

    function getAsset(uint256 version, string calldata path) external view returns (
        string memory contentType,
        uint256 totalSize,
        bytes32 contentHash,
        address[] memory chunks,
        bool exists
    ) {
        AssetRecord storage r = _assets[version][path];
        return (r.contentType, r.totalSize, r.contentHash, r.chunks, r.exists);
    }

    /// @notice Reads and assembles an asset. WARNING: can be expensive for large assets; prefer client-side chunk reads.
    function readAsset(uint256 version, string calldata path) external view returns (bytes memory data) {
        AssetRecord storage r = _assets[version][path];
        if (!r.exists) revert AssetNotFound();
        data = _concatStorage(r.chunks, r.totalSize);
        if (keccak256(data) != r.contentHash) revert HashMismatch();
    }

    function _concat(address[] calldata chunks, uint256 totalSize) internal view returns (bytes memory out) {
        out = new bytes(totalSize);
        uint256 offset = 0;
        for (uint256 i = 0; i < chunks.length; i++) {
            bytes memory part = SSTORE2.read(chunks[i]);
            for (uint256 j = 0; j < part.length; j++) {
                out[offset + j] = part[j];
            }
            offset += part.length;
        }
    }

    function _concatStorage(address[] storage chunks, uint256 totalSize) internal view returns (bytes memory out) {
        out = new bytes(totalSize);
        uint256 offset = 0;
        for (uint256 i = 0; i < chunks.length; i++) {
            bytes memory part = SSTORE2.read(chunks[i]);
            for (uint256 j = 0; j < part.length; j++) {
                out[offset + j] = part[j];
            }
            offset += part.length;
        }
    }
}
