<script>
    import estilos from "$lib/estilos";
    import Trash from "../svg/Trash.svelte";
    import Undo from "../svg/Undo.svelte";
    import { onMount } from "svelte";
    let {
        movimientosrows = [],
        openDelModal = (_p) => {},
        openDetalleDelModal = (_p) => {},
    } = $props();
    let grupos = $derived.by(() => {
        let hashgrupos = {};
        let resultado = [];

        for (let i = 0; i < movimientosrows.length; i++) {
            let fila = movimientosrows[i];
            if (hashgrupos[fila.movimiento]) {
                hashgrupos[fila.movimiento].detalles.push(fila);
            } else {
                hashgrupos[fila.movimiento] = {
                    ...fila.expand.movimiento,
                    detalles: [fila],
                };
            }
        }

        Object.values(hashgrupos).forEach((valor) => resultado.push(valor));
        return resultado;
    });
    let abiertos = $state({});

    function toggle(id) {
        abiertos[id] = !abiertos[id];
    }
    onMount(() => (abiertos = {}));
    let pyfila = "py-1";
</script>

<div
    class="custom-scrollbar rounded-xl border border-slate-200 dark:border-slate-800"
>
    <table class="table w-full bg-white dark:bg-slate-900 rounded-none">
        <thead class={`${estilos.tableheader} sticky top-0 z-5 shadow-sm`}>
            <tr>
                <th class={estilos.tableth}>
                    <div class="uppercase">Remito</div>
                </th>
                <th class={estilos.tableth}>
                    <div class="uppercase">Fecha</div>
                </th>
                <th class={estilos.tableth}>
                    <div class="uppercase">Tipo</div>
                </th>
                <th class="text-base px-1 text-center uppercase">Acciones</th>
            </tr>
        </thead>

        <tbody>
            {#each grupos as t (t.id)}
                <tr
                    class="cursor-pointer border-b border-slate-200 dark:border-slate-800
                           transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60
                           {abiertos[t.id]
                        ? 'bg-slate-100 dark:bg-slate-800/60'
                        : ''}"
                    onclick={() => toggle(t.id)}
                    onkeydown={(e) => {
                        if (
                            e.target === e.currentTarget &&
                            (e.key === "Enter" || e.key === " ")
                        ) {
                            e.preventDefault();
                            toggle(t.id);
                        }
                    }}
                    tabindex="0"
                    aria-expanded={!!abiertos[t.id]}
                >
                    <!-- Remito -->
                    <td class="px-4 py-2.5">
                        <div class="flex items-center gap-2">
                            <svg
                                class="size-4 shrink-0 text-slate-400 transition-transform duration-200
                                       {abiertos[t.id]
                                    ? 'rotate-90 text-red-500'
                                    : ''}"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    fill-rule="evenodd"
                                    clip-rule="evenodd"
                                    d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.17 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z"
                                />
                            </svg>
                            {#if t.remito}
                                <span class="font-medium">{t.remito}</span>
                            {:else}
                                <span class="text-slate-400">—</span>
                            {/if}
                            <span
                                class="hidden ml-1 rounded-full bg-slate-200 dark:bg-slate-700 px-2 py-0.5 text-xs text-slate-600 dark:text-slate-300"
                            >
                                {t.detalles.length}
                            </span>
                        </div>
                    </td>

                    <!-- Fecha -->
                    <td
                        class="px-4 py-2.5 tabular-nums text-slate-600 dark:text-slate-300"
                    >
                        {new Date(t.fecha).toLocaleDateString()}
                    </td>

                    <!-- Tipo (badge) -->
                    <td class="px-4 py-2.5">
                        {#if t.ingreso == 0}
                            <span
                                class="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                            >
                                <span
                                    class="size-1.5 rounded-full bg-emerald-500"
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
                    </td>

                    <!-- Acciones -->
                    <td class="px-1 py-2.5">
                        <div class="flex items-center justify-center gap-2">
                            <button
                                title="Quitar movimiento"
                                class="hover:cursor-pointer rounded-md p-1 transition hover:bg-slate-200 dark:hover:bg-slate-700"
                                onclick={(e) => {
                                    e.stopPropagation();
                                    openDelModal(t.id);
                                }}
                            >
                                <Trash size="size-5" />
                            </button>
                        </div>
                    </td>
                </tr>

                {#if abiertos[t.id]}
                    <tr class="border-b border-slate-200 dark:border-slate-800">
                        <td colspan="4" class="p-0">
                            <div
                                class="mx-4 my-3 ml-8 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700/60
                                        border-l-2 border-l-red-700 bg-slate-50 dark:bg-slate-800/40"
                            >
                                <table class="w-full table-fixed text-sm">
                                    <thead>
                                        <tr
                                            class="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400"
                                        >
                                            <th
                                                class="w-[40%] px-4 py-2 font-medium"
                                            >
                                                Producto
                                            </th>
                                            <th
                                                class="w-[25%] px-4 py-2 font-medium"
                                            >
                                                Cantidad/Pendiente
                                            </th>
                                            <th
                                                class="w-[25%] px-4 py-2 font-medium"
                                            >
                                                Lote
                                            </th>
                                            <th class="w-[10%] px-2 py-2"></th>
                                        </tr>
                                    </thead>
                                    <tbody
                                        class="divide-y divide-slate-200 dark:divide-slate-700/60"
                                    >
                                        {#each t.detalles as d (d.id)}
                                            <tr
                                                class="transition-colors hover:bg-slate-100 dark:hover:bg-slate-700/30"
                                            >
                                                <td
                                                    class="px-4 py-2 font-medium"
                                                >
                                                    {d.expand.producto.nombre}
                                                </td>

                                                <td class="px-4 py-2">
                                                    <div
                                                        class="flex items-center gap-2"
                                                    >
                                                        {d.cantidad}/{d.pendiente}
                                                    </div>
                                                </td>

                                                <td class="px-4 py-2">
                                                    {#if d.expand?.lote?.lote}
                                                        <span
                                                            class="rounded bg-slate-200 dark:bg-slate-700 px-2 py-0.5 font-mono text-xs"
                                                        >
                                                            {d.expand.lote.lote}
                                                        </span>
                                                    {:else}
                                                        <span
                                                            class="text-slate-400"
                                                        >
                                                            —
                                                        </span>
                                                    {/if}
                                                </td>

                                                <td class="px-2 py-2">
                                                    <div
                                                        class="flex items-center justify-end gap-1"
                                                    >
                                                        <button
                                                            title="Deshacer"
                                                            class="hover:cursor-pointer rounded-md p-1 transition hover:bg-slate-200 dark:hover:bg-slate-600"
                                                            onclick={() =>
                                                                openDetalleDelModal(
                                                                    d.id,
                                                                )}
                                                        >
                                                            <Undo
                                                                size="size-5"
                                                            />
                                                        </button>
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
