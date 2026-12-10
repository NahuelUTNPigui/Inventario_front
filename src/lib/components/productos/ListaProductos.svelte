<script>
    import estilos from "$lib/estilos";
    import Paginacion from "../Paginacion.svelte";
    import Eye from "../svg/Eye.svelte";
    import Trash from "../svg/Trash.svelte";
    import Pencil from "../svg/Pencil.svelte";
    import Plus from "../svg/Plus.svelte";
    import { shorterWord } from "$lib/genericos/strings";
    let {
        productosrows = [],
        selecthash = {},
        openViewModal = (_p) => {},
        openEditModal = (_p) => {},
        openDelModal = (_p) => {},
        clickTodos = () => {},
        clickFila = (id) => {},
        todos = $bindable(false),
        pageSize = $bindable(15),
        concliente = true,
    } = $props();

    let pyfila = "py-1";
</script>

<!-- Cards -->
<div class="flex flex-col gap-3">
    {#each productosrows as t}
        <div
            class="
                rounded-xl border p-4 transition-all
                border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900
            "
        >
            <!-- Cabecera con acciones y nombre -->
            <div class="flex items-center justify-between gap-3 mb-3">
                <!-- Nombre a la izquierda -->
                <div class="flex items-center gap-3 flex-1 min-w-0">
                    <div class="flex-1 min-w-0">
                        <p
                            class="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate"
                        >
                            {shorterWord(t.nombre, 30)}
                        </p>
                    </div>
                </div>

                <!-- Acciones a la derecha -->
                <div class="flex items-end gap-2 shrink-0">
                    <button
                        onclick={() => openViewModal(t.id)}
                        class="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hover:cursor-pointer hover:scale-105"
                    >
                        <Eye size="size-5" />
                    </button>
                    <button
                        onclick={() => openEditModal(t.id)}
                        class="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hover:cursor-pointer hover:scale-105"
                    >
                        <Pencil size="size-5" />
                    </button>
                    <button
                        onclick={() => openDelModal(t.id)}
                        class="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hover:cursor-pointer hover:scale-105"
                    >
                        <Trash size="size-5" />
                    </button>
                </div>
            </div>

            <!-- Grid de datos -->
            <div
                class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-sm"
            >
                <div>
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                        Código
                    </span>
                    <br />
                    <p
                        class="text-gray-900 dark:text-gray-100 font-medium truncate"
                    >
                        {t.codigo ?? "-"}
                    </p>
                </div>
                {#if concliente}
                    <div>
                        <span class="text-xs text-gray-500 dark:text-gray-400">
                            Cliente
                        </span>
                        <p
                            class="text-gray-900 dark:text-gray-100 font-medium truncate"
                        >
                            {t.expand?.cliente?.nombre || "Generico"}
                        </p>
                    </div>
                {/if}
            </div>
        </div>
    {/each}
</div>
