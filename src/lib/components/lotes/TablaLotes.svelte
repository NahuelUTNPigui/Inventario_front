<script>
    import estilos from "$lib/estilos";
    import Paginacion from "../Paginacion.svelte";
    import Eye from "../svg/Eye.svelte";
    import Trash from "../svg/Trash.svelte";
    import Pencil from "../svg/Pencil.svelte";
    import Plus from "../svg/Plus.svelte";
    import Egreso from "../svg/Egreso.svelte";
    import Undo from "../svg/Undo.svelte";
    import {
        getNombreLista,
        maxString,
        shorterWord,
    } from "$lib/genericos/strings";
    import estadoslote from "$lib/genericos/estadoslote";
    import { onMount } from "svelte";
    let {
        lotesrows = [],
        selecthash = {},
        openViewModal = (_p) => {},
        openEditModal = (_p) => {},
        openDelModal = (_p) => {},
        clickTodos = () => {},
        clickFila = (id) => {},
        enFila = (id) => {},
        movpendientes = {},
        todos = $bindable(false),
        pageSize = $bindable(15),
        openEgresoModal = (_d_id,_t_id) => {},
        listaUndo = [],
    } = $props();

    function onChangePageSize() {
        paginaActual = 1;
    }

    let paginaActual = $state(1);

    let paginaAnterior = $derived(paginaActual - 1);

    let rows = $derived(
        lotesrows.slice(paginaAnterior * pageSize, paginaActual * pageSize),
    );

    let count = $derived(lotesrows.length);

    let totalPaginas = $derived(Math.ceil(count / pageSize));
    let pyfila = "py-1";
    //Toggle
    let abiertos = $state({});

    function toggle(id) {
        abiertos[id] = !abiertos[id];
    }
    onMount(() => (abiertos = {}));
    
    function enLista(iddeta) {
        let idx = listaUndo.findIndex((d) => d.iddetalle == iddeta);
        return idx != -1;
    }
</script>

