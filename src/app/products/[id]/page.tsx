"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package, ShoppingCart, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { productsApi, ordersApi, ApiError } from "@/lib/api";
import { formatPrice, formatDate } from "@/lib/utils";
import type { Product } from "@/types/product";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado para crear orden
  const [quantity, setQuantity] = useState("1");
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Estado para eliminar
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    productsApi
      .getById(id)
      .then(({ product }) => setProduct(product))
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : "Error al cargar el producto");
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  async function handleOrder() {
    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 1) {
      setOrderError("Cantidad inválida");
      return;
    }
    setIsOrdering(true);
    setOrderError(null);
    try {
      await ordersApi.create({ items: [{ productId: id, quantity: qty }] });
      setOrderSuccess(true);
    } catch (err) {
      setOrderError(err instanceof ApiError ? err.message : "Error al crear la orden");
    } finally {
      setIsOrdering(false);
    }
  }

  async function handleDelete() {
    if (!confirm("¿Eliminar este producto? Esta acción no se puede deshacer.")) return;
    setIsDeleting(true);
    try {
      await productsApi.delete(id);
      router.push("/dashboard/my-products");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Error al eliminar");
      setIsDeleting(false);
    }
  }

  const isOwner = user?.userId === product?.sellerId;
  const isBuyer = isAuthenticated && user?.role === "buyer";

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
          <div className="h-6 w-24 bg-muted rounded" />
          <div className="h-64 bg-muted rounded-xl" />
          <div className="h-8 w-3/4 bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-destructive">{error ?? "Producto no encontrado"}</p>
        <Button variant="link" asChild className="mt-4">
          <Link href="/">Volver al catálogo</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Button variant="ghost" size="sm" asChild className="mb-6">
          <Link href="/">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Volver al catálogo
          </Link>
        </Button>

        {/* Imagen placeholder */}
        <div className="bg-muted rounded-xl h-64 flex items-center justify-center mb-6">
          <Package className="h-24 w-24 text-muted-foreground/30" />
        </div>

        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <Badge variant={product.stock > 0 ? "success" : "secondary"}>
              {product.stock > 0 ? `${product.stock} disponibles` : "Agotado"}
            </Badge>
          </div>

          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          <div className="flex items-center justify-between">
            <span className="text-3xl font-bold text-primary">{formatPrice(product.price)}</span>
            <p className="text-xs text-muted-foreground">
              Publicado el {formatDate(product.createdAt)}
            </p>
          </div>

          {/* Acciones según rol */}
          {isOwner && (
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" asChild>
                <Link href={`/products/${id}/edit`}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Editar producto
                </Link>
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {isDeleting ? "Eliminando…" : "Eliminar"}
              </Button>
            </div>
          )}

          {isBuyer && product.stock > 0 && !orderSuccess && (
            <Dialog>
              <DialogTrigger asChild>
                <Button className="w-full mt-2" size="lg">
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Comprar ahora
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirmar orden</DialogTitle>
                  <DialogDescription>
                    {product.name} — {formatPrice(product.price)} por unidad
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-2 py-2">
                  <Label htmlFor="qty">Cantidad</Label>
                  <Input
                    id="qty"
                    type="number"
                    min={1}
                    max={product.stock}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                  {orderError && (
                    <p className="text-sm text-destructive">{orderError}</p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    Total estimado:{" "}
                    <strong>{formatPrice(product.price * (parseInt(quantity) || 0))}</strong>
                  </p>
                </div>
                <DialogFooter>
                  <Button onClick={handleOrder} disabled={isOrdering} className="w-full">
                    {isOrdering ? "Procesando…" : "Confirmar compra"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {orderSuccess && (
            <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-center">
              <p className="text-green-800 font-medium">¡Orden creada exitosamente!</p>
              <Button variant="link" asChild className="mt-1">
                <Link href="/dashboard/my-orders">Ver mis órdenes</Link>
              </Button>
            </div>
          )}

          {isBuyer && product.stock === 0 && (
            <p className="text-center text-muted-foreground text-sm py-4">
              Este producto está agotado.
            </p>
          )}

          {!isAuthenticated && (
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-sm text-muted-foreground mb-2">
                Inicia sesión para comprar este producto
              </p>
              <Button asChild>
                <Link href="/auth/login">Iniciar sesión</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
