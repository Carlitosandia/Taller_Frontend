"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductForm } from "@/components/product/ProductForm";
import { useAuth } from "@/contexts/AuthContext";
import { productsApi, ApiError } from "@/lib/api";
import type { CreateProductInput } from "@/types/product";

export default function NewProductPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Guardia: solo vendedores autenticados
  useEffect(() => {
    if (!authLoading && (!user || user.role !== "seller")) {
      router.push(user ? "/" : "/auth/login");
    }
  }, [user, authLoading, router]);

  if (authLoading || !user || user.role !== "seller") {
    return null;
  }

  async function handleSubmit(data: CreateProductInput) {
    setIsSubmitting(true);
    setApiError(null);
    try {
      const { product } = await productsApi.create(data);
      router.push(`/products/${product.productId}`);
    } catch (err) {
      setApiError(err instanceof ApiError ? err.message : "Error al crear el producto");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-lg mx-auto">
        <Button variant="ghost" size="sm" asChild className="mb-6">
          <Link href="/dashboard/my-products">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Mis productos
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Nuevo producto</CardTitle>
            <CardDescription>
              Agrega un producto a tu catálogo de vendedor
            </CardDescription>
          </CardHeader>
          <CardContent>
            {apiError && (
              <p className="text-sm text-destructive mb-4">{apiError}</p>
            )}
            <ProductForm
              onSubmit={handleSubmit}
              isLoading={isSubmitting}
              submitLabel="Publicar producto"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
