"use client";

import { useState } from "react";
import Image from "next/image";
import { Skeleton } from "@heroui/react";

interface ProductThumbProps {
  src: string;
  alt: string;
}

export const ProductThumb = ({ src, alt }: ProductThumbProps) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative mb-3 h-32 w-full overflow-hidden rounded-md bg-zinc-100">
      {!loaded ? <Skeleton className="absolute inset-0 h-full w-full" /> : null}
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`object-contain transition-opacity duration-200 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
};
