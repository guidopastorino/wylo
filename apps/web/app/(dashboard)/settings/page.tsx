"use client";

import {
  AlertTriangle,
  FolderGit2,
  Github,
  Link2,
  Loader2,
  Mail,
  Trash2,
  Unlink,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  authClient,
  deleteUser,
  unlinkAccount,
  useSession,
} from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const PROVIDERS = [
  { id: "github", label: "GitHub", icon: Github },
  { id: "slack", label: "Slack", icon: SlackIcon },
  { id: "vercel", label: "Vercel", icon: VercelIcon },
] as const;

function SlackIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-5", className)}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <title>Slack</title>
      <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.523zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.521-2.523 2.526 2.526 0 0 1 2.521-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z" />
    </svg>
  );
}

function VercelIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-5", className)}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <title>Vercel</title>
      <path d="M24 22.525H0l12-21.05 12 21.05z" />
    </svg>
  );
}

type AccountItem = { providerId: string; accountId: string };

export default function SettingsPage() {
  const { data: session, isPending: sessionPending } = useSession();
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [linking, setLinking] = useState<string | null>(null);
  const [unlinking, setUnlinking] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const fetchAccounts = useCallback(() => {
    setAccountsLoading(true);
    fetch("/api/user/accounts", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : { accounts: [] }))
      .then((data: { accounts?: AccountItem[] }) =>
        setAccounts(data?.accounts ?? []),
      )
      .catch(() => setAccounts([]))
      .finally(() => setAccountsLoading(false));
  }, []);

  useEffect(() => {
    if (session?.user?.id) fetchAccounts();
  }, [session?.user?.id, fetchAccounts]);

  const getAccount = (providerId: string) =>
    accounts.find((a) => a.providerId === providerId);

  const handleLink = async (providerId: string) => {
    setLinkError(null);
    setLinking(providerId);
    try {
      await authClient.linkSocial({
        provider: providerId as "github" | "slack" | "vercel",
        callbackURL: "/settings",
      });
    } catch (e) {
      setLinkError(e instanceof Error ? e.message : "Error al vincular");
    } finally {
      setLinking(null);
    }
  };

  const handleUnlink = async (providerId: string) => {
    setLinkError(null);
    setUnlinking(providerId);
    try {
      const { error } = await unlinkAccount({ providerId });
      if (error) {
        setLinkError(error.message ?? "Error al desvincular");
        return;
      }
      fetchAccounts();
    } catch (e) {
      setLinkError(e instanceof Error ? e.message : "Error al desvincular");
    } finally {
      setUnlinking(null);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteError(null);
    setDeleteLoading(true);
    try {
      const { error } = await deleteUser({
        callbackURL: "/",
      });
      if (error) {
        setDeleteError(
          error.message ??
            "No se pudo eliminar. Prueba a iniciar sesión de nuevo e inténtalo otra vez.",
        );
        setDeleteDialogOpen(false);
        return;
      }
    } catch (e) {
      setDeleteError(
        e instanceof Error ? e.message : "Error al eliminar la cuenta",
      );
      setDeleteDialogOpen(false);
    } finally {
      setDeleteLoading(false);
    }
  };

  if (sessionPending || !session?.user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const user = session.user;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Configuración</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Perfil y preferencias de tu cuenta.
        </p>
      </div>

      {/* Perfil básico */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold">Perfil</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Información de tu cuenta.
          </p>
        </div>
        <div className="flex flex-col gap-6 p-4 sm:flex-row sm:items-center">
          <div className="relative size-20 shrink-0 overflow-hidden rounded-full bg-muted">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name ?? "Avatar"}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-2xl font-medium text-muted-foreground">
                {(user.name ?? user.email ?? "U").charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-4">
            <div className="flex items-center gap-3">
              <User className="size-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Nombre
                </p>
                <p className="text-sm font-medium">{user.name ?? "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="size-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Email
                </p>
                <p className="text-sm font-medium">{user.email ?? "—"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cuentas vinculadas */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold">Cuentas vinculadas</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Conecta GitHub, Slack o Vercel. Puedes vincular cuentas con otro
            email y desvincular cuando quieras.
          </p>
        </div>
        {accountsLoading ? (
          <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Cargando…
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {PROVIDERS.map(({ id, label, icon: Icon }) => {
              const connected = getAccount(id);
              const isLinking = linking === id;
              const isUnlinking = unlinking === id;
              return (
                <li
                  key={id}
                  className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Icon className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{label}</p>
                      {connected ? (
                        <p className="truncate text-xs text-muted-foreground">
                          Conectado · ID: {connected.accountId}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          No conectado
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 sm:ml-auto">
                    {connected ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnlink(id)}
                        disabled={unlinking !== null}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        {isUnlinking ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <>
                            <Unlink className="size-4" />
                            Desvincular
                          </>
                        )}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => handleLink(id)}
                        disabled={linking !== null}
                      >
                        {isLinking ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <>
                            <Link2 className="size-4" />
                            Conectar
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {linkError && (
          <p className="border-t border-border px-4 py-2 text-sm text-destructive">
            {linkError}
          </p>
        )}
      </div>

      {/* Accesos rápidos */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold">Accesos rápidos</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Gestiona tus repositorios y conexiones.
          </p>
        </div>
        <ul className="divide-y divide-border">
          <li>
            <Link
              href="/repositories"
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
            >
              <FolderGit2 className="size-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Repositorios</p>
                <p className="text-xs text-muted-foreground">
                  Conectar o desconectar repos de GitHub
                </p>
              </div>
            </Link>
          </li>
        </ul>
      </div>

      {/* Eliminar cuenta */}
      <div className="rounded-lg border border-destructive/30 bg-destructive/5">
        <div className="border-b border-destructive/20 px-4 py-3">
          <h2 className="text-sm font-semibold flex items-center gap-2 text-destructive">
            <AlertTriangle className="size-4" />
            Zona de peligro
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Eliminar tu cuenta borra todos tus datos de forma permanente. No se
            puede deshacer.
          </p>
        </div>
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Si eliminas tu cuenta, se borrarán tu perfil, sesiones y cuentas
            vinculadas.
          </p>
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <Button
              variant="destructive"
              onClick={() => setDeleteDialogOpen(true)}
              disabled={deleteLoading}
            >
              <Trash2 className="size-4" />
              Eliminar mi cuenta
            </Button>
            <DialogContent showCloseButton={!deleteLoading}>
              <DialogHeader>
                <DialogTitle>¿Eliminar tu cuenta?</DialogTitle>
                <DialogDescription>
                  Se borrarán todos tus datos de forma permanente (perfil,
                  sesiones, cuentas vinculadas). Esta acción no se puede
                  deshacer.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setDeleteDialogOpen(false)}
                  disabled={deleteLoading}
                >
                  Cancelar
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => void handleDeleteAccount()}
                  disabled={deleteLoading}
                >
                  {deleteLoading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    "Eliminar"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        {deleteError && (
          <p className="border-t border-destructive/20 px-4 py-2 text-sm text-destructive">
            {deleteError}
          </p>
        )}
      </div>
    </div>
  );
}
