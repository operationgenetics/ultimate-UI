import { parseAbi, type Address } from "viem";

/** Arbitrum One canonical DAI used by the OBS curve and DAO vaults. */
export const ARB_DAI: Address = "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1";

export const erc20Abi = parseAbi([
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address,address) view returns (uint256)",
  "function approve(address,uint256) returns (bool)",
  "function transfer(address,uint256) returns (bool)",
  "function totalSupply() view returns (uint256)",
]);
