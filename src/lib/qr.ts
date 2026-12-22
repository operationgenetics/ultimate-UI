import { formatUnits } from "viem";

export type QrPayload = { address?: string; amount?: string; token?: string };

/**
 * Build an EIP-681 ERC-20 payment URI for a receive QR:
 * `ethereum:<token>@<chainId>/transfer?address=<recipient>&uint256=<wei>`.
 * Wallets that understand EIP-681 prefill recipient + amount; our own
 * scanner parses it back via parseQrPayload (round-trip verified).
 */
export function buildPaymentUri(opts: {
  token: string;
  to: string;
  amountWei: bigint;
  chainId?: number;
}): string {
  const chainId = opts.chainId ?? 42161;
  return `ethereum:${opts.token}@${chainId}/transfer?address=${opts.to}&uint256=${opts.amountWei.toString()}`;
}

const ADDRESS = /^0x[0-9a-fA-F]{40}$/;

/**
 * Parse a scanned QR payload. Accepts a plain address, an EIP-681 payment URI
 * (`ethereum:0xrecipient@42161/transfer?address=0x..&uint256=..`) or a bare
 * `ethereum:0xrecipient@42161` URI. Unknown formats yield an empty object.
 */
export function parseQrPayload(text: string): QrPayload {
  const t = text.trim();
  if (ADDRESS.test(t)) return { address: t };

  const withParams = t.match(
    /^(?:ethereum:)?(0x[0-9a-fA-F]{40})(?:@\d+)?(?:\/[A-Za-z0-9_]+)?\?(.+)$/i,
  );
  if (withParams) {
    const params = new URLSearchParams(withParams[2]);
    // For `ethereum:<token>@chain/transfer?...` the first address is the TOKEN,
    // and the recipient must come from address=. Returning the token contract
    // as the recipient would send funds to the token itself.
    const isTransfer = /\/transfer/i.test(withParams[0]);
    const token = isTransfer ? withParams[1] : undefined;
    const address = params.get("address") ?? (isTransfer ? undefined : withParams[1]);
    const raw = params.get("uint256") ?? params.get("value") ?? undefined;
    let amount: string | undefined;
    if (raw) {
      try {
        amount = formatUnits(BigInt(raw), 18);
      } catch {
        amount = undefined;
      }
    }
    return { ...(address ? { address } : {}), ...(amount ? { amount } : {}), ...(token ? { token } : {}) };
  }

  const plain = t.match(/^ethereum:(0x[0-9a-fA-F]{40})(?:@\d+)?$/i);
  if (plain) return { address: plain[1] };
  return {};
}
