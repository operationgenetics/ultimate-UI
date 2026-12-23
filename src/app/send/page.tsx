"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { encodeFunctionData, formatUnits, isAddress, parseUnits, type Address } from "viem";
import { useReadContract } from "wagmi";
import { useHydratedAccount as useAccount } from "@/lib/use-hydrated-account";
import {
  ActionBanner,
  Card,
  Field,
  PageHeader,
  Row,
  SectionTitle,
  Stat,
  StatGrid,
  Tabs,
} from "@/components/ui";
import {
  CONTRACTS,
  CONTRACT_LIST,
  DAOS,
  LP_IMAGE_CID,
  LP_IMAGE_URL,
  OBS_IMAGE_CID,
  OBS_IMAGE_URL,
} from "@/lib/contracts";
import { useAction, useRead } from "@/lib/hooks";
import { ARB_DAI, erc20Abi } from "@/lib/external";
import { fmt, normalizeAmountInput, shortAddr } from "@/lib/format";
import { buildPaymentUri, parseQrPayload } from "@/lib/qr";
import { loanPkHashFor } from "@/lib/wots";
import { QrCode } from "@/components/qr-code";
import { PqcConsent } from "@/components/pqc-consent";
import { QrScanner } from "@/components/qr-scanner";

/** Placeholder for "no wallet": never a contract or a real holder. */
const NO_WALLET = "0x0000000000000000000000000000000000000001" as const;

type AssetId = "obs" | "dai";

const ASSETS: { id: AssetId; label: string; symbol: string }[] = [
  { id: "obs", label: "OBS (Obscura)", symbol: "OBS" },
  { id: "dai", label: "DAI (Arbitrum)", symbol: "DAI" },
];

/**
 * QR amounts are base units: only format them when the token's decimals are
 * actually known. Both assets this screen sends are 18-decimals; for any
 * other token the amount is dropped rather than guessed at 18.
 */
function decimalsForToken(token: string): number | undefined {
  const t = token.toLowerCase();
  return t === CONTRACTS.obs.address.toLowerCase() || t === ARB_DAI.toLowerCase() ? 18 : undefined;
}

function parseAmount(value: string) {
  try {
    return value.trim() ? parseUnits(value, 18) : 0n;
  } catch {
    return 0n;
  }
}

/**
 * PQC enrollment toggle for senders.
 *
 * This switch reflects (and sets) the wallet's on-chain loan PQC enrollment:
 * flipping it on calls registerPqcKey(key0) on the loan contract, which is
 * permanent — there is no on-chain unregister, so once enrolled the switch
 * stays on. Scope is stated plainly: enrollment WOTS-signs loan-market
 * actions (stake/borrow/repay…); a plain OBS/DAI transfer remains a normal
 * wallet-signed ERC-20 transfer either way (the token has no per-transfer
 * WOTS gate).
 */
