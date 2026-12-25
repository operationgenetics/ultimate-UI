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

    // --- Project / tranche / milestone model (on-chain) ---
    struct Project {
        string name;
        uint256 totalBudgetOBS;
        uint256 spentOBS;
        uint256 trancheCount;
        uint256 completedTranches;
        bool completed;
        bool exists;
    }
    struct Tranche {
        uint256 amount;
        string milestone;
        bool spent;
        uint256 spentAt;
        address recipient;
    }
    uint256 public projectCount;
    mapping(uint256 => Project) public projects;
    mapping(uint256 => mapping(uint256 => Tranche)) public projectTranches;
    mapping(uint256 => uint256) public projectApprovedProposalId;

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
    event ProposalExecuted(uint256 indexed proposalId, bool passed);
    event ProjectRegistered(uint256 indexed projectId, string name, uint256 totalBudgetOBS, uint256 trancheCount);
    event TrancheRegistered(uint256 indexed projectId, uint256 indexed trancheIndex, uint256 amount, string milestone);
    event ProjectProposalLinked(uint256 indexed projectId, uint256 indexed proposalId);
    event TrancheSpent(uint256 indexed projectId, uint256 indexed trancheIndex, address indexed recipient, uint256 amount, string milestone);
    event ProjectCompleted(uint256 indexed projectId);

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

    // --- Vault / bonding curve (real OBS bonding curve API) ---
    function depositOBS(uint256 amount) external {
        require(amount > 0, "Amount=0");
        require(IERC20(OBS_TOKEN).transferFrom(msg.sender, address(this), amount), "OBS transfer failed");
        obsVaultBalance += amount;
        emit VaultDeposit(OBS_TOKEN, msg.sender, amount);
    }

    /// @notice Disabled: do not fake unlock via arbitrary DAI deposit. Unlock is read from OBS bonding curve.
    function depositDAI(uint256, address) external pure {
        revert("Disabled: unlock uses OBS bonding curve totalDaiCollected/daiReserve");
    }

    /// @notice Reads DAI raised from OBS bonding curve: totalDaiCollected() then daiReserve().
    function getBondingCurveDaiRaised() public view returns (uint256) {
        (bool ok, bytes memory ret) = OBS_TOKEN.staticcall(abi.encodeWithSignature("totalDaiCollected()"));
        if (ok && ret.length >= 32) return abi.decode(ret, (uint256));
        (ok, ret) = OBS_TOKEN.staticcall(abi.encodeWithSignature("daiReserve()"));
        if (ok && ret.length >= 32) return abi.decode(ret, (uint256));
        return 0;
    }

    function fundsUnlocked() public view returns (bool) {
        return getBondingCurveDaiRaised() >= BONDING_CURVE_THRESHOLD_DAI;
    }

    // --- Project / tranche / proposal enforcement ---
    function registerProject(string calldata name, uint256 totalBudgetOBS, uint256[] calldata trancheAmounts, string[] calldata trancheMilestones) external onlyRobotAdmin notImmutable returns (uint256 projectId) {
        require(bytes(name).length > 0, "Empty name");
        require(totalBudgetOBS > 0, "Zero budget");
        require(trancheAmounts.length == trancheMilestones.length && trancheAmounts.length > 0, "Bad tranches");
        uint256 sum;
        projectId = ++projectCount;
        Project storage pr = projects[projectId];
        pr.name = name; pr.totalBudgetOBS = totalBudgetOBS; pr.trancheCount = trancheAmounts.length; pr.exists = true;
        for (uint256 i = 0; i < trancheAmounts.length; i++) {
            require(trancheAmounts[i] > 0 && bytes(trancheMilestones[i]).length > 0, "Bad tranche");
            sum += trancheAmounts[i];
            projectTranches[projectId][i] = Tranche({amount: trancheAmounts[i], milestone: trancheMilestones[i], spent: false, spentAt: 0, recipient: address(0)});
            emit TrancheRegistered(projectId, i, trancheAmounts[i], trancheMilestones[i]);
        }
        require(sum == totalBudgetOBS, "Tranche sum != budget");
        emit ProjectRegistered(projectId, name, totalBudgetOBS, trancheAmounts.length);
    }

    function executeProposal(uint256 proposalId) external {
        Proposal storage prop = proposals[proposalId];
        require(prop.proposer != address(0), "No proposal");
        require(block.timestamp > prop.deadline, "Voting not ended");
        require(!prop.executed, "Already executed");
        prop.executed = true;
        bool passed = prop.yesVotes > prop.noVotes && prop.yesVotes > 0;
        emit ProposalExecuted(proposalId, passed);
        require(passed, "Proposal did not pass");
    }

    function linkProjectProposal(uint256 projectId, uint256 proposalId) external {
        require(msg.sender == ROBOT_ADMIN || msg.sender == roomieRobot, "Only admin or robot");
        Project storage pr = projects[projectId];
        require(pr.exists, "Project not found");
        Proposal storage prop = proposals[proposalId];
        require(prop.proposer != address(0) && prop.executed, "Proposal not executed");
        require(prop.yesVotes > prop.noVotes && prop.yesVotes > 0, "Proposal not passed");
        projectApprovedProposalId[projectId] = proposalId;
        emit ProjectProposalLinked(projectId, proposalId);
    }

    // --- Hybrid PQC robot spend (1 per 60 days, 10% cap, project/tranche/budget/proposal enforced) ---
    function _verifyRobotPqc(bytes32 digest, bytes calldata pqcSignature) internal view returns (bool) {
        bytes32 pkHash = daoPqcPublicKey;
        if (pkHash == bytes32(0) || pqcSignature.length == 0) return false;

        (bool ok, bytes memory ret) = PQC_VERIFIER.staticcall(
            abi.encodeWithSignature("verify(bytes32,bytes,bytes32)", digest, pqcSignature, pkHash)
        );
        if (ok && ret.length >= 32) {
            if (abi.decode(ret, (bool))) return true;
        }
        if (roomiePqcKey.length > 0) {
            (ok, ret) = PQC_VERIFIER.staticcall(
                abi.encodeWithSignature("verify(bytes32,bytes,bytes)", digest, pqcSignature, roomiePqcKey)
            );
            if (ok && ret.length >= 32 && abi.decode(ret, (bool))) return true;
        }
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

    function getProjectTrancheAuthDigest(uint256 projectId, uint256 trancheIndex, address to, uint256 amount, string memory milestone, uint256 nonce) public view returns (bytes32) {
        return keccak256(abi.encode(address(this), block.chainid, projectId, trancheIndex, to, amount, keccak256(bytes(milestone)), nonce, daoPqcPublicKey, periodStart, periodSpent));
    }

    function authorizeProjectTranche(uint256 projectId, uint256 trancheIndex, address to, uint256 nonce, bytes calldata pqcSignature) external {
        require(msg.sender == roomieRobot, "Only robot");
        require(roomieRobot != address(0), "Robot not set");
        require(fundsUnlocked(), "Bonding curve not unlocked (5B DAI)");
        Project storage pr = projects[projectId];
        require(pr.exists && !pr.completed, "Project invalid/completed");
        require(trancheIndex < pr.trancheCount && trancheIndex == pr.completedTranches, "Bad tranche order");
        uint256 approved = projectApprovedProposalId[projectId];
        require(approved != 0, "Project has no approved proposal");
        Proposal storage prop = proposals[approved];
        require(prop.executed && prop.yesVotes > prop.noVotes && prop.yesVotes > 0, "Linked proposal not passed");
        Tranche storage tr = projectTranches[projectId][trancheIndex];
        require(!tr.spent && tr.amount > 0, "Tranche spent/invalid");
        require(pr.spentOBS + tr.amount <= pr.totalBudgetOBS, "Exceeds project budget");
        require(to != address(0), "Bad recipient");
        require(!usedSpendNonce[nonce], "Nonce used");
        if (periodStart == 0 || block.timestamp >= periodStart + BIMONTHLY_INTERVAL) { periodStart = block.timestamp; periodSpent = 0; }
        require(periodSpent == 0, "Already authorized this period");
        require(block.timestamp >= lastAuthorizationTime + BIMONTHLY_INTERVAL || lastAuthorizationTime == 0, "60 day interval not met");
        uint256 maxSpend = (obsVaultBalance * MAX_BIMONTHLY_BPS) / BPS_DENOMINATOR;
        require(tr.amount <= maxSpend && tr.amount <= obsVaultBalance, "Exceeds cap/balance");
        bytes32 digest = getProjectTrancheAuthDigest(projectId, trancheIndex, to, tr.amount, tr.milestone, nonce);
        require(_verifyRobotPqc(digest, pqcSignature), "PQC verification failed");
        usedSpendNonce[nonce] = true;
        lastAuthorizationTime = block.timestamp;
        periodSpent += tr.amount;
        obsVaultBalance -= tr.amount;
        pr.spentOBS += tr.amount;
        pr.completedTranches += 1;
        tr.spent = true; tr.spentAt = block.timestamp; tr.recipient = to;
        if (pr.completedTranches == pr.trancheCount || pr.spentOBS == pr.totalBudgetOBS) { pr.completed = true; emit ProjectCompleted(projectId); }
        require(IERC20(OBS_TOKEN).transfer(to, tr.amount), "OBS transfer failed");
        emit RobotSpendAuthorized(msg.sender, to, tr.amount, tr.milestone, block.timestamp);
        emit TrancheSpent(projectId, trancheIndex, to, tr.amount, tr.milestone);
    }

    /// @notice Legacy name kept for ABI; requires matching registered tranche and on-chain PQC proof.
    function authorizeBimonthlySpend(address to, uint256 amount, string calldata milestone, uint256 nonce, bytes calldata pqcSignature) external {
        require(msg.sender == roomieRobot, "Only robot");
        (uint256 projectId, uint256 trancheIndex) = _findMatchingNextTranche(to, amount, milestone);
        // delegate by calling internal flow via this contract pattern: replicate minimal checks then call internal
        _authorizeMatchedTranche(projectId, trancheIndex, to, nonce, pqcSignature);
    }

    function _authorizeMatchedTranche(uint256 projectId, uint256 trancheIndex, address to, uint256 nonce, bytes calldata pqcSignature) internal {
        require(roomieRobot != address(0), "Robot not set");
        require(fundsUnlocked(), "Bonding curve not unlocked (5B DAI)");
        Project storage pr = projects[projectId];
        require(pr.exists && !pr.completed, "Project invalid/completed");
        require(trancheIndex < pr.trancheCount && trancheIndex == pr.completedTranches, "Bad tranche order");
        uint256 approved = projectApprovedProposalId[projectId];
        require(approved != 0, "Project has no approved proposal");
        Proposal storage prop = proposals[approved];
        require(prop.executed && prop.yesVotes > prop.noVotes && prop.yesVotes > 0, "Linked proposal not passed");
        Tranche storage tr = projectTranches[projectId][trancheIndex];
        require(!tr.spent && tr.amount > 0, "Tranche spent/invalid");
        require(pr.spentOBS + tr.amount <= pr.totalBudgetOBS, "Exceeds project budget");
        require(to != address(0), "Bad recipient");
        require(!usedSpendNonce[nonce], "Nonce used");
        if (periodStart == 0 || block.timestamp >= periodStart + BIMONTHLY_INTERVAL) { periodStart = block.timestamp; periodSpent = 0; }
        require(periodSpent == 0, "Already authorized this period");
        require(block.timestamp >= lastAuthorizationTime + BIMONTHLY_INTERVAL || lastAuthorizationTime == 0, "60 day interval not met");
        uint256 maxSpend = (obsVaultBalance * MAX_BIMONTHLY_BPS) / BPS_DENOMINATOR;
        require(tr.amount <= maxSpend && tr.amount <= obsVaultBalance, "Exceeds cap/balance");
        bytes32 digest = getProjectTrancheAuthDigest(projectId, trancheIndex, to, tr.amount, tr.milestone, nonce);
        require(_verifyRobotPqc(digest, pqcSignature), "PQC verification failed");
        usedSpendNonce[nonce] = true;
        lastAuthorizationTime = block.timestamp;
        periodSpent += tr.amount;
        obsVaultBalance -= tr.amount;
        pr.spentOBS += tr.amount;
        pr.completedTranches += 1;
        tr.spent = true; tr.spentAt = block.timestamp; tr.recipient = to;
        if (pr.completedTranches == pr.trancheCount || pr.spentOBS == pr.totalBudgetOBS) { pr.completed = true; emit ProjectCompleted(projectId); }
        require(IERC20(OBS_TOKEN).transfer(to, tr.amount), "OBS transfer failed");
        emit RobotSpendAuthorized(msg.sender, to, tr.amount, tr.milestone, block.timestamp);
        emit TrancheSpent(projectId, trancheIndex, to, tr.amount, tr.milestone);
    }

    function _findMatchingNextTranche(address, uint256 amount, string calldata milestone) internal view returns (uint256 projectId, uint256 trancheIndex) {
        bytes32 mHash = keccak256(bytes(milestone));
        for (uint256 pid = 1; pid <= projectCount; pid++) {
            Project storage pr = projects[pid];
            if (!pr.exists || pr.completed) continue;
            uint256 ti = pr.completedTranches;
            if (ti >= pr.trancheCount) continue;
            Tranche storage tr = projectTranches[pid][ti];
            if (!tr.spent && tr.amount == amount && keccak256(bytes(tr.milestone)) == mHash) return (pid, ti);
        }
        revert("No matching active tranche");
    }

    function members(address account) external view returns (bool) { return isMember[account]; }
}
