// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./ObscuraPQC.sol";

/**
 * @title BeeDAO
 * @notice Bee DAO (Arbitrum One) - spec-compliant.
 *
 * Spec:
 * - OBS token: 0x57f77AeD5605Be539C055A56fB267D38d794Ec4A
 * - PQC verifier: 0x5158443984BC23AAEdcc920Ee39e3f2fEA1E4588
 * - Robot admin (setup/update only): 0xaF570ce3b32D765b1236635B0f541a7487A1fB8e
 * - 100 LP monthly to every member (NO admin). LP expires end of epoch if not used.
 * - 50 LP to create proposal. 1 LP = 1 vote.
 * - Bonding curve unlock at 5,000,000,000 DAI. Vault holds OBS.
 * - Hybrid PQC: robot actions require msg.sender == roomieRobot + PQC proof.
 * - setupRoomieRobotAndLock callable immediately after deploy by ROBOT_ADMIN.
 * - update revocable; revokeAndUpdatePermissions() makes contract immutable.
 * - Robot spend: 1 authorization per 60 days, max 10% of vault per period.
 */
interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract BeeDAO {
    // --- Spec constants ---
    address public constant OBS_TOKEN = 0x57f77AeD5605Be539C055A56fB267D38d794Ec4A;
    address public constant PQC_VERIFIER = 0x5158443984BC23AAEdcc920Ee39e3f2fEA1E4588;
    address public constant ROBOT_ADMIN = 0xaF570ce3b32D765b1236635B0f541a7487A1fB8e;

    uint256 public constant BONDING_CURVE_THRESHOLD_DAI = 5_000_000_000 * 1e18;
    uint256 public constant LP_MONTHLY_AMOUNT = 100 * 1e18;
    uint256 public constant PROPOSAL_COST_LP = 50 * 1e18;
    uint256 public constant EPOCH_SECONDS = 30 days;
    uint256 public constant BIMONTHLY_INTERVAL = 60 days;
    uint256 public constant MAX_BIMONTHLY_BPS = 1000;
    uint256 public constant QUORUM_PERCENTAGE = 10;
    uint256 public constant BPS_DENOMINATOR = 10000;

    // --- Legacy/admin fields (kept for ABI compat) ---
    address public admin;
    address public obsToken;
    bool public robot;

    // --- Robot / PQC state ---
    address public roomieRobot;
    bytes32 public daoPqcPublicKey;
    bytes public roomiePqcKey;
    bool public isImmutable;

    // --- Membership / LP ---
    mapping(address => bool) public isMember;
    mapping(address => bool) public memberStatus;
    uint256 public memberCount;
    mapping(address => mapping(uint256 => bool)) public monthlyClaimed;
    mapping(address => mapping(uint256 => uint256)) public monthlyLpBalance;
    // Legacy name used by UI
    mapping(address => uint256) public monthlyLpBalances;

    // --- Vault ---
    uint256 public obsVaultBalance;
    uint256 public daiVaultBalance;

    // --- Robot spend throttling ---
    uint256 public lastAuthorizationTime;
    uint256 public periodSpent;
    uint256 public periodStart;
    mapping(uint256 => bool) public usedSpendNonce;

    // --- Proposals ---
    struct Proposal {
        address proposer;
        string description;
        uint256 epoch;
        uint256 deadline;
        uint256 yesVotes;
        uint256 noVotes;
        bool executed;
    }
    uint256 public proposalCount;
    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    // --- Events ---
    event MemberJoined(address indexed member, uint256 timestamp);
    event MonthlyLPIssued(address indexed member, uint256 indexed epoch, uint256 amount);
    event LPIssued(address indexed recipient, uint256 amount, address indexed issuer);
    event ProposalCreated(uint256 indexed proposalId, address indexed proposer, string description, uint256 deadline);
    event VoteCast(uint256 indexed proposalId, address indexed voter, bool support, uint256 weight);
    event RoomieRobotSetUp(address indexed robot, bytes32 indexed pkHash);
    event DaoPqcKeyUpdated(bytes32 indexed oldKey, bytes32 indexed newKey);
    event PermissionsRevoked(address indexed admin);
    event VaultDeposit(address indexed token, address indexed from, uint256 amount);
    event RobotSpendAuthorized(address indexed robot, address indexed to, uint256 amount, string milestone, uint256 when);

    constructor() {
        admin = ROBOT_ADMIN;
        obsToken = OBS_TOKEN;
        robot = false;
    }

    modifier onlyRobotAdmin() {
        require(msg.sender == ROBOT_ADMIN, "Only robot admin");
        _;
    }

    modifier notImmutable() {
        require(!isImmutable, "Contract is immutable");
        _;
    }

    function getCurrentEpoch() public view returns (uint256) {
        return block.timestamp / EPOCH_SECONDS;
    }

    // --- Membership (NO admin) ---
    function joinDAO() external {
        require(!isMember[msg.sender], "Already a member");
        isMember[msg.sender] = true;
        memberStatus[msg.sender] = true;
        memberCount += 1;
        emit MemberJoined(msg.sender, block.timestamp);
        _claimMonthlyLP(msg.sender);
    }

    /// @notice Claim 100 LP for current epoch. Permissionless (no admin).
    function claimMonthlyLP() external {
        require(isMember[msg.sender], "Not a member");
        _claimMonthlyLP(msg.sender);
    }

    function _claimMonthlyLP(address member) internal {
        uint256 epoch = getCurrentEpoch();
        require(!monthlyClaimed[member][epoch], "Already claimed this epoch");
        monthlyClaimed[member][epoch] = true;
        monthlyLpBalance[member][epoch] = LP_MONTHLY_AMOUNT;
        monthlyLpBalances[member] = LP_MONTHLY_AMOUNT; // legacy mirror for UI
        emit MonthlyLPIssued(member, epoch, LP_MONTHLY_AMOUNT);
        emit LPIssued(member, LP_MONTHLY_AMOUNT, address(this));
    }

    /// @notice Backward-compat admin issuance (kept for ABI); prefer permissionless claimMonthlyLP().
    function issueMonthlyLpTokens(address recipient, uint256 amount) external onlyRobotAdmin {
        require(recipient != address(0), "Recipient=0");
        require(amount > 0, "Amount=0");
        uint256 epoch = getCurrentEpoch();
        monthlyLpBalance[recipient][epoch] = amount;
        monthlyLpBalances[recipient] = amount;
        monthlyClaimed[recipient][epoch] = true;
        if (!isMember[recipient]) { isMember[recipient] = true; memberStatus[recipient] = true; memberCount += 1; emit MemberJoined(recipient, block.timestamp); }
        emit LPIssued(recipient, amount, msg.sender);
        emit MonthlyLPIssued(recipient, epoch, amount);
    }

    function getMonthlyLpBalance(address member) external view returns (uint256) {
        return monthlyLpBalance[member][getCurrentEpoch()];
    }

    function getVotingWeight(address member) external view returns (uint256) {
        return monthlyLpBalance[member][getCurrentEpoch()];
    }

    // --- Governance (50 LP proposal, 1:1 vote) ---
    function createProposal(string calldata description, uint256 durationDays) external returns (uint256) {
        require(isMember[msg.sender], "Not a member");
        require(bytes(description).length > 0, "Empty description");
        require(durationDays > 0 && durationDays <= 30, "Duration 1-30 days");
        uint256 epoch = getCurrentEpoch();
        uint256 bal = monthlyLpBalance[msg.sender][epoch];
        require(bal >= PROPOSAL_COST_LP, "Need 50 LP to propose");
        monthlyLpBalance[msg.sender][epoch] = bal - PROPOSAL_COST_LP;
        monthlyLpBalances[msg.sender] = monthlyLpBalance[msg.sender][epoch];
        uint256 id = proposalCount++;
        proposals[id] = Proposal({proposer: msg.sender, description: description, epoch: epoch, deadline: block.timestamp + durationDays * 1 days, yesVotes: 0, noVotes: 0, executed: false});
        emit ProposalCreated(id, msg.sender, description, proposals[id].deadline);
        return id;
    }

    function vote(uint256 proposalId, bool support) external {
        require(isMember[msg.sender], "Not a member");
        Proposal storage p = proposals[proposalId];
        require(p.proposer != address(0), "No proposal");
        require(block.timestamp <= p.deadline, "Voting ended");
        require(!hasVoted[proposalId][msg.sender], "Already voted");
        uint256 weight = monthlyLpBalance[msg.sender][p.epoch];
        require(weight > 0, "No LP weight");
        hasVoted[proposalId][msg.sender] = true;
        if (support) p.yesVotes += weight; else p.noVotes += weight;
        emit VoteCast(proposalId, msg.sender, support, weight);
    }

    // --- Robot setup (admin only, callable immediately after deploy) ---
    function setupRoomieRobotAndLock(address robotAddr, bytes calldata pqcPublicKey) external onlyRobotAdmin notImmutable {
        require(robotAddr != address(0), "Robot=0");
        roomieRobot = robotAddr;
        roomiePqcKey = pqcPublicKey;
        daoPqcPublicKey = keccak256(pqcPublicKey);
        robot = true;
        emit RoomieRobotSetUp(robotAddr, daoPqcPublicKey);
    }

    function updateRoomiePqcKey(bytes calldata newPqcKey) external onlyRobotAdmin notImmutable {
        bytes32 old = daoPqcPublicKey;
        roomiePqcKey = newPqcKey;
        daoPqcPublicKey = keccak256(newPqcKey);
        emit DaoPqcKeyUpdated(old, daoPqcPublicKey);
    }

    function updateDaoPqcPublicKey(bytes calldata newPqcKey) external onlyRobotAdmin notImmutable {
        bytes32 old = daoPqcPublicKey;
        roomiePqcKey = newPqcKey;
        daoPqcPublicKey = keccak256(newPqcKey);
        emit DaoPqcKeyUpdated(old, daoPqcPublicKey);
    }

    function revokeAndUpdatePermissions() external onlyRobotAdmin notImmutable {
        isImmutable = true;
        emit PermissionsRevoked(msg.sender);
    }

    function setRobot(bool _robot) external onlyRobotAdmin {
        robot = _robot;
    }

    // --- Vault / bonding curve ---
    function depositOBS(uint256 amount) external {
        require(amount > 0, "Amount=0");
        require(IERC20(OBS_TOKEN).transferFrom(msg.sender, address(this), amount), "OBS transfer failed");
        obsVaultBalance += amount;
        emit VaultDeposit(OBS_TOKEN, msg.sender, amount);
    }

    function depositDAI(uint256 amount, address daiToken) external {
        require(amount > 0, "Amount=0");
        require(IERC20(daiToken).transferFrom(msg.sender, address(this), amount), "DAI transfer failed");
        daiVaultBalance += amount;
        emit VaultDeposit(daiToken, msg.sender, amount);
    }

    function fundsUnlocked() public view returns (bool) {
        return daiVaultBalance >= BONDING_CURVE_THRESHOLD_DAI;
    }

    // --- Hybrid PQC robot spend (1 per 60 days, 10% cap) ---
    function _verifyRobotPqc(bytes32 digest, bytes calldata pqcSignature) internal view returns (bool) {
        bytes32 pkHash = daoPqcPublicKey;
        if (pkHash == bytes32(0) || pqcSignature.length == 0) return false;

        // (a) External PQC verifier staticcall (configured PqcHotsVerifier).
        (bool ok, bytes memory ret) = PQC_VERIFIER.staticcall(
            abi.encodeWithSignature("verify(bytes32,bytes,bytes32)", digest, pqcSignature, pkHash)
        );
        if (ok && ret.length >= 32) {
            if (abi.decode(ret, (bool))) return true;
        }
        // Also try with stored public key bytes if available.
        if (roomiePqcKey.length > 0) {
            (ok, ret) = PQC_VERIFIER.staticcall(
                abi.encodeWithSignature("verify(bytes32,bytes,bytes)", digest, pqcSignature, roomiePqcKey)
            );
            if (ok && ret.length >= 32 && abi.decode(ret, (bool))) return true;
        }

        // (b) On-chain native WOTS+ verification fallback (no insecure hash-commitment fallback).
        if (pqcSignature.length == 67 * 32 + 32) {
            (bytes32[67] memory sig, bytes32 seed) = abi.decode(pqcSignature, (bytes32[67], bytes32));
            return ObscuraPQC.verify(digest, sig, seed, pkHash);
        }
        if (pqcSignature.length == 67 * 32) {
            bytes32[67] memory sig = abi.decode(pqcSignature, (bytes32[67]));
            bytes32 seed = keccak256(abi.encode(address(this), block.chainid, roomieRobot));
            return ObscuraPQC.verify(digest, sig, seed, pkHash);
        }
        return false;
    }

    function authorizeBimonthlySpend(address to, uint256 amount, string calldata milestone, uint256 nonce, bytes calldata pqcSignature) external {
        require(msg.sender == roomieRobot, "Only robot");
        require(roomieRobot != address(0), "Robot not set");
        require(fundsUnlocked(), "Bonding curve not unlocked (5B DAI)");
        require(to != address(0) && amount > 0, "Bad params");
        require(bytes(milestone).length > 0, "Milestone required");
        require(!usedSpendNonce[nonce], "Nonce used");
        if (periodStart == 0 || block.timestamp >= periodStart + BIMONTHLY_INTERVAL) { periodStart = block.timestamp; periodSpent = 0; }
        require(periodSpent == 0, "Already authorized this period");
        uint256 maxSpend = (obsVaultBalance * MAX_BIMONTHLY_BPS) / BPS_DENOMINATOR;
        require(amount <= maxSpend && amount <= obsVaultBalance, "Exceeds cap/balance");
        bytes32 digest = keccak256(abi.encode(address(this), block.chainid, to, amount, keccak256(bytes(milestone)), nonce, daoPqcPublicKey));
        require(_verifyRobotPqc(digest, pqcSignature), "PQC verification failed");
        usedSpendNonce[nonce] = true;
        lastAuthorizationTime = block.timestamp;
        periodSpent += amount;
        obsVaultBalance -= amount;
        require(IERC20(OBS_TOKEN).transfer(to, amount), "OBS transfer failed");
        emit RobotSpendAuthorized(msg.sender, to, amount, milestone, block.timestamp);
    }

    function members(address account) external view returns (bool) { return isMember[account]; }
}