function PqcToggle() {
  const { address } = useAccount();
  const { data: enrolled } = useRead<boolean>("loan", "isPqcEnrolled", [
    address ?? NO_WALLET,
  ]);
  const action = useAction();
  const on = enrolled === true;
  return (
    <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-3">
      <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-sm font-semibold text-ink-100">
          PQC enrollment <span className="text-violet-300">· WOTS+ attestation</span>
        </div>
        <p className="mt-0.5 text-xs leading-5 text-ink-400">
          {on
            ? "Enrolled (permanent). Loan actions from this wallet are WOTS+ signed; plain transfers stay wallet-signed."
            : "Off — enroll to WOTS-sign loan actions with a quantum-resistant key. One-way on-chain switch."}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Toggle PQC enrollment"
        disabled={!address || on || action.isPending}
        onClick={() =>
          address &&
          void action.write({
            contract: "loan",
            fn: "registerPqcKey",
            args: [loanPkHashFor(address, CONTRACTS.loan.address, 0)],
          })
        }
        className={`relative h-10 w-12 shrink-0 rounded-full transition ${
          on ? "bg-violet-500" : "bg-ink-700"
        } ${!address || on ? "cursor-default opacity-80" : "cursor-pointer hover:bg-violet-400/70"}`}
        title={on ? "PQC enrolled — permanent" : "Enroll this wallet in PQC"}
      >
        <span
          className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-all ${
            on ? "left-6" : "left-1"
          }`}
        />
      </button>
      </div>
      {!address && <p className="mt-1 text-xs text-ink-500">Connect a wallet to enroll.</p>}
      <ActionBanner {...action} onReset={action.reset} successText="PQC enrollment recorded" />
    </div>
  );
}

function SendPanel() {
  const { address } = useAccount();
  const [asset, setAsset] = useState<AssetId>("obs");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [scanning, setScanning] = useState(false);
  const action = useAction();

  const { data: obsBalance, error: obsBalanceError } = useRead<bigint>("obs", "balanceOf", [address ?? NO_WALLET]);
  const { data: daiBalance, error: daiBalanceError } = useReadContract({
    address: ARB_DAI,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    // Disconnected: args are undefined and viem would throw an ABI encoding
    // error, painting the fresh page red. Wait for a wallet instead.
    query: { enabled: !!address },
  });
  const balance = address
    ? asset === "obs"
      ? obsBalance
      : (daiBalance as bigint | undefined)
    : undefined;
  const { data: pqcEnrolled } = useRead<boolean>("loan", "isPqcEnrolled", [
    address ?? NO_WALLET,
  ]);
  const parsed = parseAmount(amount);
  const zeroAddress = "0x0000000000000000000000000000000000000000";
  // isAddress() accepts the zero address: sending there burns the tokens.
  const validTo = isAddress(to) && to.toLowerCase() !== zeroAddress;
  const selectedAsset = ASSETS.find((a) => a.id === asset)!;
  const selectedDao = DAOS.find((d) => d.address.toLowerCase() === to.toLowerCase());

  const send = async () => {
    if (!validTo || parsed <= 0n) return;
    if (asset === "obs") {
      // 0xa9059cbb transfer(address,uint256): the recovered ABI has no resolved
      // name for it, so call the recorded selector placeholder.
      await action.write({ contract: "obs", fn: "Unresolved_a9059cbb", args: [to as Address, parsed] });
    } else {
      await action.write({
        contract: "obs",
        fn: "Unresolved_a9059cbb",
        to: ARB_DAI,
        data: encodeFunctionData({
          abi: erc20Abi,
          functionName: "transfer",
          args: [to as Address, parsed],
        }),
      });
    }
  };

  const onScan = (text: string) => {
    const payload = parseQrPayload(text, decimalsForToken);
    if (payload.address && isAddress(payload.address)) setTo(payload.address);
    if (payload.amount) setAmount(payload.amount);
    // A payment URI names the requested token: switch the asset so scanning a
    // DAI request never sends OBS (and vice versa).
    if (payload.token) {
      const tok = payload.token.toLowerCase();
      if (tok === CONTRACTS.obs.address.toLowerCase()) setAsset("obs");
      else if (tok === ARB_DAI.toLowerCase()) setAsset("dai");
    }
    setScanning(false);
  };

  return (
    <Card>
      <SectionTitle right={<span className="chip chip-ok">wallet transaction</span>}>Send</SectionTitle>
      <div className="space-y-4">
        <PqcToggle />
        <Field label="Asset" hint={`balance ${fmt(balance, 18, 4)} ${selectedAsset.symbol}`}>
          <div className="grid grid-cols-2 gap-2">
            {ASSETS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAsset(a.id)}
                className={`min-h-10 rounded-xl border px-3 py-2 text-left text-sm transition ${
                  asset === a.id
                    ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                    : "border-ink-700 bg-ink-900/60 text-ink-300 hover:border-ink-500"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Recipient" hint={validTo ? "valid address" : to && isAddress(to) ? "zero address is not allowed" : "0x… address"}>
          <div className="flex gap-2">
            <input
              className="input"
              value={to}
              onChange={(e) => setTo(e.target.value.trim())}
              placeholder="0x0000…"
              spellCheck={false} autoCapitalize="none" autoCorrect="off"
            />
            <button
              type="button"
              className="btn btn-ghost shrink-0"
              onClick={() => setScanning((s) => !s)}
              title="Scan a QR code with the camera"
            >
              Scan
            </button>
          </div>
        </Field>
        {scanning && <QrScanner onResult={onScan} onClose={() => setScanning(false)} />}

        <Field label="Quick recipients" hint="DAO vaults and core contracts">
          <div className="flex flex-wrap gap-1.5">
            {[...DAOS, ...CONTRACT_LIST.filter((c) => !DAOS.includes(c))].map((c) => (
              <button
                key={c.key}
                type="button"
                title={c.address}
                onClick={() => setTo(c.address)}
                className={`chip transition ${
                  to.toLowerCase() === c.address.toLowerCase()
                    ? "border-emerald-500/60 text-emerald-300"
                    : "hover:border-emerald-500/40"
                }`}
              >
                {c.short}
              </button>
            ))}
          </div>
        </Field>
        {selectedDao && (
          <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3 text-xs leading-5 text-ink-400">
            Sending to the <span className="text-ink-200">{selectedDao.name}</span> vault contract. A plain
            transfer credits vaults that track deposits by balance; if this DAO requires its own deposit
            call, use it on the <Link className="text-emerald-300 underline" href={`/daos/${selectedDao.key}`}>DAO page</Link>.
          </div>
        )}

        <Field label="Amount" hint={balance !== undefined ? `max ${fmt(balance, 18, 4)}` : undefined}>
          <div className="relative">
            <input
              className="input pr-24"
              value={amount}
              onChange={(e) => setAmount(normalizeAmountInput(e.target.value))}
              placeholder="0.0"
              inputMode="decimal"
            />
            <div className="absolute right-2 top-0.5 flex items-center gap-1">
              <button
                type="button"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-xs text-emerald-300 hover:bg-ink-800"
                onClick={() => balance !== undefined && setAmount(formatUnits(balance, 18))}
              >
                MAX
              </button>
              <span className="px-1 text-xs text-ink-400">{selectedAsset.symbol}</span>
            </div>
          </div>
        </Field>

        <div className="rounded-xl border border-ink-800 bg-ink-950/40 p-3">
          <Row k="To" v={validTo ? shortAddr(to, 6) : "—"} />
          <Row k="Amount" v={`${fmt(parsed, 18, 6)} ${selectedAsset.symbol}`} />
          <Row k="Network" v="Arbitrum One · 42161" />
          <Row k="PQC enrolled (wallet)" v={pqcEnrolled ? <span className="text-violet-300">Yes</span> : "No"} />
        </div>

        <PqcConsent
          contract="obs"
          action="transfer"
          arg1={parsed}
          arg2={validTo ? BigInt(to) : 0n}
          label="Sign transfer consent (PQC)"
        />

        {(obsBalanceError || daiBalanceError) && (
          <p className="text-xs text-red-300">
            Balance read failed ({(obsBalanceError || daiBalanceError)?.message.split("\n")[0]}) — reload before sending.
          </p>
        )}
        <button
          className="btn btn-primary w-full"
          disabled={!validTo || parsed <= 0n || parsed > (balance ?? 0n) || action.isPending}
          onClick={() => void send()}
        >
          {action.isPending ? "Sending…" : `Send ${selectedAsset.symbol}`}
        </button>
      </div>
      <ActionBanner {...action} onReset={action.reset} successText="Transfer confirmed" />
    </Card>
  );
}

function ReceivePanel() {
  const { address } = useAccount();
  const [copied, setCopied] = useState(false);
  const [asset, setAsset] = useState<AssetId>("obs");
  const [amount, setAmount] = useState("");
  const { data: obsMeta } = useRead("obs", "symbol");

  const amountWei = parseAmount(amount);
  // No amount → plain address QR (maximum wallet compatibility). With an
  // amount → EIP-681 payment URI so scanning wallets prefill the transfer.
  const qrValue =
    address && amountWei > 0n
      ? buildPaymentUri({
          token: asset === "obs" ? CONTRACTS.obs.address : ARB_DAI,
          to: address,
          amountWei,
        })
      : (address ?? "");

  const copy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(qrValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <SectionTitle right={<span className="chip chip-violet">Arbitrum One</span>}>Receive</SectionTitle>
        {address ? (
          <div className="flex flex-col items-center gap-4">
            <div className="grid w-full grid-cols-2 gap-2">
              {ASSETS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAsset(a.id)}
                  className={`min-h-10 rounded-xl border px-3 py-2 text-left text-sm transition ${
                    asset === a.id
                      ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                      : "border-ink-700 bg-ink-900/60 text-ink-300 hover:border-ink-500"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
            <input
              className="input w-full"
              value={amount}
              onChange={(e) => setAmount(normalizeAmountInput(e.target.value))}
              placeholder="Amount (optional) — e.g. 25"
              inputMode="decimal"
              aria-label="Requested amount (optional)"
            />
            <QrCode value={qrValue} size={220} />
            <div className="mono break-all text-center text-xs text-ink-300">
              {amountWei > 0n ? qrValue : address}
            </div>
            <button className="btn btn-ghost w-full" onClick={() => void copy()}>
              {copied ? "Copied ✓" : amountWei > 0n ? "Copy payment URI" : "Copy address"}
            </button>
            <div className="text-center text-xs leading-5 text-ink-500">
              {amountWei > 0n
                ? `Payment-request QR: scanning wallets prefill ${fmt(amountWei, 18, 4)} ${asset === "obs" ? "OBS" : "DAI"} to your address on Arbitrum One.`
                : "Scan this QR with any wallet to receive OBS, DAI or LP on Arbitrum One. Add an amount above to generate a payment-request QR."}
            </div>
          </div>
        ) : (
          <div className="py-10 text-center text-sm text-ink-400">Connect a wallet to show your receive QR.</div>
        )}
      </Card>

      <Card>
        <SectionTitle>Token imagery</SectionTitle>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-ink-700">
              <Image src={OBS_IMAGE_URL} alt="OBS (Obscura) token artwork" fill sizes="44px" className="object-cover" unoptimized />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink-100">OBS · {String(obsMeta ?? "Obscura")}</div>
              <div className="mono truncate text-xs text-ink-400">{CONTRACTS.obs.address}</div>
            </div>
          </div>
          <div className="text-xs leading-5 text-ink-500">
            OBS artwork pinned on IPFS (<span className="mono break-all">{OBS_IMAGE_CID}</span>). The
            token is a plain ERC-20 with no on-chain image field; name/symbol are read live from
            the contract at {shortAddr(CONTRACTS.obs.address, 4)}.
          </div>
          <div className="flex items-center gap-3 border-t border-ink-800 pt-4">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-ink-700">
              <Image src={LP_IMAGE_URL} alt="DAC LP token artwork" fill sizes="44px" className="object-cover" unoptimized />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink-100">DAC LP share</div>
              <div className="mono break-all text-xs text-ink-400">{LP_IMAGE_CID}</div>
            </div>
          </div>
          <div className="mono border-t border-ink-800 pt-4 text-xs text-ink-400">DAI · {ARB_DAI}</div>
        </div>
      </Card>
    </div>
  );
}

export default function SendPage() {
  const { address } = useAccount();
  const [tab, setTab] = useState("send");
  const { data: obsBalance } = useRead<bigint>("obs", "balanceOf", [address ?? NO_WALLET]);

  return (
    <div>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <span className="relative inline-block h-8 w-8 shrink-0 overflow-hidden rounded-full border border-ink-700">
              <Image src={OBS_IMAGE_URL} alt="OBS token artwork" fill sizes="32px" className="object-cover" unoptimized />
            </span>
            Send &amp; receive
          </span>
        }
        subtitle="Move OBS or DAI on Arbitrum One, scan addresses with the camera, and receive via QR. Every write is simulated before your wallet signs it."
        right={<span className="chip chip-ok">Arbitrum One · 42161</span>}
      />
      <StatGrid>
        <Stat label="Your OBS" value={address ? fmt(obsBalance, 18, 4) : "—"} sub={address ? shortAddr(address) : "Connect a wallet"} tone="ok" />
        <Stat label="Recipient options" value="11 contracts" sub="DAO vaults + core" tone="violet" />
        <Stat label="QR" value="Generate + scan" sub="Camera on https/localhost" />
        <Stat label="Assets" value="OBS · DAI" sub="LP share shown as artwork" tone="warn" />
      </StatGrid>
      <div className="my-5">
        <Tabs
          tabs={[
            { id: "send", label: "Send" },
            { id: "receive", label: "Receive" },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>
      {tab === "send" ? <SendPanel /> : <ReceivePanel />}
    </div>
  );
}
