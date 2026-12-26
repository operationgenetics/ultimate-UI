/* LeyLineZigguratDAO - real deployed ABI (Arbitrum One 0x2e398d604fb804dae2b40c3de533c74ad637244d) */
export const leylineAbi = [
  // Membership / LP
  { type: "function", name: "joinDAO", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "claimMonthlyLP", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "getEffectiveLPBalance", stateMutability: "view", inputs: [{ name: "m", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "memberCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "isMember", stateMutability: "view", inputs: [{ name: "", type: "address" }], outputs: [{ name: "", type: "bool" }] },

  // Governance (weighted vote)
  { type: "function", name: "createProposal", stateMutability: "nonpayable", inputs: [
    { name: "description", type: "string" },
    { name: "amount", type: "uint256" },
    { name: "beneficiary", type: "address" },
    { name: "milestoneCount", type: "uint16" },
    { name: "durationDays", type: "uint256" },
  ], outputs: [] },
  { type: "function", name: "vote", stateMutability: "nonpayable", inputs: [
    { name: "proposalId", type: "uint256" },
    { name: "support", type: "bool" },
    { name: "weight", type: "uint256" },
  ], outputs: [] },
  { type: "function", name: "finalizeProposal", stateMutability: "nonpayable", inputs: [{ name: "proposalId", type: "uint256" }], outputs: [] },

  // Reads / state
  { type: "function", name: "proposalCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "currentPeriod", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "bondingCurveUnlocked", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "isImmutable", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "vaultObsBalance", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "bondingCurveReserveDAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },

  // Treasury
  { type: "function", name: "depositOBS", stateMutability: "nonpayable", inputs: [{ name: "amount", type: "uint256" }], outputs: [] },
  { type: "function", name: "latchBondingCurveUnlock", stateMutability: "nonpayable", inputs: [], outputs: [] },

  // Constants
  { type: "function", name: "OBS_TOKEN", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "PQC_VERIFIER", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "MONTHLY_LP_ALLOWANCE", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "LP_PROPOSAL_COST", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "UNLOCK_THRESHOLD", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },

  // Admin
  { type: "function", name: "setupRoomieRobotAndLock", stateMutability: "nonpayable", inputs: [{ name: "_robotSignerEOA", type: "address" }, { name: "_pqcPublicKey", type: "bytes" }], outputs: [] },
  { type: "function", name: "revokeAndUpdatePermissions", stateMutability: "nonpayable", inputs: [], outputs: [] },
] as const;

export const leylineSelectors: Record<string, `0x${string}`> = {};
export const leylineTopics: Record<string, `0x${string}`> = {};
