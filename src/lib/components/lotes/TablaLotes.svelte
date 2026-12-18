<script>
    import estilos from "$lib/estilos";
    import Paginacion from "../Paginacion.svelte";
    import Eye from "../svg/Eye.svelte";
    import Trash from "../svg/Trash.svelte";
    import Pencil from "../svg/Pencil.svelte";
    import Plus from "../svg/Plus.svelte";
    import { getNombreLista, maxString, shorterWord } from "$lib/genericos/strings";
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
        movpendientes={},
        todos = $bindable(false),
        pageSize = $bindable(15),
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
</script>

<div class="max-h-[600px] overflow-y-auto custom-scrollbar">
    <table
        class="table table-lg w-full bg-white dark:bg-slate-900 rounded-none"
    >
        <thead class={`${estilos.tableheader}  sticky top-0 z-5 shadow-sm`}>
            <tr
                ><th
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
                <tr>
                    <td class={`hidden text-base mx-1 px-4 ${pyfila}`}>
                        <input
                            type="checkbox"
                            class="checkbox border-red-900 dark:border-red-400"
                            onclick={() => clickFila(t.id)}
                            value={enFila(t.id)}
                        />
                    </td>
                    <td class={`text-base mx-1 px-4 ${pyfila}`}>
                        {t.cerrado == 1 ? "🔴" : ""}
                        {`${shorterWord(
                            t.expand ? t.expand.producto.codigo : "",
                            30,
                        )}`}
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
                        {`${maxString(t.lote,15)}`}
                    </td>
                    <td
                        class={`text-base   px-1 ${pyfila}`}
                    >
                        <div
                            class="flex items-center justify-center gap-2"
                        >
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
