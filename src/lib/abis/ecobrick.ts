/* Minimal ABI fragment for ecobrick DAO (stub expanded for UI actions).
 * Replace with recovered/generated ABI when available.
 * Includes common join/claim/propose/vote/read names used across Obscura DAOs.
 */
export const ecobrickAbi = [
  // Join / membership
  { type: "function", name: "joinDao", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "joinDAO", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "registerMember", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "join", stateMutability: "nonpayable", inputs: [], outputs: [] },

  // Monthly LP claim
  { type: "function", name: "claimMonthlyLP", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "claimMonthlyLpTokens", stateMutability: "nonpayable", inputs: [{ name: "amount", type: "uint256" }], outputs: [] },

  // Proposals (common variants)
  { type: "function", name: "createProposal", stateMutability: "nonpayable", inputs: [{ name: "description", type: "string" }], outputs: [] },
  { type: "function", name: "propose", stateMutability: "nonpayable", inputs: [{ name: "description", type: "string" }], outputs: [] },
  { type: "function", name: "submitProposal", stateMutability: "nonpayable", inputs: [{ name: "description", type: "string" }], outputs: [] },

  // Voting
  { type: "function", name: "vote", stateMutability: "nonpayable", inputs: [{ name: "proposalId", type: "uint256" }, { name: "support", type: "bool" }], outputs: [] },
  { type: "function", name: "castVote", stateMutability: "nonpayable", inputs: [{ name: "proposalId", type: "uint256" }, { name: "support", type: "bool" }], outputs: [] },

  // Common reads
  { type: "function", name: "proposalCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getProposalCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "memberCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getMemberCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getCurrentMonth", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getCurrentMonthId", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "currentEpoch", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "bondingCurveUnlocked", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "isCurveUnlockActive", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "vaultFunded", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "totalDaiRaised", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "readBondingCurveDaiRaised", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getBondingCurveDaiRaised", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "OBS_TOKEN", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "OBS_TOKEN_ADDRESS", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "PQC_VERIFIER", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "PQC_WOTS_VERIFIER", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "BONDING_CURVE_TARGET_DAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "FUNDING_GOAL_DAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "THRESHOLD_DAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "MONTHLY_LP_AMOUNT", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "MONTHLY_LP_ISSUANCE", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "PROPOSAL_COST", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "proposalCreationCost", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "setupRoomieRobotAndLock", stateMutability: "nonpayable", inputs: [{ name: "robot", type: "address" }, { name: "pqcPublicKey", type: "bytes" }], outputs: [] },
  { type: "function", name: "revokeAndUpdatePermissions", stateMutability: "nonpayable", inputs: [], outputs: [] },
] as const;

export const ecobrickSelectors: Record<string, `0x${string}`> = {};
export const ecobrickTopics: Record<string, `0x${string}`> = {};
