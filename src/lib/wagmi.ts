import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { arbitrum } from "wagmi/chains";
import { CHAIN_ID, RPC_URL } from "./contracts";

// WalletConnect Cloud requires a real project ID for mobile/QR wallets.
// Treat empty/whitespace env values as unset and warn loudly at build/runtime.
const wcProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim();
if (!wcProjectId) {
  console.warn(
    "[wagmi] NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is not set — WalletConnect (mobile/QR) wallets will not work. Injected/browser wallets are unaffected. Get an ID at https://cloud.walletconnect.com",
  );
}

/** Single wallet/chain config for the whole app. */
export const config = getDefaultConfig({
  appName: "Ultimate UI — OBS / DAO / Lending / PoS",
  appDescription:
    "OBS token, DAO governance, lending, point-of-sale and post-quantum verification on Arbitrum",
  projectId: wcProjectId || "ultimate-ui-local-dev",
  chains: [arbitrum],
  transports: {
    [arbitrum.id]: http(RPC_URL),
  },
  ssr: true,
});

export const appChain = arbitrum;
export const isSupportedChain = (id: number) => id === CHAIN_ID;