<div class="max-h-[600px] overflow-y-auto custom-scrollbar">
    <table
        class="table table-lg w-full bg-white dark:bg-slate-900 rounded-none"
    >
        <thead class={`${estilos.tableheader}  sticky top-0 z-5 shadow-sm`}>
            <tr>
                <th
                    class={`
                        hidden
                        ${estilos.tableth}   
                    `}
                >
                    <div class="flex flex-row justify-between uppercase"></div>
                </th>
                <th
                    class={`
                        ${estilos.tableth}   
                    `}
                >
                    <div class="flex flex-row justify-between uppercase">
                        Código producto
                    </div>
                </th>
                <th
                    colspan="2"
                    class={`
                        ${estilos.tableth}   
                    `}
                >
                    <div class="flex flex-row justify-between uppercase">
                        Producto
                    </div>
                </th>
                <th
                    class={`
                        ${estilos.tableth}   
                    `}
                >
                    <div class="flex flex-col justify-between uppercase">
                        <span>Cantidad /</span>
                        <span>Pendiente</span>
                    </div>
                </th>
                <th
                    class={`
                        ${estilos.tableth}   
                    `}
                >
                    <div class="flex flex-row justify-between uppercase">
                        Unidad
                    </div>
                </th>
                <th
                    class={`
                        hidden
                        ${estilos.tableth}   
                    `}
                >
                    <div class="flex flex-row justify-between uppercase">
                        Estado
                    </div>
                </th>
                <th
                    class={`
                        ${estilos.tableth}   
                    `}
                >
                    <div class="flex flex-row justify-between uppercase">
                        Vencimiento
                    </div>
                </th>
                <th
                    class={`
                        ${estilos.tableth}   
                    `}
                >
                    <div class="flex flex-row justify-between uppercase">
                        Ingreso
                    </div>
                </th>
                <th
                    class={`
                        hidden
                        ${estilos.tableth}   
                    `}
                >
                    <div class="flex flex-row justify-between uppercase">
                        Remito
                    </div>
                </th>
                <th
                    class={`
                        ${estilos.tableth}   
                    `}
                >
                    <div class="flex flex-row justify-between uppercase">
                        Lote
                    </div>
                </th>
                <th class="text-base mx-1 px-1 text-center uppercase">
                    Acciones
                </th>
            </tr>
        </thead>
        <tbody>
            {#each rows as t}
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
                    <td class={`text-base mx-1 px-4 ${pyfila}`}>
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
                            {t.cerrado == 1 ? "🔴" : ""}
                            {`${shorterWord(
                                t.expand ? t.expand.producto.codigo : "",
                                30,
                            )}`}
                        </div>
                    </td>
                    <td colspan="2" class={`text-base mx-1 px-4 ${pyfila}`}>
                        {`${shorterWord(
                            t.expand ? t.expand.producto.nombre : "",
                            30,
                        )}`}
                    </td>
                    <td class={`text-base mx-1 px-4 ${pyfila}`}>
                        {t.cantidad} / {t.pendiente}
                    </td>
                    <td class={`text-base mx-1 px-4 ${pyfila}`}>
                        {`${t.expand ? t.expand.unidad.nombre : ""}`}
                    </td>
                    <td class={`hidden text-base mx-1 px-4 ${pyfila}`}>
                        {`${getNombreLista(t.cerrado, estadoslote)}`}
                    </td>
                    <td class={`text-base mx-1 px-4 ${pyfila}`}>
                        {`${
                            t.fechavencimiento.length > 0
                                ? new Date(
                                      t.fechavencimiento,
                                  ).toLocaleDateString()
                                : ""
                        }`}
                    </td>
                    <td class={`text-base mx-1 px-4 ${pyfila}`}>
                        {`${
                            t.fechaingreso.length > 0
                                ? new Date(t.fechaingreso).toLocaleDateString()
                                : ""
                        }`}
                    </td>
                    <td class={`hidden text-base mx-1 px-4 ${pyfila}`}>
                        {`${maxString(t.remito)}`}
                    </td>
                    <td class={`text-base mx-1 px-4 ${pyfila}`}>
                        {`${maxString(t.lote, 15)}`}
                    </td>
                    <td class={`text-base   px-1 ${pyfila}`}>
                        <div class="flex items-center justify-center gap-2">
                            <button
                                onclick={() => openViewModal(t.id)}
                                class="hover:cursor-pointer hover:scale-105"
                            >
                                <Eye size="size-6" />
                            </button>
                            <button
                                onclick={() => openEditModal(t.id)}
                                class="hover:cursor-pointer hover:scale-105"
                            >
                                <Pencil size="size-6" />
                            </button>
                            <button
                                onclick={() => openDelModal(t.id)}
                                class="hidden hover:cursor-pointer hover:scale-105"
                            >
                                <Trash size="size-6" />
                            </button>
                        </div>
                    </td>
                </tr>
                {#if t.pendientes.length > 0 && abiertos[t.id]}
                    <tr class="border-b border-slate-200 dark:border-slate-800">
                        <td colspan="8" class="p-0">
                            <div
                                class="mx-4 my-3 ml-8 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700/60
                                        border-l-2 border-l-red-700 bg-slate-50 dark:bg-slate-800/40"
                            >
                                <table class="w-full table-fixed text-sm">
                                    <thead>
                                        <tr
                                            class="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400"
                                        >
                                            <th class=" px-4 py-2 font-medium">
                                                Fecha
                                            </th>
                                            <th class=" px-4 py-2 font-medium">
                                                Cantidad/Pendiente
                                            </th>
                                            <th class=" px-2 py-2"></th>
                                        </tr>
                                    </thead>
                                    <tbody
                                        class="divide-y divide-slate-200 dark:divide-slate-700/60"
                                    >
                                        {#each t.pendientes as d (d.id)}
                                            <tr
                                                class="transition-colors hover:bg-slate-100 dark:hover:bg-slate-700/30"
                                            >
                                                <td
                                                    class="px-4 py-2 font-medium"
                                                >
                                                    {new Date(d.expand.movimiento.fecha).toLocaleDateString()}
                                                </td>
                                                <td class="px-4 py-2">
                                                    <div
                                                        class="flex items-center gap-2"
                                                    >
                                                        {d.cantidad}/{d.pendiente}
                                                    </div>
                                                </td>

                                                <td class="px-2 py-2">
                                                    <div
                                                        class="flex items-center justify-end gap-1"
                                                    >
                                                        {#if d.pendiente > 0}
                                                            <button
                                                                title="Registrar egreso"
                                                                class="hover:cursor-pointer rounded-md p-1 transition hover:bg-slate-200 dark:hover:bg-slate-600"
                                                                onclick={() =>
                                                                    openEgresoModal(
                                                                        d.id,
                                                                        t.id
                                                                    )}
                                                            >
                                                                <Egreso
                                                                    size="size-5"
                                                                />
                                                            </button>
                                                        {/if}
                                                        {#if enLista(d.id)}
                                                            <button
                                                                title="Deshacer"
                                                                class="hover:cursor-pointer rounded-md p-1 transition hover:bg-slate-200 dark:hover:bg-slate-600"
                                                                onclick={() =>
                                                                    confirmUndo(
                                                                        d.id,
                                                                    )}
                                                            >
                                                                <Undo
                                                                    size="size-5"
                                                                />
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
<Paginacion
    rows={lotesrows}
    bind:paginaActual
    bind:pageSize
    {totalPaginas}
    {onChangePageSize}
/>
