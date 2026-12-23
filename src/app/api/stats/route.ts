import { NextResponse, connection } from "next/server";
import type { Hex } from "viem";
import { getServerClient } from "@/lib/chain";
import { ensureFresh } from "@/lib/indexer";
import { getDb } from "@/lib/db";
import { decodeResult, encodeCall } from "@/lib/abi-utils";
import { CONTRACTS } from "@/lib/contracts";
import { apiError, rateLimit, withPublicHeaders } from "@/lib/api-utils";

export async function GET(request: Request) {
  try {
    // Wait for a real request: SQLite + RPC must never run during prerender,
    // otherwise this response would be baked static with empty values.
    await connection();
    rateLimit(request, "stats", 30);
    await ensureFresh(15_000);
    const db = getDb();

    // ---- indexed aggregates ----
    const byContract = db
      .prepare(
        "SELECT contract, COUNT(*) AS n, MAX(block_number) AS lastBlock FROM events GROUP BY contract",
      )
      .all() as Array<{ contract: string; n: number; lastBlock: number }>;

    const byEvent = db
      .prepare(
        "SELECT contract, name, COUNT(*) AS n FROM events GROUP BY contract, name ORDER BY n DESC LIMIT 40",
      )
      .all() as Array<{ contract: string; name: string; n: number }>;

    const proposalRows = db
      .prepare(
        `SELECT p.contract,
                COUNT(*) AS proposals,
                SUM(CASE WHEN p.status = 'open' THEN 1 ELSE 0 END) AS open
           FROM proposals p GROUP BY p.contract`,
      )
      .all() as Array<{ contract: string; proposals: number; open: number }>;

    const voteCount = (db.prepare("SELECT COUNT(*) AS n FROM votes").get() as { n: number }).n;
    const uniqueVoters = (
      db
        .prepare("SELECT COUNT(DISTINCT voter) AS n FROM votes WHERE voter IS NOT NULL")
        .get() as { n: number }
    ).n;
    const uniqueAddresses = (
      db
        .prepare(
          `SELECT COUNT(DISTINCT a) AS n FROM (
             SELECT from_addr AS a FROM transfers
             UNION
             SELECT to_addr AS a FROM transfers)`,
        )
        .get() as { n: number }
    ).n;

    // ---- live OBS reads ----
    const client = getServerClient();
    let liveReadsOk = true;
    const read = async (fn: string, args: readonly unknown[] = []) => {
      try {
        const res = await client.call({
          to: CONTRACTS.obs.address,
          data: encodeCall("obs", fn, args),
        });
        return res.data ? decodeResult("obs", fn, res.data as Hex) : undefined;
      } catch {
        liveReadsOk = false;
        return undefined;
      }
    };

    const [
      totalSupply,
      currentPrice,
      daiReserve,
      maxSupply,
      remainingMintable,
      totalMinted,
      totalBurned,
      basePrice,
      slope,
      costPerToken,
    ] = await Promise.all([
      read("totalSupply"),
      read("currentPrice"),
      read("daiReserve"),
      read("MAX_SUPPLY"),
      read("remainingMintable"),
      read("totalMinted"),
      read("totalBurned"),
      read("BASE_PRICE"),
      read("SLOPE"),
      read("getCostForTokens", [10n ** 18n]),
    ]);
    const blockNumber = await client.getBlockNumber().catch(() => {
      liveReadsOk = false;
      return null;
    });

    const daoSummaries = proposalRows.map((p) => ({
      ...p,
      name: CONTRACTS[p.contract as keyof typeof CONTRACTS]?.short ?? p.contract,
    }));

    return withPublicHeaders(NextResponse.json({
      ok: true,
      liveReadsOk,
      blockNumber: blockNumber === null ? null : Number(blockNumber),
      chainId: 42161,
      obs: {
        totalSupply: String(totalSupply ?? ""),
        currentPrice: String(currentPrice ?? ""),
        daiReserve: String(daiReserve ?? ""),
        maxSupply: String(maxSupply ?? ""),
        remainingMintable: String(remainingMintable ?? ""),
        totalMinted: String(totalMinted ?? ""),
        totalBurned: String(totalBurned ?? ""),
        basePrice: String(basePrice ?? ""),
        slope: String(slope ?? ""),
        costPerToken: String(costPerToken ?? ""),
      },
      index: {
        contracts: byContract.length,
        totalEvents: byContract.reduce((s, c) => s + c.n, 0),
        votes: voteCount,
        uniqueVoters,
        uniqueAddresses,
        byContract,
        byEvent,
        daoSummaries,
      },
      votes: voteCount,
    }));
  } catch (e) {
    return apiError(e);
  }
}
