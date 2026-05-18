"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, ShoppingCart, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { authApi, ApiError } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"buyer" | "seller">("buyer");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Registrar la cuenta
      await authApi.register(name, email, password, role);
      // Auto-login después del registro para no pedir que vuelvan a ingresar
      const { accessToken } = await authApi.login(email, password);
      login(accessToken);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.status === 400
            ? err.message
            : err.message
          : "Error al crear la cuenta"
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            <ShoppingBag className="h-8 w-8 text-primary" />
          </div>
          <CardTitle>Crear cuenta</CardTitle>
          <CardDescription>Únete a Amazon Lite</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Selector de rol */}
            <div className="space-y-2">
              <Label>Tipo de cuenta</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole("buyer")}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg border-2 p-3 text-sm transition-colors",
                    role === "buyer"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border hover:bg-muted"
                  )}
                >
                  <ShoppingCart className="h-5 w-5" />
                  <span className="font-medium">Comprador</span>
                  <span className="text-xs text-muted-foreground">Compra productos</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("seller")}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg border-2 p-3 text-sm transition-colors",
                    role === "seller"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border hover:bg-muted"
                  )}
                >
                  <Store className="h-5 w-5" />
                  <span className="font-medium">Vendedor</span>
                  <span className="text-xs text-muted-foreground">Vende productos</span>
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="name">Nombre completo</Label>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Juan Pérez"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                disabled={isLoading}
              />
            </div>

            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Creando cuenta…" : "Crear cuenta"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center text-sm text-muted-foreground">
          ¿Ya tienes cuenta?&nbsp;
          <Link href="/auth/login" className="text-primary hover:underline">
            Inicia sesión
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
