"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/order/OrderStatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { ordersApi, ApiError } from "@/lib/api";
import { formatPrice, formatDate, shortId } from "@/lib/utils";
import type { Order } from "@/types/order";

export default function SellerOrdersPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "seller")) {
      router.push(user ? "/" : "/auth/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user || user.role !== "seller") return;
    ordersApi
      .listBySeller(user.userId)
      .then(({ orders }) => setOrders(orders))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Error al cargar órdenes"))
      .finally(() => setIsLoading(false));
  }, [user]);

  async function handleCancel(orderId: string) {
    if (!confirm("¿Cancelar esta orden?")) return;
    setCancellingId(orderId);
    try {
      await ordersApi.cancel(orderId);
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status: "cancelled" as const } : o))
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Error al cancelar");
    } finally {
      setCancellingId(null);
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-3 max-w-3xl mx-auto">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-40 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const pending = orders.filter((o) => o.status === "pending");
  const rest = orders.filter((o) => o.status !== "pending");
  const sorted = [...pending, ...rest];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Órdenes recibidas</h1>
          <p className="text-sm text-muted-foreground">
            {orders.length} orden{orders.length !== 1 ? "es" : ""} ·{" "}
            {pending.length} pendiente{pending.length !== 1 ? "s" : ""}
          </p>
        </div>

        {error && <p className="text-destructive text-sm mb-4">{error}</p>}

        {orders.length === 0 && (
          <div className="text-center py-16 border-2 border-dashed rounded-xl">
            <ClipboardList className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground">Aún no has recibido ninguna orden.</p>
          </div>
        )}

        <div className="space-y-3">
          {sorted.map((order) => (
            <Card key={order.orderId}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-mono text-muted-foreground">
                      #{shortId(order.orderId)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                  <User className="h-3 w-3" />
                  <span>Comprador: <span className="font-mono">{shortId(order.userId)}</span></span>
                </div>
              </CardHeader>

              <CardContent className="pb-3">
                <ul className="space-y-1">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between text-sm">
                      <span className="text-muted-foreground font-mono">
                        {shortId(item.productId)}
                      </span>
                      <span>
                        {item.quantity} × {formatPrice(item.price)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="border-t mt-2 pt-2 flex justify-between font-semibold text-sm">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </CardContent>

              {order.status === "pending" && (
                <CardFooter>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="w-full"
                    onClick={() => handleCancel(order.orderId)}
                    disabled={cancellingId === order.orderId}
                  >
                    {cancellingId === order.orderId ? "Cancelando…" : "Cancelar orden"}
                  </Button>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
