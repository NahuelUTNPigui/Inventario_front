<script>
    import estilos from "$lib/estilos";
    import Paginacion from "../Paginacion.svelte";
    import Eye from "../svg/Eye.svelte";
    import Trash from "../svg/Trash.svelte";
    import Pencil from "../svg/Pencil.svelte";
    import Plus from "../svg/Plus.svelte";
    import Egreso from "../svg/Egreso.svelte";
    import { shorterWord } from "$lib/genericos/strings";
    import Undo from "../svg/Undo.svelte";
    import { onMount } from "svelte";
    let {
        movimientosrows = [],
        selecthash = {},
        openViewModal = (_p) => {},
        openEditModal = (_p) => {},
        openDelModal = (_p) => {},
        openEgresoModal = (_p) => {},
        confirmUndo = (_p) => {},
        clickTodos = () => {},
        clickFila = (id) => {},
        todos = $bindable(false),
        pageSize = $bindable(15),
        listaUndo = [],
    } = $props();
    let grupos = $derived.by(() => {
        let hashgrupos = {};
        let resultado = [];

        for (let i = 0; i < movimientosrows.length; i++) {
            let fila = movimientosrows[i];
            let fecha = fila.expand.movimiento.fecha
            let filahash = fila.remito.length>0?fila.remito+fecha:fila.movimiento+fila.movimiento
            if (hashgrupos[filahash]) {
                hashgrupos[filahash].detalles.push(fila);
            } else {
                hashgrupos[filahash] = {
                    filahash,

                    ...fila.expand.movimiento,
                    remito:fila.remito,
                    detalles: [fila],
                };
            }
        }

        Object.values(hashgrupos).forEach((valor) => resultado.push(valor));
        //console.log(resultado)
        //console.log(hashgrupos)
        return resultado;
    });
    let pyfila = "py-1";
    function enLista(iddeta) {
        let idx = listaUndo.findIndex((d) => d.iddetalle == iddeta);
        return idx != -1;
    }
    let abiertos = $state({});

    function toggle(id) {
        abiertos[id] = !abiertos[id];
    }
    onMount(() => (abiertos = {}));
</script>

