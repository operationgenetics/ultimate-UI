import { formatUnits } from "viem";

export type QrPayload = { address?: string; amount?: string };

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
    const address = params.get("address") ?? withParams[1];
    const raw = params.get("uint256") ?? params.get("value") ?? undefined;
    let amount: string | undefined;
    if (raw) {
      try {
        amount = formatUnits(BigInt(raw), 18);
      } catch {
        amount = undefined;
      }
    }
    return { address, amount };
  }

  const plain = t.match(/^ethereum:(0x[0-9a-fA-F]{40})(?:@\d+)?$/i);
  if (plain) return { address: plain[1] };
  return {};
}
