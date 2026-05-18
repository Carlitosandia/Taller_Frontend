import Link from "next/link";
import { Package } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const inStock = product.stock > 0;

  return (
    <Card className="flex flex-col overflow-hidden hover:shadow-md transition-shadow">
      {/* Imagen placeholder */}
      <div className="bg-muted h-48 flex items-center justify-center">
        <Package className="h-16 w-16 text-muted-foreground/40" />
      </div>

      <CardContent className="flex-1 p-4">
        <h3 className="font-semibold text-base leading-tight line-clamp-2 mb-1">
          {product.name}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-primary">
            {formatPrice(product.price)}
          </span>
          <Badge variant={inStock ? "success" : "secondary"}>
            {inStock ? `${product.stock} disponibles` : "Agotado"}
          </Badge>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button variant="outline" size="sm" className="w-full" asChild>
          <Link href={`/products/${product.productId}`}>Ver detalle</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
