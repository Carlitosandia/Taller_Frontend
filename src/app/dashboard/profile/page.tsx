"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useAuth } from "@/contexts/AuthContext";
import { usersApi, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { UserPublic } from "@/types/user";

export default function ProfilePage() {
  const router = useRouter();
  const { user: tokenUser, isLoading: authLoading, logout } = useAuth();

  const [profile, setProfile] = useState<UserPublic | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Estado para editar nombre
  const [editName, setEditName] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Estado para eliminar cuenta
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading && !tokenUser) {
      router.push("/auth/login");
    }
  }, [tokenUser, authLoading, router]);

  useEffect(() => {
    if (!tokenUser) return;
    usersApi
      .getUser(tokenUser.userId)
      .then(({ user }) => {
        setProfile(user);
        setEditName(user.name);
      })
      .finally(() => setIsLoading(false));
  }, [tokenUser]);

  async function handleSaveName() {
    if (!tokenUser || !editName.trim()) return;
    setIsEditing(true);
    setEditError(null);
    try {
      await usersApi.updateUser(tokenUser.userId, { name: editName.trim() });
      setProfile((p) => (p ? { ...p, name: editName.trim() } : p));
    } catch (err) {
      setEditError(err instanceof ApiError ? err.message : "Error al actualizar");
    } finally {
      setIsEditing(false);
    }
  }

  async function handleDeleteAccount() {
    if (!tokenUser) return;
    setIsDeleting(true);
    try {
      await usersApi.deleteUser(tokenUser.userId);
      logout();
    } catch {
      setIsDeleting(false);
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-md">
        <div className="h-64 bg-muted rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-md mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 rounded-full p-3">
            <User className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{profile.name}</h1>
            <p className="text-sm text-muted-foreground">{profile.email}</p>
          </div>
          <Badge variant="outline" className="ml-auto capitalize">
            {profile.role === "seller" ? "Vendedor" : "Comprador"}
          </Badge>
        </div>

        {/* Editar nombre */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Información personal</CardTitle>
            <CardDescription>Actualiza tu nombre en la plataforma</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="name">Nombre</Label>
              <div className="flex gap-2">
                <Input
                  id="name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  disabled={isEditing}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSaveName}
                  disabled={isEditing || editName.trim() === profile.name}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
              {editError && <p className="text-xs text-destructive">{editError}</p>}
            </div>

            <div className="space-y-1">
              <Label>Email</Label>
              <Input value={profile.email} disabled />
            </div>

            <div className="space-y-1">
              <Label>Miembro desde</Label>
              <p className="text-sm text-muted-foreground">{formatDate(profile.createdAt)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Zona de peligro */}
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-base text-destructive">Zona de peligro</CardTitle>
          </CardHeader>
          <CardContent>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar mi cuenta
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>¿Eliminar tu cuenta?</DialogTitle>
                  <DialogDescription>
                    Esta acción es permanente. Se eliminarán todos tus datos y no podrás recuperar tu cuenta.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteAccount}
                    disabled={isDeleting}
                  >
                    {isDeleting ? "Eliminando…" : "Sí, eliminar mi cuenta"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
