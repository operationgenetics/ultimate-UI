/* ArizonaWatergenDAO - real deployed ABI (Arbitrum One 0xad9815e8d5adf7c838c50363a012f01b52505b27) */
export const waterAbi = [
  // Membership / LP
  { type: "function", name: "joinDAO", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "claimMonthlyLP", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "getEffectiveLPBalance", stateMutability: "view", inputs: [{ name: "member", type: "address" }], outputs: [{ name: "", type: "uint256" }] },

  // Governance
  { type: "function", name: "createProposal", stateMutability: "nonpayable", inputs: [
    { name: "description", type: "string" },
    { name: "requestedFunds", type: "uint256" },
    { name: "recipient", type: "address" },
    { name: "category", type: "uint8" },
    { name: "durationDays", type: "uint256" },
  ], outputs: [] },
  { type: "function", name: "vote", stateMutability: "nonpayable", inputs: [
    { name: "proposalId", type: "uint256" },
    { name: "support", type: "bool" },
  ], outputs: [] },
  { type: "function", name: "executeProposal", stateMutability: "nonpayable", inputs: [
    { name: "proposalId", type: "uint256" },
    { name: "pqcSignature", type: "bytes" },
  ], outputs: [] },

  // Reads / state
  { type: "function", name: "proposalCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "memberCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "_getCurrentMonth", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "vaultOBSBalance", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getBondingCurveDaiRaised", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "isFundsUnlocked", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "isImmutable", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },

  // Treasury
  { type: "function", name: "depositOBS", stateMutability: "nonpayable", inputs: [{ name: "amount", type: "uint256" }], outputs: [] },

  // Constants
  { type: "function", name: "OBS_TOKEN", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "OBS_TOKEN_ADDRESS", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "PQC_VERIFIER", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "THRESHOLD_DAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "FUNDING_GOAL_DAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "MONTHLY_LP_ISSUANCE", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "LP_PROPOSAL_THRESHOLD", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },

  // Admin
  { type: "function", name: "setupRoomieRobotAndLock", stateMutability: "nonpayable", inputs: [{ name: "roomieRobotAddress", type: "address" }, { name: "_pqcPublicKey", type: "bytes" }], outputs: [] },
  { type: "function", name: "revokeAndUpdatePermissions", stateMutability: "nonpayable", inputs: [], outputs: [] },
] as const;

export const waterSelectors: Record<string, `0x${string}`> = {};
export const waterTopics: Record<string, `0x${string}`> = {};
