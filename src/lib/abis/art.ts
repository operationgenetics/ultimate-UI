/* ArizonaArtDAO - real deployed ABI (Arbitrum One 0x5f354623a06723ece6046d88570568aaf4cf44bc) */
export const artAbi = [
  // Membership / LP
  { type: "function", name: "joinDAO", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "claimMonthlyLP", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "getVotingPower", stateMutability: "view", inputs: [{ name: "account", type: "address" }], outputs: [{ name: "", type: "uint256" }] },

  // Governance
  { type: "function", name: "createArtProposal", stateMutability: "nonpayable", inputs: [
    { name: "description", type: "string" },
    { name: "requiredBudgetDAI", type: "uint256" },
    { name: "durationDays", type: "uint256" },
  ], outputs: [] },
  { type: "function", name: "vote", stateMutability: "nonpayable", inputs: [
    { name: "proposalId", type: "uint256" },
    { name: "support", type: "bool" },
  ], outputs: [] },

  // Reads / state
  { type: "function", name: "proposalCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getCurrentEpoch", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getVaultBalance", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getBondingCurveDaiRaised", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "isFundsUnlocked", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "fundsUnlocked", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "isImmutable", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "activeMemberCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },

  // Treasury
  { type: "function", name: "depositOBS", stateMutability: "nonpayable", inputs: [{ name: "amount", type: "uint256" }], outputs: [] },

  // Constants
  { type: "function", name: "OBS_TOKEN", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "OBS_TOKEN_ADDRESS", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "PQC_VERIFIER", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "FUNDING_GOAL_DAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "BONDING_CURVE_THRESHOLD_DAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "MONTHLY_LP_GRANT", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "PROPOSAL_COST_LP", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },

  // Admin (kept for console visibility)
  { type: "function", name: "setupRoomieRobotAndLock", stateMutability: "nonpayable", inputs: [{ name: "roomieRobotAddress", type: "address" }, { name: "_pqcPublicKey", type: "bytes" }], outputs: [] },
  { type: "function", name: "revokeAndUpdatePermissions", stateMutability: "nonpayable", inputs: [], outputs: [] },
] as const;

export const artSelectors: Record<string, `0x${string}`> = {};
export const artTopics: Record<string, `0x${string}`> = {};
