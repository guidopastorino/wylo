"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  GitBranch,
  Loader2,
  Lock,
  Plus,
  Search,
  Unlock,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetcher } from "@/lib/api";
import { api } from "@/lib/axios";
import { queryKeys } from "@/lib/query";
import { cn } from "@/lib/utils";

type Repo = {
  id: number;
  fullName: string;
  name: string;
  private: boolean;
  description: string | null;
  updatedAt: string | null;
};

type VisibilityFilter = "all" | "public" | "private";

export default function RepositoriesPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [visibilityFilter, setVisibilityFilter] =
    useState<VisibilityFilter>("all");

  const {
    data: repos = [],
    isLoading: reposLoading,
    error: reposError,
  } = useQuery({
    queryKey: queryKeys.github.repos.all,
    queryFn: () =>
      fetcher<{ repos: Repo[] }>("/api/github/repos").then((d) => d.repos),
  });

  const { data: connectedReposRaw } = useQuery({
    queryKey: queryKeys.github.connectedRepos,
    queryFn: () =>
      fetcher<{ connectedRepos?: string[] }>("/api/github/connected-repos"),
    select: (res) => res.connectedRepos ?? [],
  });
  const connectedRepos = Array.isArray(connectedReposRaw)
    ? connectedReposRaw
    : [];

  const toggleMutation = useMutation({
    mutationFn: async ({
      repoFullName,
      isConnected,
    }: {
      repoFullName: string;
      isConnected: boolean;
    }) => {
      if (isConnected) {
        await api.delete(
          `/api/github/connected-repos?repoFullName=${encodeURIComponent(repoFullName)}`,
        );
      } else {
        await api.post("/api/github/connected-repos", { repoFullName });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.github.connectedRepos,
      });
      window.dispatchEvent(new Event("connected-repos-changed"));
    },
  });

  const loading = reposLoading;
  const error = reposError
    ? reposError instanceof Error
      ? reposError.message
      : "Error"
    : null;
  const toggling = toggleMutation.isPending
    ? (toggleMutation.variables?.repoFullName ?? null)
    : null;

  const filteredRepos = useMemo(() => {
    let list = repos;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (r) =>
          r.fullName.toLowerCase().includes(q) ||
          (r.description?.toLowerCase().includes(q) ?? false),
      );
    }
    if (visibilityFilter === "public") list = list.filter((r) => !r.private);
    if (visibilityFilter === "private") list = list.filter((r) => r.private);
    return list;
  }, [repos, searchQuery, visibilityFilter]);

  const toggleConnected = (repoFullName: string) => {
    const isConnected = connectedRepos.includes(repoFullName);
    toggleMutation.mutate({ repoFullName, isConnected });
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive">
        <p className="font-medium">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toggleMutation.isError && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          No se pudo actualizar. Intentá de nuevo.
        </div>
      )}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Repositories</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Conectá los repos que quieras monitorear. El dashboard mostrará
          métricas y actividad solo de estos repos.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar por nombre o descripción..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/30 p-1">
          <button
            type="button"
            onClick={() => setVisibilityFilter("all")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              visibilityFilter === "all"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setVisibilityFilter("public")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              visibilityFilter === "public"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Unlock className="size-3.5" />
            Públicos
          </button>
          <button
            type="button"
            onClick={() => setVisibilityFilter("private")}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              visibilityFilter === "private"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Lock className="size-3.5" />
            Privados
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <p className="text-sm font-medium text-muted-foreground">
            {connectedRepos.length} de {repos.length} conectados
            {filteredRepos.length !== repos.length && (
              <span className="ml-1">· mostrando {filteredRepos.length}</span>
            )}
          </p>
        </div>
        <ul className="divide-y divide-border">
          {repos.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground">
              No se encontraron repos. Verificá que tu cuenta de GitHub tenga
              acceso a repos.
            </li>
          ) : filteredRepos.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground">
              Ningún repo coincide con la búsqueda o el filtro. Probá otros
              términos o mostrá todos.
            </li>
          ) : (
            filteredRepos.map((repo) => {
              const isConnected = connectedRepos.includes(repo.fullName);
              const busy = toggling === repo.fullName;
              return (
                <li
                  key={repo.id}
                  className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <GitBranch className="size-5 shrink-0 text-muted-foreground mt-0.5" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/repositories/${repo.fullName}`}
                          className="min-w-0 truncate font-medium hover:text-primary hover:underline"
                          title={repo.fullName}
                        >
                          {repo.fullName}
                        </Link>
                        {repo.private ? (
                          <span className="shrink-0 rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                            Privado
                          </span>
                        ) : null}
                      </div>
                      {repo.description ? (
                        <p className="line-clamp-2 text-sm text-muted-foreground sm:line-clamp-1">
                          {repo.description}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={isConnected ? "secondary" : "default"}
                    onClick={() => toggleConnected(repo.fullName)}
                    disabled={busy}
                    className={cn(
                      "w-full shrink-0 sm:w-auto",
                      busy && "opacity-50",
                    )}
                  >
                    {isConnected ? (
                      <>
                        <Check className="size-4" />
                        Conectado
                      </>
                    ) : (
                      <>
                        <Plus className="size-4" />
                        Conectar
                      </>
                    )}
                  </Button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
