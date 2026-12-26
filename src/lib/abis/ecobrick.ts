/* EcoBrickDAO - real deployed ABI (Arbitrum One 0x990cd03fa216af6ca91f10c248054bf73298ac86) */
export const ecobrickAbi = [
  // Membership / LP
  { type: "function", name: "joinDAO", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "claimMonthlyLP", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "getEffectiveLPBalance", stateMutability: "view", inputs: [{ name: "member", type: "address" }], outputs: [{ name: "", type: "uint256" }] },

  // Governance
  { type: "function", name: "createProposal", stateMutability: "nonpayable", inputs: [
    { name: "description", type: "string" },
    { name: "durationDays", type: "uint256" },
  ], outputs: [] },
  { type: "function", name: "vote", stateMutability: "nonpayable", inputs: [
    { name: "proposalId", type: "uint256" },
    { name: "support", type: "bool" },
  ], outputs: [] },

  // Reads / state
  { type: "function", name: "proposalCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "memberCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "_getCurrentMonth", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "vaultOBSBalance", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getBondingCurveDaiRaised", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "isFundsUnlocked", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "isTreasuryUnlocked", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "isImmutable", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },

  // Treasury
  { type: "function", name: "depositOBS", stateMutability: "nonpayable", inputs: [{ name: "amount", type: "uint256" }], outputs: [] },
  { type: "function", name: "depositObsToVault", stateMutability: "nonpayable", inputs: [{ name: "amount", type: "uint256" }], outputs: [] },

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

export const ecobrickSelectors: Record<string, `0x${string}`> = {};
export const ecobrickTopics: Record<string, `0x${string}`> = {};
