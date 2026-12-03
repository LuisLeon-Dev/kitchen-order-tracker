"use client";

import { useState } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import type { Category } from "@/shared/supabase/database.types";
import type { ProductWithCategory } from "../queries/catalog-queries";
import { CategoryManager } from "./category-manager";
import { ProductTable } from "./product-table";

interface CatalogManagerProps {
  categories: Category[];
  products: ProductWithCategory[];
}

export function CatalogManager({ categories, products }: CatalogManagerProps) {
  const [activeTab, setActiveTab] = useState("products");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Menú
        </h1>
        <p className="text-sm text-muted-foreground">
          Administra categorías, productos, variantes, precios y disponibilidad.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="products">
            Productos y Variantes ({products.length})
          </TabsTrigger>
          <TabsTrigger value="categories">
            Categorías ({categories.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <ProductTable
            products={products}
            categories={categories}
            onGoToCategories={() => setActiveTab("categories")}
          />
        </TabsContent>

        <TabsContent value="categories">
          <CategoryManager categories={categories} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
