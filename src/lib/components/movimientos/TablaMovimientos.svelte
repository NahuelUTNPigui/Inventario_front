<script>
    import estilos from "$lib/estilos";
    import Paginacion from "../Paginacion.svelte";
    import Eye from "../svg/Eye.svelte";
    import Trash from "../svg/Trash.svelte";
    import Pencil from "../svg/Pencil.svelte";
    import Plus from "../svg/Plus.svelte";
    import { shorterWord } from "$lib/genericos/strings";
    import Egreso from "../svg/Egreso.svelte";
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

    function onChangePageSize() {
        paginaActual = 1;
    }

    let paginaActual = $state(1);

    let paginaAnterior = $derived(paginaActual - 1);

    let rows = $derived(
        movimientosrows.slice(
            paginaAnterior * pageSize,
            paginaActual * pageSize,
        ),
    );
    $effect(()=>console.log(rows))
    
    let grupos = $derived.by(() => {
        let hashgrupos = {};
        let resultado = [];

        for (let i = 0; i < rows.length; i++) {
            let fila = rows[i];
            let filahash = fila.remito.length>0?fila.remito:fila.movimiento+fila.movimiento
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
        resultado = resultado.sort((a,b)=>new Date(a.fecha)>new Date(b.fecha)?-1:1)
        //console.log(resultado)
        return resultado;
    });
    let count = $derived(movimientosrows.length);

    let totalPaginas = $derived(Math.ceil(count / pageSize));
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

<div class="max-h-[600px] overflow-y-auto custom-scrollbar rounded-xl border border-slate-200 dark:border-slate-800">
    <table class="table w-full bg-white dark:bg-slate-900 rounded-none">
        <thead class={`${estilos.tableheader} sticky top-0 z-5 shadow-sm`}>
            <tr>
                <th class={estilos.tableth}><div class="uppercase">Remito</div></th>
                
                <th class={estilos.tableth}><div class="uppercase">Fecha</div></th>
                <th class={estilos.tableth}><div class="uppercase">Tipo</div></th>
                <th class="text-base px-1 text-center uppercase">Acciones</th>
            </tr>
        </thead>

        <tbody>
            {#each grupos as t (t.filahash)}
                <tr
                    class="cursor-pointer border-b border-slate-200 dark:border-slate-800
                           transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60
                           {abiertos[t.filahash] ? 'bg-slate-100 dark:bg-slate-800/60' : ''}"
                    onclick={() => toggle(t.filahash)}
                    onkeydown={(e) => {
                        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            toggle(t.id);
                        }
                    }}
                    tabindex="0"
                    aria-expanded={!!abiertos[t.filahash]}
                >
                    <!-- Remito -->
                    <td class="px-4 py-2.5">
                        <div class="flex items-center gap-2">
                            <svg
                                class="size-4 shrink-0 text-slate-400 transition-transform duration-200
                                       {abiertos[t.filahash] ? 'rotate-90 text-red-500' : ''}"
                                viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
                            >
                                <path fill-rule="evenodd" clip-rule="evenodd"
                                    d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.17 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z" />
                            </svg>
                            {#if t.remito}
                                <span class="font-medium">{t.remito}</span>
                            {:else}
                                <span class="text-slate-400">—</span>
                            {/if}
                            <span class="hidden ml-1 rounded-full bg-slate-200 dark:bg-slate-700 px-2 py-0.5 text-xs text-slate-600 dark:text-slate-300">
                                {t.detalles.length}
                            </span>
                        </div>
                    </td>

                    <!-- Fecha -->
                    <td class="px-4 py-2.5 tabular-nums text-slate-600 dark:text-slate-300">
                        {new Date(t.fecha).toLocaleDateString()}
                    </td>

                    <!-- Tipo (badge) -->
                    <td class="px-4 py-2.5">
                        {#if t.ingreso == 0}
                            <span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                <span class="size-1.5 rounded-full bg-emerald-500"></span> Ingreso
                            </span>
                        {:else}
                            <span class="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                                <span class="size-1.5 rounded-full bg-rose-500"></span> Egreso
                            </span>
                        {/if}
                    </td>

                    <!-- Acciones -->
                    <td class="px-1 py-2.5">
                        <div class="flex items-center justify-center gap-2">
                            <button
                                title="Ver"
                                class="hover:cursor-pointer rounded-md p-1 transition hover:bg-slate-200 dark:hover:bg-slate-700"
                                onclick={(e) => { e.stopPropagation(); openViewModal(t.id); }}
                            >
                                <Eye size="size-5" />
                            </button>
                            <button
                                title="Editar"
                                class="hover:cursor-pointer rounded-md p-1 transition hover:bg-slate-200 dark:hover:bg-slate-700"
                                onclick={(e) => { e.stopPropagation(); openEditModal(t.id); }}
                            >
                                <Pencil size="size-5" />
                            </button>
                        </div>
                    </td>
                </tr>


                {#if abiertos[t.filahash]}
                    <tr class="border-b border-slate-200 dark:border-slate-800">
                        <td colspan="4" class="p-0">
                            <div class="mx-4 my-3 ml-8 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700/60
                                        border-l-2 border-l-red-700 bg-slate-50 dark:bg-slate-800/40">
                                <table class="w-full table-fixed text-sm">
                                    <thead>
                                        <tr class="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                            <th class=" px-4 py-2 font-medium">Producto</th>
                                            <th class=" px-4 py-2 font-medium">Cliente</th>
                                            <th class=" px-4 py-2 font-medium">Cantidad/Pendiente</th>
                                            <th class=" px-4 py-2 font-medium">Lote</th>
                                            <th class=" px-2 py-2"></th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-slate-200 dark:divide-slate-700/60">
                                        {#each t.detalles as d (d.id)}
                                            <tr class="transition-colors hover:bg-slate-100 dark:hover:bg-slate-700/30">
                                                <td class="px-4 py-2 font-medium">
                                                    {d.expand.producto.nombre}
                                                </td>
                                                <td class="px-4 py-2 font-medium">
                                                    {d.expand.cliente.nombre}
                                                </td>
                                                <td class="px-4 py-2">
                                                    <div class="flex items-center gap-2">
                                                        {d.cantidad}/{d.pendiente}
                                                    </div>
                                                </td>

                                                <td class="px-4 py-2">
                                                    {#if d.expand?.lote?.lote}
                                                        <span class="rounded bg-slate-200 dark:bg-slate-700 px-2 py-0.5 font-mono text-xs">
                                                            {d.expand.lote.lote}
                                                        </span>
                                                    {:else}
                                                        <span class="text-slate-400">—</span>
                                                    {/if}
                                                </td>

                                                <td class="px-2 py-2">
                                                    <div class="flex items-center justify-end gap-1">
                                                        {#if d.pendiente > 0}
                                                            <button
                                                                title="Registrar egreso"
                                                                class="hover:cursor-pointer rounded-md p-1 transition hover:bg-slate-200 dark:hover:bg-slate-600"
                                                                onclick={() => openEgresoModal(d.id)}
                                                            >
                                                                <Egreso size="size-5" />
                                                            </button>
                                                        {/if}
                                                        {#if enLista(d.id)}
                                                            <button
                                                                title="Deshacer"
                                                                class="hover:cursor-pointer rounded-md p-1 transition hover:bg-slate-200 dark:hover:bg-slate-600"
                                                                onclick={() => confirmUndo(d.id)}
                                                            >
                                                                <Undo size="size-5" />
                                                            </button>
                                                        {/if}
                                                    </div>
                                                </td>
                                            </tr>
                                        {/each}
                                    </tbody>
                                </table>
                            </div>
                        </td>
                    </tr>
                {/if}
            {/each}
        </tbody>
    </table>
</div>