<!-- Cards -->
<!-- Cards Agrupadas -->
<div class="flex flex-col gap-3">
    {#each grupos as grupo (grupo.filahash)}
        <!-- Header del Grupo (Clickable) -->
        <button
            class="
                rounded-xl border p-4 transition-all cursor-pointer select-none
                border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900
                hover:bg-gray-50 dark:hover:bg-slate-800/50
                {abiertos[grupo.filahash]
                ? 'bg-gray-50 dark:bg-slate-800/50 shadow-sm'
                : ''}
            "
            onclick={() => toggle(grupo.filahash)}
            onkeydown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle(grupo.filahash);
                }
            }}
            aria-expanded={!!abiertos[grupo.filahash]}
            aria-label="card"
            
        >
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-3 flex-1 min-w-0">
                    <!-- Icono Flecha -->
                    <svg
                        class="size-5 shrink-0 text-slate-400 transition-transform duration-200
                               {abiertos[grupo.filahash]
                            ? 'rotate-90 text-red-500'
                            : ''}"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                    >
                        <path
                            fill-rule="evenodd"
                            clip-rule="evenodd"
                            d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.17 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z"
                        />
                    </svg>

                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2">
                            <p
                                class="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate"
                            >
                                Remito: {grupo.remito || "—"}
                            </p>
                            <span
                                class="hidden sm:inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-600 dark:text-slate-400"
                            >
                                {grupo.detalles.length} items
                            </span>
                        </div>
                        <p
                            class="text-xs text-gray-500 dark:text-gray-400 mt-0.5"
                        >
                            {new Date(grupo.fecha).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                <!-- Badge Tipo -->
                <div class="shrink-0 ml-2">
                    {#if grupo.ingreso == 0}
                        <span
                            class="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                        >
                            <span class="size-1.5 rounded-full bg-emerald-500"
                            ></span> Ingreso
                        </span>
                    {:else}
                        <span
                            class="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                        >
                            <span class="size-1.5 rounded-full bg-rose-500"
                            ></span> Egreso
                        </span>
                    {/if}
                </div>
            </div>
        </button>

        <!-- Detalles Desplegables -->
        {#if abiertos[grupo.filahash]}
            <div class="ml-2 mr-2 -mt-2 mb-2 space-y-2 animate-fadeIn">
                {#each grupo.detalles as t (t.id)}
                    <div
                        class="
                            rounded-lg border p-3 transition-all
                            border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900
                            border-l-4 border-l-red-700 shadow-sm
                        "
                    >
                        <!-- Cabecera Detalle -->
                        <div
                            class="flex items-start justify-between gap-3 mb-2"
                        >
                            <div class="flex-1 min-w-0">
                                <p
                                    class="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate"
                                >
                                    {t.expand.producto.nombre}
                                </p>
                                {#if t.expand?.lote?.codigo}
                                    <p
                                        class="text-xs text-gray-500 dark:text-gray-400 mt-0.5"
                                    >
                                        Lote: <span
                                            class="rounded bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 font-mono"
                                        >
                                            {t.expand.lote.codigo}
                                        </span>
                                    </p>
                                {/if}
                            </div>

                            <!-- Acciones Detalle -->
                            <div class="flex items-center gap-1 shrink-0">
                                {#if t.pendiente > 0}
                                    <button
                                        onclick={(e) => {
                                            e.stopPropagation();
                                            openEgresoModal(t.id);
                                        }}
                                        class="hover:cursor-pointer hover:scale-105 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                                        title="Registrar egreso"
                                    >
                                        <Egreso size="size-5" />
                                    </button>
                                {/if}
                                {#if t.pendienteViejo > 0}
                                    <button
                                        onclick={(e) => {
                                            e.stopPropagation();
                                            confirmUndo(t.id);
                                        }}
                                        class="hover:cursor-pointer hover:scale-105 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                                        title="Deshacer"
                                    >
                                        <Undo size="size-5" />
                                    </button>
                                {/if}
                                <button
                                    onclick={(e) => {
                                        e.stopPropagation();
                                        openViewModal(t.movimiento);
                                    }}
                                    class="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hover:cursor-pointer hover:scale-105"
                                    title="Ver"
                                >
                                    <Eye size="size-5" />
                                </button>
                                <button
                                    onclick={(e) => {
                                        e.stopPropagation();
                                        openEditModal(t.movimiento);
                                    }}
                                    class="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hover:cursor-pointer hover:scale-105"
                                    title="Editar"
                                >
                                    <Pencil size="size-5" />
                                </button>
                            </div>
                        </div>

                        <!-- Grid Datos Compacto -->
                        <div
                            class="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs"
                        >
                            <div>
                                <span class="text-gray-500 dark:text-gray-400">
                                    Fecha:
                                </span>
                                <span
                                    class="ml-1 text-gray-900 dark:text-gray-100 font-medium"
                                >
                                    {t.expand.movimiento
                                        ? new Date(
                                              t.expand.movimiento.fecha,
                                          ).toLocaleDateString()
                                        : ""}
                                </span>
                            </div>
                            <div>
                                <span class="text-gray-500 dark:text-gray-400">
                                    Cantidad:
                                </span>
                                <span class="ml-1 font-medium">
                                    {t.cantidad || ""}
                                </span>
                            </div>
                            <div>
                                <span class="text-gray-500 dark:text-gray-400">
                                    Pendiente:
                                </span>
                                <span class="ml-1 font-medium">
                                    {t.pendiente || ""}
                                </span>
                            </div>
                            <div>
                                <span class="text-gray-500 dark:text-gray-400">
                                    Stock:
                                </span>
                                <span class="ml-1 font-medium">
                                    {t.expand?.lote?.codigo || ""}
                                </span>
                            </div>
                        </div>
                    </div>
                {/each}
            </div>
        {/if}
    {/each}
</div>
<!-- 
<div class="flex flex-col gap-3">
    {#each movimientosrows as t}
        <div
            class="
                rounded-xl border p-4 transition-all
                border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900
            "
        >
            
            <div class="flex items-start justify-between gap-3 mb-3">
                <div class="flex items-center gap-3 flex-1 min-w-0">
                    <div class="flex-1 min-w-0">
                        <p
                            class="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate"
                        >
                            <span class="font-normal">Producto:</span>
                            {t.expand.producto.nombre}
                        </p>
                    </div>
                </div>

            
                <div class="flex items-center gap-2 shrink-0">
                    {#if t.pendiente > 0}
                        <button
                            onclick={() => openEgresoModal(t.id)}
                            class="hover:cursor-pointer hover:scale-105"
                        >
                            <Egreso size="size-6" />
                        </button>
                    {/if}
                    {#if t.pendienteViejo > 0}
                        <button
                            onclick={() => confirmUndo(t.id)}
                            class="hover:cursor-pointer hover:scale-105"
                        >
                            <Undo size="size-6" />
                        </button>
                    {/if}
                    <button
                        onclick={() => openViewModal(t.movimiento)}
                        class="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hover:cursor-pointer hover:scale-105"
                    >
                        <Eye size="size-5" />
                    </button>
                    <button
                        onclick={() => openEditModal(t.movimiento)}
                        class="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hover:cursor-pointer hover:scale-105"
                    >
                        <Pencil size="size-5" />
                    </button>
                </div>
            </div>

            
            <div class="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <div>
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                        Fecha
                    </span>
                    <p class="text-gray-900 dark:text-gray-100 font-medium">
                        {`${t.expand.movimiento ? new Date(t.expand.movimiento.fecha).toLocaleDateString() : ""}`}
                    </p>
                </div>
                <div>
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                        Cantidad
                    </span>
                    <p class="font-medium">
                        {t.cantidad || ""}
                    </p>
                </div>
                <div>
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                        Pendiente
                    </span>
                    <p class="font-medium">
                        {t.pendiente || ""}
                    </p>
                </div>
                <div>
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                        Tipo
                    </span>
                    <p class="font-medium">
                        {`${t.expand.movimiento.ingreso == 0 ? "Ingreso" : "Egreso"}`}
                    </p>
                </div>
                <div>
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                        Remito
                    </span>
                    <p class="font-medium">
                        {t.remito || ""}
                    </p>
                </div>
                <div>
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                        Stock
                    </span>
                    <p class="font-medium">
                        {t.expand?.lote?.codigo || ""}
                    </p>
                </div>
            </div>
        </div>
    {/each}
</div>
-->

<style>
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(-5px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    .animate-fadeIn {
        animation: fadeIn 0.2s ease-out forwards;
    }
</style>
