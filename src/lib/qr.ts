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
const ZERO_ADDRESS = /^0x0{40}$/i;

/**
 * A usable recipient address: 0x + 40 hex chars, and not the zero address
 * (tokens sent there are burned). Invalid values become undefined so callers
 * never receive an address they would have to re-check.
 */
function recipient(value: string | null | undefined): string | undefined {
  if (!value || !ADDRESS.test(value) || ZERO_ADDRESS.test(value)) return undefined;
  return value;
}

/**
 * Parse a scanned QR payload. Accepts a plain address, an EIP-681 payment URI
 * (`ethereum:0xrecipient@42161/transfer?address=0x..&uint256=..`) or a bare
 * `ethereum:0xrecipient@42161` URI. Addresses are validated here (0x + 40 hex,
 * zero address rejected). Unknown formats yield an empty object.
 *
 * Chain ids other than Arbitrum One are rejected: this app only writes there,
 * and an address/amount from another chain means something different.
 *
 * `uint256=` is a TOKEN amount in base units. It is only formatted when
 * `tokenDecimals` knows the named token's decimals; otherwise the amount is
 * dropped rather than guessed at 18 (a 6-decimal token would be off by 1e12).
 * The native EIP-681 `value=` parameter is never treated as a token amount.
 */
export function parseQrPayload(
  text: string,
  tokenDecimals?: (token: string) => number | undefined,
): QrPayload {
  const t = text.trim();
  const direct = recipient(t);
  if (direct) return { address: direct };

  const withParams = t.match(
    /^(?:ethereum:)?(0x[0-9a-fA-F]{40})(?:@(\d+))?(?:\/[A-Za-z0-9_]+)?\?(.+)$/i,
  );
  if (withParams) {
    if (withParams[2] && withParams[2] !== "42161") return {};
    const params = new URLSearchParams(withParams[3]);
    // For `ethereum:<token>@chain/transfer?...` the first address is the TOKEN,
    // and the recipient must come from address=. Returning the token contract
    // as the recipient would send funds to the token itself.
    const isTransfer = /\/transfer/i.test(withParams[0]);
    const token = isTransfer ? withParams[1] : undefined;
    const address =
      recipient(params.get("address")) ?? (isTransfer ? undefined : recipient(withParams[1]));
    // `value=` is the native ETH amount, not an ERC-20 amount: mapping it to
    // the token input would prefill the wrong asset (and the wrong decimals).
    const raw = params.get("uint256") ?? undefined;
    let amount: string | undefined;
    if (raw && token) {
      const decimals = tokenDecimals?.(token);
      if (decimals !== undefined) {
        try {
          amount = formatUnits(BigInt(raw), decimals);
        } catch {
          amount = undefined;
        }
      }
    }
    return { ...(address ? { address } : {}), ...(amount ? { amount } : {}), ...(token ? { token } : {}) };
  }

  const plain = t.match(/^ethereum:(0x[0-9a-fA-F]{40})(?:@(\d+))?$/i);
  if (plain) {
    if (plain[2] && plain[2] !== "42161") return {};
    const address = recipient(plain[1]);
    if (address) return { address };
  }
  return {};
}
