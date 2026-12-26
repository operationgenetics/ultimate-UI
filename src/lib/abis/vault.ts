/* NonPerishableWorldVaultDAO - real deployed ABI (Arbitrum One 0xe7499c81f03285e3cda9b43e0963705e7ab2bccc) */
export const vaultAbi = [
  // Membership / LP
  { type: "function", name: "joinDAO", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "claimMonthlyLP", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "getVotingPower", stateMutability: "view", inputs: [{ name: "voter", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "isMember", stateMutability: "view", inputs: [{ name: "", type: "address" }], outputs: [{ name: "", type: "bool" }] },

  // Governance
  { type: "function", name: "createProposal", stateMutability: "nonpayable", inputs: [
    { name: "description", type: "string" },
    { name: "projectScope", type: "string" },
    { name: "requestedAmount", type: "uint256" },
    { name: "durationDays", type: "uint256" },
  ], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "vote", stateMutability: "nonpayable", inputs: [
    { name: "proposalId", type: "uint256" },
    { name: "support", type: "bool" },
  ], outputs: [] },

  // Reads / state
  { type: "function", name: "proposalCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "_getCurrentMonth", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getVaultBalance", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "bondingCurveDaiCollected", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "fundsUnlocked", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "systemImmutable", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },

  // Constants
  { type: "function", name: "OBS_TOKEN_ADDRESS", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "PQC_WOTS_VERIFIER", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "FUNDING_GOAL_DAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "MONTHLY_LP_GRANT", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "PROPOSAL_COST_LP", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },

  // Admin
  { type: "function", name: "setupRoomieRobotAndLock", stateMutability: "nonpayable", inputs: [{ name: "robotAddress", type: "address" }, { name: "robotPqcPublicKey", type: "bytes" }], outputs: [] },
  { type: "function", name: "revokeAndUpdatePermissions", stateMutability: "nonpayable", inputs: [], outputs: [] },
] as const;

export const vaultSelectors: Record<string, `0x${string}`> = {};
export const vaultTopics: Record<string, `0x${string}`> = {};
