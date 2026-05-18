"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Package, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { productsApi, ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";

export default function MyProductsPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "seller")) {
      router.push(user ? "/" : "/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user || user.role !== "seller") return;
    productsApi
      .listBySeller(user.userId)
      .then(({ products }) => setProducts(products))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Error al cargar"))
      .finally(() => setIsLoading(false));
  }, [user]);

  async function handleDelete(productId: string) {
    if (!confirm("¿Eliminar este producto?")) return;
    setDeletingId(productId);
    try {
      await productsApi.delete(productId);
      setProducts((prev) => prev.filter((p) => p.productId !== productId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Error al eliminar");
    } finally {
      setDeletingId(null);
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Mis productos</h1>
          <p className="text-sm text-muted-foreground">{products.length} producto{products.length !== 1 ? "s" : ""}</p>
        </div>
        <Button asChild>
          <Link href="/products/new">
            <Plus className="mr-2 h-4 w-4" />
            Nuevo producto
          </Link>
        </Button>
      </div>

      {error && <p className="text-destructive text-sm mb-4">{error}</p>}

      {products.length === 0 && (
        <div className="text-center py-16 border-2 border-dashed rounded-xl">
          <Package className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground">Aún no has publicado ningún producto.</p>
          <Button asChild className="mt-4">
            <Link href="/products/new">Publicar mi primer producto</Link>
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {products.map((product) => (
          <Card key={product.productId}>
            <CardContent className="p-4 flex items-center gap-4">
              {/* Miniatura placeholder */}
              <div className="bg-muted rounded-lg h-14 w-14 flex-shrink-0 flex items-center justify-center">
                <Package className="h-6 w-6 text-muted-foreground/40" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{product.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-sm font-semibold text-primary">{formatPrice(product.price)}</span>
                  <Badge variant={product.stock > 0 ? "success" : "secondary"} className="text-xs">
                    {product.stock > 0 ? `${product.stock} en stock` : "Agotado"}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <Button variant="outline" size="icon" asChild>
                  <Link href={`/products/${product.productId}/edit`}>
                    <Pencil className="h-4 w-4" />
                    <span className="sr-only">Editar</span>
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleDelete(product.productId)}
                  disabled={deletingId === product.productId}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Eliminar</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
