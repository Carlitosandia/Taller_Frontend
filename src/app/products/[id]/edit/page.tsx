"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductForm } from "@/components/product/ProductForm";
import { useAuth } from "@/contexts/AuthContext";
import { productsApi, ApiError } from "@/lib/api";
import type { Product, CreateProductInput } from "@/types/product";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "seller")) {
      router.push("/auth/login");
      return;
    }
    if (!authLoading && user) {
      productsApi
        .getById(id)
        .then(({ product }) => {
          if (product.sellerId !== user.userId) {
            router.push("/dashboard/my-products");
            return;
          }
          setProduct(product);
        })
        .catch(() => setError("Producto no encontrado"))
        .finally(() => setIsLoading(false));
    }
  }, [id, user, authLoading, router]);

  async function handleSubmit(data: CreateProductInput) {
    setIsSubmitting(true);
    setError(null);
    try {
      await productsApi.update(id, data);
      router.push(`/products/${id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Error al actualizar");
      setIsSubmitting(false);
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-lg">
        <div className="h-96 bg-muted rounded-xl animate-pulse" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-destructive">{error}</p>
        <Button variant="link" asChild>
          <Link href="/dashboard/my-products">Mis productos</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-lg mx-auto">
        <Button variant="ghost" size="sm" asChild className="mb-6">
          <Link href={`/products/${id}`}>
            <ArrowLeft className="mr-1 h-4 w-4" />
            Ver producto
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Editar producto</CardTitle>
            <CardDescription>{product.name}</CardDescription>
          </CardHeader>
          <CardContent>
            <ProductForm
              defaultValues={product}
              onSubmit={handleSubmit}
              isLoading={isSubmitting}
              submitLabel="Guardar cambios"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
