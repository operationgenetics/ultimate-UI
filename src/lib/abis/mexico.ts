/* MexicoOffGridDAO - real deployed ABI (Arbitrum One 0x1c04a729edeba37d027a6f2efe6b1178c41b2bd2) */
export const mexicoAbi = [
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
  { type: "function", name: "_getCurrentMonth", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getVaultObsBalance", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "getVaultDaiBalance", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "bondingCurveDaiCollected", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "checkFundsUnlocked", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "isImmutable", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },

  // Treasury
  { type: "function", name: "depositObs", stateMutability: "nonpayable", inputs: [{ name: "amount", type: "uint256" }], outputs: [] },

  // Constants
  { type: "function", name: "OBS_TOKEN_ADDRESS", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "PQC_WOTS_VERIFIER", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "THRESHOLD_DAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "MONTHLY_LP_ISSUANCE", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "PROPOSAL_COST", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },

  // Admin
  { type: "function", name: "setupRoomieRobotAndLock", stateMutability: "nonpayable", inputs: [{ name: "roomieRobotAddress", type: "address" }, { name: "_pqcPublicKey", type: "bytes" }], outputs: [] },
  { type: "function", name: "revokeAndUpdatePermissions", stateMutability: "nonpayable", inputs: [], outputs: [] },
] as const;

export const mexicoSelectors: Record<string, `0x${string}`> = {};
export const mexicoTopics: Record<string, `0x${string}`> = {};
