#!/usr/bin/env node
/**
 * Deploy contracts/site-pointer.sol to Arbitrum One.
 *
 * Prerequisites (compile the .sol first, e.g. with Remix → copy the
 * "Contract ABI" + "Bytecode (with constructor)" from the deploy panel):
 *   SITE_POINTER_ARTIFACT=/path/to/site-pointer-artifact.json
 *   SITE_POINTER_DEPLOYER_KEY=0x... (funded Arbitrum One wallet)
 * Env vars:
 *   SITE_POINTER_ARTIFACT  path to a JSON artifact {abi, bytecode}
 *   SITE_POINTER_DEPLOYER_KEY  private key of a funded Arbitrum One wallet
 * Optional: RPC_URL (default https://arb1.arbitrum.io/rpc).
 *
 * The deployed address is printed as NEXT_PUBLIC_SITE_POINTER_ADDRESS.
 */
import { readFileSync } from "node:fs";
import { createPublicClient, createWalletClient, http } from "viem";
// viem 2.x exports the deployContract action from viem/actions (the root
// "viem" entry only re-exports its types).
import { deployContract } from "viem/actions";
import { arbitrum } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

const RPC = process.env.RPC_URL ?? "https://arb1.arbitrum.io/rpc";

async function main() {
  const artifactPath = process.env.SITE_POINTER_ARTIFACT;
  if (!artifactPath) throw new Error("Set SITE_POINTER_ARTIFACT to a JSON artifact {abi, bytecode}");

  let artifact;
  try {
    artifact = JSON.parse(readFileSync(artifactPath, "utf8"));
  } catch (error) {
    throw new Error(`Cannot read SITE_POINTER_ARTIFACT ${artifactPath}: ${error.message}`);
  }
  const abi = artifact.abi;
  // solc standard-json artifacts nest the bytecode: { bytecode: { object } }.
  const bytecode =
    typeof artifact.bytecode === "string" ? artifact.bytecode : artifact.bytecode?.object;
  if (!Array.isArray(abi) || !bytecode) {
    throw new Error("SITE_POINTER_ARTIFACT must contain {abi, bytecode}");
  }

  const key = process.env.SITE_POINTER_DEPLOYER_KEY;
  if (!key) throw new Error("Set SITE_POINTER_DEPLOYER_KEY to a funded Arbitrum One wallet private key");

  const account = privateKeyToAccount(key);
  const publicClient = createPublicClient({ chain: arbitrum, transport: http(RPC) });
  const walletClient = createWalletClient({ account, chain: arbitrum, transport: http(RPC) });

  console.log(`deploying site-pointer from ${account.address} on ${arbitrum.name}…`);
  const hash = await deployContract(walletClient, { abi, bytecode, args: [] });
  console.log("transaction:", hash);

  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success" || !receipt.contractAddress) {
    throw new Error(`deployment failed (status: ${receipt.status})`);
  }
  console.log("");
  console.log("SitePointer deployed at:", receipt.contractAddress);
  console.log("Set it for the UI and rebuild:");
  console.log(`  NEXT_PUBLIC_SITE_POINTER_ADDRESS=${receipt.contractAddress}`);
}

try {
  await main();
} catch (error) {
  // Keep failures readable: no unhandled stack trace for expected errors.
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
