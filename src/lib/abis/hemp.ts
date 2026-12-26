/* HempOffGridDAO - real deployed ABI (Arbitrum One 0x198383cda8aa91cf6d2b3afeda4728517d4e8bb5; supersedes 0x8ae5a26ad0f2c99a29da5345dfe046b3949f272f) */
export const hempAbi = [
  // Membership (permissionless; no admin join/LP issuance)
  { type: "function", name: "joinDAO", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "claimMonthlyLP", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { type: "function", name: "votingPower", stateMutability: "view", inputs: [{ name: "member", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "lpOf", stateMutability: "view", inputs: [{ name: "member", type: "address" }], outputs: [{ name: "period", type: "uint256" }, { name: "balance", type: "uint256" }] },
  { type: "function", name: "isMember", stateMutability: "view", inputs: [{ name: "", type: "address" }], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "memberCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },

  // Governance (weighted vote; proposal takes ProposalInput struct)
  { type: "function", name: "createProposal", stateMutability: "nonpayable", inputs: [
    { name: "input", type: "tuple", components: [
      { name: "kind", type: "uint8" },
      { name: "category", type: "uint8" },
      { name: "siteType", type: "uint8" },
      { name: "target", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "milestoneCount", type: "uint16" },
      { name: "naturalColorOnly", type: "bool" },
      { name: "offGridPoweredOnly", type: "bool" },
      { name: "humanSafetyCovenant", type: "bool" },
      { name: "description", type: "string" },
    ] },
  ], outputs: [{ name: "id", type: "uint256" }] },
  { type: "function", name: "vote", stateMutability: "nonpayable", inputs: [
    { name: "proposalId", type: "uint256" },
    { name: "support", type: "bool" },
    { name: "weight", type: "uint256" },
  ], outputs: [] },
  { type: "function", name: "finalizeProposal", stateMutability: "nonpayable", inputs: [{ name: "proposalId", type: "uint256" }], outputs: [{ name: "passed", type: "bool" }] },

  // Reads / state
  { type: "function", name: "proposalCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "projectCount", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "bondingCurveUnlocked", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "bool" }] },
  { type: "function", name: "totalDeposited", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "bondingCurveReserveDAI", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "currentPeriod", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "minimumProjectDuration", stateMutability: "view", inputs: [{ name: "projectId", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] },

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
  { type: "function", name: "setupRoomieRobotAndLock", stateMutability: "nonpayable", inputs: [
    { name: "_robotSignerEOA", type: "address" }, { name: "_pqcPublicKey", type: "bytes" }, { name: "_pqcVerifier", type: "address" }, { name: "_bondingCurveReserve", type: "address" },
  ], outputs: [] },
  { type: "function", name: "revokeAndUpdatePermissions", stateMutability: "nonpayable", inputs: [], outputs: [] },
] as const;

export const hempSelectors: Record<string, `0x${string}`> = {};
export const hempTopics: Record<string, `0x${string}`> = {};
