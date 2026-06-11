"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button, Spinner, toast } from "@heroui/react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";

import { useCartActions } from "@/modules/carts";

import { loadMoreProductsAction } from "../actions";
import type { Product, ProductsResponse } from "../types";
import { ProductCard } from "./product-card";

interface ProductListProps {
  initial: ProductsResponse;
}

function columnsForWidth(width: number): number {
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

const ROW_GAP = 16;
const ESTIMATED_ROW_HEIGHT = 360;

function useGridColumns(): number {
  const [columns, setColumns] = useState(1);
  useEffect(() => {
    const update = () => setColumns(columnsForWidth(window.innerWidth));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return columns;
}

export const ProductList = ({ initial }: ProductListProps) => {
  const [products, setProducts] = useState<Product[]>(initial.products);
  const [skip, setSkip] = useState(initial.products.length);
  const [loadingMore, setLoadingMore] = useState(false);
  const [addingIds, setAddingIds] = useState<Set<number>>(new Set());

  const { addProduct } = useCartActions();

  const total = initial.total;
  const hasMore = products.length < total;

  const columns = useGridColumns();
  const rowCount = Math.ceil(products.length / columns);

  const parentRef = useRef<HTMLDivElement>(null);
  const [scrollMargin, setScrollMargin] = useState(0);
  useLayoutEffect(() => {
    setScrollMargin(parentRef.current?.offsetTop ?? 0);
  }, []);

  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => ESTIMATED_ROW_HEIGHT + ROW_GAP,
    overscan: 4,
    scrollMargin,
  });

  async function handleLoadMore() {
    setLoadingMore(true);
    const result = await loadMoreProductsAction(skip);
    if (result.ok) {
      setProducts((prev) => [...prev, ...result.data.products]);
      setSkip((prev) => prev + result.data.products.length);
    } else {
      toast.danger(result.error);
    }
    setLoadingMore(false);
  }

  async function handleAddToCart(product: Product) {
    setAddingIds((prev) => new Set(prev).add(product.id));
    const result = await addProduct(product.id);
    if (result.ok) {
      toast.success(`Added "${product.title}" to cart`);
    } else {
      toast.danger(result.error);
    }
    setAddingIds((prev) => {
      const next = new Set(prev);
      next.delete(product.id);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div ref={parentRef}>
        <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
          {virtualizer.getVirtualItems().map((virtualRow) => {
            const start = virtualRow.index * columns;
            const rowProducts = products.slice(start, start + columns);
            return (
              <div
                key={virtualRow.key}
                data-index={virtualRow.index}
                ref={virtualizer.measureElement}
                className="absolute left-0 top-0 grid w-full"
                style={{
                  gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                  gap: ROW_GAP,
                  paddingBottom: ROW_GAP,
                  transform: `translateY(${virtualRow.start - virtualizer.options.scrollMargin}px)`,
                }}
              >
                {rowProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isAdding={addingIds.has(product.id)}
                    onAdd={() => handleAddToCart(product)}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-center">
        {hasMore ? (
          <Button variant="secondary" isDisabled={loadingMore} onPress={handleLoadMore}>
            {loadingMore ? <Spinner size="sm" /> : "Load more"}
          </Button>
        ) : (
          <p className="text-sm text-zinc-400">All {total} products loaded</p>
        )}
      </div>
    </div>
  );
};
