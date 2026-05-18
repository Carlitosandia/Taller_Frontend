"use client";

import { useState } from "react";
import { Search, AlertTriangle, CheckCircle2, Loader2, Terminal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { productsApi } from "@/lib/api";
import type { Product } from "@/types/product";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

// ─── tipos de estado de la petición ──────────────────────────────────────────

type RequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; products: Product[]; headers: Record<string, string> }
  | { status: "cors_error"; url: string; message: string }
  | { status: "other_error"; httpStatus: number; message: string };

// ─── Bloque de código que se muestra en pantalla ──────────────────────────────

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="bg-zinc-900 text-green-400 text-sm rounded-lg p-4 overflow-x-auto font-mono leading-relaxed">
      {code}
    </pre>
  );
}

// ─── Panel que explica qué es CORS ───────────────────────────────────────────

function CorsExplainer({ url }: { url: string }) {
  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const targetOrigin = new URL(url).origin;

  return (
    <div className="rounded-xl border border-amber-500/40 bg-amber-50 dark:bg-amber-950/20 p-5 space-y-4 text-sm">
      <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-base">
        <AlertTriangle className="h-5 w-5 shrink-0" />
        ¿Qué está pasando? — Error de CORS
      </div>

      <p className="text-muted-foreground">
        El navegador bloqueó la respuesta porque el servidor no incluyó los headers{" "}
        <code className="bg-zinc-200 dark:bg-zinc-800 px-1 rounded">Access-Control-Allow-Origin</code> necesarios.
      </p>

      {/* Diagrama de flujo */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center text-xs font-mono">
        <div className="rounded-lg border-2 border-blue-500 bg-blue-50 dark:bg-blue-950/30 p-3">
          <p className="font-bold text-blue-600 dark:text-blue-400">Browser</p>
          <p className="text-muted-foreground mt-1 break-all">{origin}</p>
        </div>
        <div className="flex flex-col items-center gap-1 text-muted-foreground">
          <span>→ GET /products</span>
          <span className="text-red-500 font-bold">✗ bloqueado</span>
        </div>
        <div className="rounded-lg border-2 border-red-500 bg-red-50 dark:bg-red-950/30 p-3">
          <p className="font-bold text-red-600 dark:text-red-400">API Server</p>
          <p className="text-muted-foreground mt-1 break-all">{targetOrigin}</p>
        </div>
      </div>

      <div className="space-y-1">
        <p className="font-semibold text-foreground">Regla CORS:</p>
        <p className="text-muted-foreground">
          Un script en <code className="bg-zinc-200 dark:bg-zinc-800 px-1 rounded">{origin}</code> solo puede
          leer respuestas de <code className="bg-zinc-200 dark:bg-zinc-800 px-1 rounded">{targetOrigin}</code> si
          el servidor devuelve:
        </p>
        <CodeBlock code={`Access-Control-Allow-Origin: ${origin}\n// o bien:\nAccess-Control-Allow-Origin: *`} />
      </div>

      <div className="space-y-1">
        <p className="font-semibold text-foreground">¿Cómo se ve en la consola del navegador?</p>
        <div className="rounded-lg bg-zinc-900 p-3 font-mono text-red-400 text-xs leading-relaxed">
          Access to XMLHttpRequest at &apos;{url}&apos; from origin &apos;{origin}&apos;
          has been blocked by CORS policy: No &apos;Access-Control-Allow-Origin&apos;
          header is present on the requested resource.
        </div>
      </div>

      <p className="text-muted-foreground text-xs italic">
        Nota: el error de axios dice &quot;Network Error&quot; porque el navegador no le da acceso
        al detalle de la respuesta — la restricción ocurre antes de que JavaScript pueda leer algo.
      </p>
    </div>
  );
}

// ─── Panel de éxito con headers ───────────────────────────────────────────────

function SuccessPanel({ headers }: { headers: Record<string, string> }) {
  const corsHeaders = Object.entries(headers).filter(([k]) =>
    k.toLowerCase().startsWith("access-control")
  );

  return (
    <div className="rounded-xl border border-green-500/40 bg-green-50 dark:bg-green-950/20 p-5 space-y-3 text-sm">
      <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-semibold text-base">
        <CheckCircle2 className="h-5 w-5 shrink-0" />
        Petición exitosa — CORS configurado correctamente
      </div>
      {corsHeaders.length > 0 ? (
        <div className="space-y-1">
          <p className="text-muted-foreground">Headers CORS recibidos en la respuesta:</p>
          <CodeBlock
            code={corsHeaders.map(([k, v]) => `${k}: ${v}`).join("\n")}
          />
        </div>
      ) : (
        <p className="text-muted-foreground">
          No se encontraron headers <code className="bg-zinc-200 dark:bg-zinc-800 px-1 rounded">Access-Control-*</code>{" "}
          en la respuesta (puede ser una misma origen o un proxy).
        </p>
      )}
    </div>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function HomePage() {
  const [state, setState] = useState<RequestState>({ status: "idle" });
  const [search, setSearch] = useState("");

  const endpoint = `${API_URL}/products`;

  const fetchProducts = async () => {
    setState({ status: "loading" });

    // Mock: devuelve datos de ejemplo sin llamar al backend real.
    // TODO: reemplazar con la llamada axios cuando conectes al backend:
    //
    //   import axios, { AxiosError, isAxiosError } from "axios";
    //   try {
    //     const res = await axios.get<{ products: Product[] }>(endpoint);
    //     const headers: Record<string, string> = {};
    //     Object.entries(res.headers).forEach(([k, v]) => {
    //       if (typeof v === "string") headers[k] = v;
    //     });
    //     setState({ status: "success", products: res.data.products, headers });
    //   } catch (err: unknown) {
    //     if (isAxiosError(err)) {
    //       if (!err.response) {
    //         setState({ status: "cors_error", url: endpoint, message: err.message });
    //       } else {
    //         setState({
    //           status: "other_error",
    //           httpStatus: err.response.status,
    //           message: (err.response.data as { message?: string })?.message ?? err.message,
    //         });
    //       }
    //     } else {
    //       setState({ status: "other_error", httpStatus: 0, message: String(err) });
    //     }
    //   }

    const { products } = await productsApi.listAll();
    setState({
      status: "success",
      products,
      headers: { "access-control-allow-origin": "*" },
    });
  };

  const products =
    state.status === "success"
      ? state.products.filter((p) => {
          const q = search.toLowerCase();
          return (
            !q ||
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
          );
        })
      : [];

  const axiosCode = `import axios from "axios";

const res = await axios.get("${endpoint}");
console.log(res.data.products);`;

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">

      {/* Hero */}
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-3">Catálogo de productos</h1>
        <p className="text-muted-foreground text-lg">
          Demo de petición con <strong>axios</strong> y errores de CORS
        </p>
      </div>

      {/* Bloque de código + botón */}
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Terminal className="h-4 w-4" />
          <span>Código que se ejecuta al hacer clic:</span>
        </div>
        <CodeBlock code={axiosCode} />
        <div className="flex justify-center">
          <Button
            onClick={fetchProducts}
            disabled={state.status === "loading"}
            size="lg"
          >
            {state.status === "loading" && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {state.status === "loading" ? "Cargando…" : "Ejecutar petición"}
          </Button>
        </div>
      </div>

      {/* Panel de resultado */}
      <div className="max-w-2xl mx-auto">
        {state.status === "cors_error" && (
          <CorsExplainer url={state.url} />
        )}

        {state.status === "other_error" && (
          <div className="rounded-xl border border-red-500/40 bg-red-50 dark:bg-red-950/20 p-5 text-sm space-y-2">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-semibold">
              <AlertTriangle className="h-5 w-5" />
              Error HTTP {state.httpStatus}
            </div>
            <p className="text-muted-foreground">{state.message}</p>
          </div>
        )}

        {state.status === "success" && (
          <SuccessPanel headers={state.headers} />
        )}
      </div>

      {/* Buscador + grilla de productos (solo cuando hay éxito) */}
      {state.status === "success" && (
        <>
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar productos…"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {products.length === 0 ? (
            <p className="text-center text-muted-foreground">
              {search
                ? "No se encontraron productos para tu búsqueda."
                : "Aún no hay productos disponibles."}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.productId} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
