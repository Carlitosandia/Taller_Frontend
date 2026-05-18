"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { OrderCard } from "@/components/order/OrderCard";
import { useAuth } from "@/contexts/AuthContext";
import { ordersApi, ApiError } from "@/lib/api";
import type { Order } from "@/types/order";

export default function MyOrdersPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    ordersApi
      .listByUser(user.userId)
      .then(({ orders }) => setOrders(orders))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Error al cargar órdenes"))
      .finally(() => setIsLoading(false));
  }, [user]);

  function handleCancelled(orderId: string) {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status: "cancelled" as const } : o))
    );
  }

  if (authLoading || isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-40 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Mis órdenes</h1>
          <p className="text-sm text-muted-foreground">{orders.length} orden{orders.length !== 1 ? "es" : ""}</p>
        </div>

        {error && <p className="text-destructive text-sm mb-4">{error}</p>}

        {orders.length === 0 && (
          <div className="text-center py-16 border-2 border-dashed rounded-xl">
            <ShoppingBag className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground">Aún no has realizado ninguna compra.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orders.map((order) => (
            <OrderCard key={order.orderId} order={order} onCancelled={handleCancelled} />
          ))}
        </div>
      </div>
    </div>
  );
}
