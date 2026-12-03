import { CatalogManager } from "@/features/catalog/components/catalog-manager";
import {
  getCategories,
  getProducts,
} from "@/features/catalog/queries/catalog-queries";

export const dynamic = "force-dynamic";

export default async function CatalogosPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(false),
  ]);

  return <CatalogManager categories={categories} products={products} />;
}
