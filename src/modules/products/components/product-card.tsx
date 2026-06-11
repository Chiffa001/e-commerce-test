"use client";

import { Button, Card, Chip } from "@heroui/react";

import { formatPrice } from "@/lib/utils/format-price";

import type { Product } from "../types";
import { ProductThumb } from "./product-thumb";

interface ProductCardProps {
  product: Product;
  isAdding: boolean;
  onAdd: () => void;
}

export const ProductCard = ({ product, isAdding, onAdd }: ProductCardProps) => (
  <Card className="flex h-full flex-col p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-zinc-900/5">
    <ProductThumb src={product.thumbnail} alt={product.title} />
    <div className="mb-1 flex items-center gap-2">
      <Chip size="sm" variant="soft">
        {product.category}
      </Chip>
      <span className="ml-auto text-xs text-zinc-400">★ {product.rating.toFixed(1)}</span>
    </div>
    <h3 className="line-clamp-1 text-sm font-medium text-zinc-900">{product.title}</h3>
    <p className="mb-3 mt-1 text-lg font-semibold text-accent">{formatPrice(product.price)}</p>
    <Button className="mt-auto" isDisabled={isAdding} onPress={onAdd}>
      {isAdding ? "Adding…" : "Add to cart"}
    </Button>
  </Card>
);
