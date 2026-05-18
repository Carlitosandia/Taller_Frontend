"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { formatPrice, formatDate, shortId } from "@/lib/utils";
import { ordersApi, ApiError } from "@/lib/api";
import type { Order } from "@/types/order";

interface OrderCardProps {
  order: Order;
  onCancelled?: (orderId: string) => void;
}

export function OrderCard({ order, onCancelled }: OrderCardProps) {
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCancel() {
    if (!confirm("¿Estás seguro de que deseas cancelar esta orden?")) return;
    setIsCancelling(true);
    setError(null);
    try {
      await ordersApi.cancel(order.orderId);
      onCancelled?.(order.orderId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Error al cancelar");
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-sm">
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            <span className="font-mono text-muted-foreground">#{shortId(order.orderId)}</span>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
      </CardHeader>

      <CardContent className="pb-3">
        <ul className="space-y-1">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex justify-between text-sm">
              <span className="text-muted-foreground font-mono">{shortId(item.productId)}</span>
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
        {error && <p className="text-xs text-destructive mt-2">{error}</p>}
      </CardContent>

      {order.status === "pending" && (
        <CardFooter>
          <Button
            variant="destructive"
            size="sm"
            className="w-full"
            onClick={handleCancel}
            disabled={isCancelling}
          >
            {isCancelling ? "Cancelando…" : "Cancelar orden"}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
