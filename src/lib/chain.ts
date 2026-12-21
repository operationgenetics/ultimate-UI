import { createPublicClient, http, type PublicClient } from "viem";
import { arbitrum } from "wagmi/chains";
import { RPC_URL } from "./contracts";

/**
 * Server-side public client (route handlers, indexer). Singleton.
 * INDEXER_RPC_URL lets the backend use a dedicated/private RPC without
 * exposing it to the browser bundle; falls back to the public endpoint.
 */
const SERVER_RPC = process.env.INDEXER_RPC_URL?.trim() || RPC_URL;

let client: PublicClient | undefined;

export function getServerClient(): PublicClient {
  if (!client) {
    client = createPublicClient({
      chain: arbitrum,
      transport: http(SERVER_RPC, { retryCount: 3, retryDelay: 400 }),
    });
  }
  return client;
}

export async function rpcBlockNumber(): Promise<bigint> {
  return getServerClient().getBlockNumber();
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
