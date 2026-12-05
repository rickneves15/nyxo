import { AssetGrid } from "./asset-grid";

export default async function AssetGridPage({
  searchParams,
}: {
  searchParams: Promise<{ variant?: string | string[] }>;
}) {
  return <AssetGrid initialVariant={(await searchParams).variant} />;
}
