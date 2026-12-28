import { Card, PageHeader, SectionTitle } from "@/components/ui";

export const metadata = {
  title: "Contact",
  description: "Report bugs or issues with the Obscura UI.",
};

export default function ContactPage() {
  return (
    <div>
      <PageHeader
        title="Contact"
        subtitle="Found a bug or something not working in the UI? Send a report and we’ll take a look."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle>Report a bug</SectionTitle>
          <p className="text-sm leading-6 text-ink-300">
            If you hit a UI bug, broken button, wrong on-chain value, or anything that doesn’t work as expected,
            email us with a short description and (if possible) the page URL, your wallet address, and a screenshot.
          </p>
          <div className="mt-4 rounded-xl border border-ink-800 bg-ink-950/40 p-4">
            <div className="text-[11px] uppercase tracking-wide text-ink-500">Email</div>
            <a
              className="mono mt-1 inline-block text-emerald-300 underline decoration-emerald-300/30 underline-offset-4 hover:text-emerald-200"
              href="mailto:operationgenetics@proton.me?subject=Obscura%20UI%20Bug%20Report"
            >
              operationgenetics@proton.me
            </a>
          </div>
          <a
            className="btn btn-primary mt-4 inline-flex"
            href="mailto:operationgenetics@proton.me?subject=Obscura%20UI%20Bug%20Report&body=Page%20URL%3A%0AWallet%20(optional)%3A%0AWhat%20happened%3A%0AWhat%20you%20expected%3A%0A"
          >
            Email bug report
          </a>
        </Card>

        <Card>
          <SectionTitle>What to include</SectionTitle>
          <ul className="space-y-2 text-sm leading-6 text-ink-300">
            <li>• Page URL (e.g. <span className="mono text-ink-200">/loans</span> or a DAO page)</li>
            <li>• What you clicked and what happened</li>
            <li>• Wallet address (only if relevant)</li>
            <li>• Transaction hash (if a tx failed/succeeded unexpectedly)</li>
            <li>• Screenshot or console error (if available)</li>
          </ul>
          <p className="mt-4 text-xs leading-5 text-ink-500">
            Do not send seed phrases or private keys. We will never ask for them.
          </p>
        </Card>
      </div>
    </div>
  );
}
