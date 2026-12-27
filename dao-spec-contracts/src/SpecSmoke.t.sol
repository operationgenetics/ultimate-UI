// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "./AntarcticICE.sol";

contract SpecSmoke is Test {
    AntarcticICE dao;
    address constant OBS = 0x57f77AeD5605Be539C055A56fB267D38d794Ec4A;
    address constant PQC = 0x5158443984BC23AAEdcc920Ee39e3f2fEA1E4588;
    address constant ADMIN = 0xaF570ce3b32D765b1236635B0f541a7487A1fB8e;
    address robot = address(0xB07);
    address member = address(0xA11CE);
    address recipient = address(0xBEEF);

    function setUp() public {
        dao = new AntarcticICE();
        // default: curve not raised
        vm.mockCall(OBS, abi.encodeWithSignature("totalDaiCollected()"), abi.encode(uint256(0)));
        vm.mockCall(OBS, abi.encodeWithSignature("daiReserve()"), abi.encode(uint256(0)));
    }

    function test_constants() public view {
        assertEq(dao.OBS_TOKEN(), OBS);
        assertEq(dao.PQC_VERIFIER(), PQC);
        assertEq(dao.PQCHOTS_VERIFIER(), PQC);
        assertEq(dao.ROBOT_ADMIN(), ADMIN);
        assertEq(dao.BONDING_CURVE_THRESHOLD_DAI(), 5_000_000_000 * 1e18);
        assertEq(dao.LP_MONTHLY_AMOUNT(), 100e18);
        assertEq(dao.PROPOSAL_COST_LP(), 50e18);
        assertEq(dao.EPOCH_SECONDS(), 30 days);
        assertEq(dao.BIMONTHLY_INTERVAL(), 60 days);
        assertFalse(dao.isImmutable());
    }

    function test_join_claim_expires_by_epoch() public {
        vm.prank(member);
        dao.joinDAO();
        assertTrue(dao.memberStatus(member));
        assertEq(dao.getVotingWeight(member), 100e18);
        vm.prank(member);
        vm.expectRevert(bytes("Already claimed this epoch"));
        dao.claimMonthlyLP();
        // next epoch -> new claim, weight is for current epoch only
        vm.warp(block.timestamp + 31 days);
        assertEq(dao.getVotingWeight(member), 0); // expired (not claimed this epoch)
        vm.prank(member);
        dao.claimMonthlyLP();
        assertEq(dao.getVotingWeight(member), 100e18);
    }

    function test_proposal_cost_and_vote_weight() public {
        vm.prank(member); dao.joinDAO();
        vm.prank(member);
        uint256 id = dao.createProposal(1, 100e18, recipient, "do thing", 7);
        assertEq(dao.getVotingWeight(member), 50e18); // 100 - 50
        vm.prank(member);
        dao.vote(id, true);
        (,,,,,, , uint256 yes, uint256 no,,) = dao.proposals(id);
        assertEq(yes, 50e18);
        assertEq(no, 0);
    }

    function test_setup_update_revoke_immutable_admin_only() public {
        vm.prank(ADMIN);
        dao.setupRoomieRobotAndLock(robot, bytes32(uint256(123)));
        assertEq(dao.roomieRobot(), robot);
        vm.prank(ADMIN);
        dao.updateRoomiePqcKey(bytes32(uint256(456)));
        assertEq(dao.robotPqcPublicKeyHash(), bytes32(uint256(456)));
        vm.prank(ADMIN);
        dao.revokeAndUpdatePermissions();
        assertTrue(dao.isImmutable());
        vm.prank(ADMIN);
        vm.expectRevert(bytes("Contract is immutable"));
        dao.setupRoomieRobotAndLock(robot, bytes32(uint256(789)));

        AntarcticICE dao2 = new AntarcticICE();
        vm.prank(member);
        vm.expectRevert(bytes("Only robot admin"));
        dao2.setupRoomieRobotAndLock(robot, bytes32(uint256(1)));
    }

    function test_vault_curve_gate_and_robot_auth() public {
        // deposit OBS (mock transferFrom)
        vm.mockCall(OBS, abi.encodeWithSelector(bytes4(keccak256("transferFrom(address,address,uint256)")), member, address(dao), 500e18), abi.encode(true));
        vm.prank(member); dao.joinDAO();
        vm.prank(member); dao.depositOBS(500e18);
        assertEq(dao.obsVaultBalance(), 500e18);
        assertFalse(dao.fundsUnlocked());

        // unlock curve
        vm.mockCall(OBS, abi.encodeWithSignature("totalDaiCollected()"), abi.encode(uint256(5_000_000_000 * 1e18)));
        assertTrue(dao.fundsUnlocked());

        // setup robot
        vm.prank(ADMIN);
        dao.setupRoomieRobotAndLock(robot, bytes32(uint256(999)));

        // create + vote + pass proposal
        vm.prank(member);
        uint256 id = dao.createProposal(1, 50e18, recipient, "fund project 1", 7);
        vm.prank(member);
        dao.vote(id, true);

        // not ended
        vm.prank(robot);
        vm.expectRevert(bytes("Proposal not passed"));
        dao.executeProposalWithRobotAuth(id, hex"1234");

        vm.warp(block.timestamp + 8 days);
        // wrong sender
        vm.prank(member);
        vm.expectRevert(bytes("Only robot"));
        dao.executeProposalWithRobotAuth(id, hex"1234");
        // right sender but bad PQC (proves PQC gate is enforced)
        vm.prank(robot);
        vm.expectRevert(bytes("PQC verification failed"));
        dao.executeProposalWithRobotAuth(id, hex"1234");
    }
}
