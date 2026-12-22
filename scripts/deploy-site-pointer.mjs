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
 * Optional: SITE_POINTER_ADDRESS to print/verify.
 */
import { readFileSync } from "node:fs";
import { createPublicClient, http } from "viem";
import { createWalletClient } from "viem/chains";
import { arbitrum } from "viem/chains";
import { deployContract } from "viem";

const artifactPath = process.env.SITE_POINTER_ARTIFACT;
if (!artifactPath) throw new Error("Set SITE_POINTER_ARTIFACT to a JSON artifact {abi, bytecode}");
const artifact = JSON.parse(readFileSync(artifactPath, "utf8"));
const key = process.env.SITE_POINTER_DEPLOYER_KEY;
if (!key) throw new Error("Set SITE_POINTER_DEPLOYER_KEY to a funded Arbitrum One wallet private key");

const account = { privateKey: key };
const publicClient = createPublicClient({ chain: arbitrum, transport: http() });
const walletClient = createWalletClient({ account, chain: arbitrum });

const { hash } = await deployContract({
  ...artifact,
  account: walletClient.account,
  chain: arbitrum,
  functionName: "constructor",
});
console.log("deployed:", hash);
const receipt = await publicClient.getTransactionReceipt({ hash });
if (receipt?.contractAddress) {
  console.log("address:", receipt.contractAddress);
  console.log("set NEXT_PUBLIC_SITE_POINTER_ADDRESS=" + receipt.contractAddress);
}
