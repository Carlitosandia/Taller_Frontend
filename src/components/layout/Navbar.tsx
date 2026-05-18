"use client";

import Link from "next/link";
import { ShoppingBag, Package, User, LogOut, Plus, ChevronDown, ClipboardList } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <ShoppingBag className="h-5 w-5 text-primary" />
          Amazon Lite
        </Link>

        {/* Navegación central */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
            Productos
          </Link>
          {isAuthenticated && user?.role === "seller" && (
            <>
              <Link
                href="/dashboard/my-products"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Mis productos
              </Link>
              <Link
                href="/dashboard/seller-orders"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Órdenes recibidas
              </Link>
            </>
          )}
          {isAuthenticated && user?.role === "buyer" && (
            <Link
              href="/dashboard/my-orders"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Mis órdenes
            </Link>
          )}
        </nav>

        {/* Acciones de usuario */}
        <div className="flex items-center gap-2">
          {!isAuthenticated ? (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/auth/login">Iniciar sesión</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/auth/register">Registrarse</Link>
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              {user?.role === "seller" && (
                <Button size="sm" variant="outline" asChild>
                  <Link href="/products/new">
                    <Plus className="h-4 w-4 mr-1" />
                    Nuevo producto
                  </Link>
                </Button>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-1">
                    <User className="h-4 w-4" />
                    <span className="hidden sm:inline max-w-[120px] truncate">
                      {user?.email}
                    </span>
                    <ChevronDown className="h-3 w-3 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="font-normal">
                    <p className="text-sm font-medium">{user?.email}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {user?.role === "seller" ? "Vendedor" : "Comprador"}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/profile">
                      <User className="mr-2 h-4 w-4" />
                      Mi perfil
                    </Link>
                  </DropdownMenuItem>
                  {user?.role === "seller" && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard/my-products">
                          <Package className="mr-2 h-4 w-4" />
                          Mis productos
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard/seller-orders">
                          <ClipboardList className="mr-2 h-4 w-4" />
                          Órdenes recibidas
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  {user?.role === "buyer" && (
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/my-orders">
                        <ShoppingBag className="mr-2 h-4 w-4" />
                        Mis órdenes
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive cursor-pointer"
                    onClick={logout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
