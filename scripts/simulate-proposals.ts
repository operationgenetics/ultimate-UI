/**
 * Live eth_estimateGas simulations of the DAO proposal-creation entry points.
 * Never broadcasts. Results recorded 2026-12 (Arbitrum One):
 *
 *   corral create(uint256,uint256,address,uint32,uint32,uint256,bool,uint256)
 *     from a real member: PASSES every contract guard (gas estimated; only the
 *     member's ETH balance is missing) => layout verified.
 *   grow create(string,uint256) from a non-member: reverts "Only members"
 *     => layout corrected (the recovered ABI said (uint256,uint256), which
 *     reverted with empty data => decode failure).
 *   iskon create(uint256,uint256,uint256): decodes (named revert
 *     "ETH not accepted: use OBS vault token"); full guards need membership.
 *   bee create (10 words) / dac create (5 words): every candidate encoding
 *     tested reverts with empty data => layout UNVERIFIED, no UI form.
 *
 * Run: node --experimental-strip-types scripts/simulate-proposals.ts
 */
import { createPublicClient, encodeFunctionData, http, parseAbi, type Abi } from "viem";
import { arbitrum } from "viem/chains";

const client = createPublicClient({ chain: arbitrum, transport: http("https://arb1.arbitrum.io/rpc") });

const DUMMY = "0x0000000000000000000000000000000000000001" as const;
const DEPLOYER = "0xBe53702c6f57aF155410f883f38f92414d39E3d5" as const;
const CORRAL_MEMBER = "0xaF570ce3b32D765b1236635B0f541a7487A1fB8e" as const;

async function sim(name: string, to: `0x${string}`, abi: Abi, fn: string, args: unknown[], from: `0x${string}`, value = 0n) {
  const data = encodeFunctionData({ abi, functionName: fn, args } as never);
  try {
    const gas = await client.estimateGas({ account: from, to, data, value: value || undefined });
    console.log(`PASS   ${name}: gas ${gas}`);
  } catch (e) {
    const err = e as { shortMessage?: string; message?: string };
    const msg = err.shortMessage ?? String(err.message).split("\n")[0];
    // An insufficient-funds error means every contract guard passed.
    const verdict = /insufficient funds|exceeds the balance/i.test(msg) ? "PASS (guards ok; caller has no ETH)" : "REVERT";
    console.log(`${verdict} ${name}: ${msg}`);
  }
}

async function main() {
  await sim(
    "corral create (member)",
    "0xfc5314058d38e28291b6c97b2cdb6ba462ccc54a",
    parseAbi(["function Unresolved_7de7cbc1(uint256,uint256,address,uint32,uint32,uint256,bool,uint256) payable"]),
    "Unresolved_7de7cbc1",
    [0n, 6n, DEPLOYER, 0n, 251n, 0n, true, 7n],
    CORRAL_MEMBER,
    1n,
  );
  await sim(
    "grow create (non-member)",
    "0x9d7561cC884b26630CBf16aCbba2A70C57C99171",
    parseAbi(["function Unresolved_35facf78(string,uint256)"]),
    "Unresolved_35facf78",
    ["Simulated proposal", 7n],
    DUMMY,
  );
  await sim(
    "iskon create (non-member)",
    "0xE797761C61250E85bbBe182ce4fC33943bD6886F",
    parseAbi(["function Unresolved_22e2e12d(uint256,uint256,uint256) payable"]),
    "Unresolved_22e2e12d",
    [0n, 1n, 7n],
    DUMMY,
  );
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
