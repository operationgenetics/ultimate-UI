// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * Minimal "site pointer" for fully on-chain decentralized hosting:
 * the UI (static export or server build) can read the on-chain URL and
 * offer it as the canonical site location. Set once via setSite(url)
 * by the owner (the deployer wallet).
 */
contract SitePointer {
    string public siteUrl;
    address public owner;

    event SiteSet(address indexed updater, string url);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    function setSite(string memory url) external onlyOwner {
        siteUrl = url;
        emit SiteSet(msg.sender, url);
    }
}
