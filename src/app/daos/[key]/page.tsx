import { notFound } from "next/navigation";
import { DAO_KEYS, type ContractKey } from "@/lib/contracts";
import { DaoConsole } from "@/components/dao-console";

export function generateStaticParams() {
  return DAO_KEYS.map((key) => ({ key }));
}

export default async function DaoPage({ params }: PageProps<"/daos/[key]">) {
  const { key } = await params;
  if (!DAO_KEYS.includes(key as ContractKey)) notFound();
  return <DaoConsole dao={key as ContractKey} />;
}
