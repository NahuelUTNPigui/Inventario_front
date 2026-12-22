<script>
    import estilos from "$lib/estilos";
    import tipomovimiento from "$lib/genericos/tipomovimiento";
    let {
        observacion = $bindable(""),
        remito = $bindable(""),
        ingreso = $bindable(0),
        cerrarLotes = $bindable(false),
        onInputRemito = () => {},
        movimientosrows = [],
        procesar = () => {},
        onChangeCierre = () => {},
    } = $props();
</script>

<div class="grid grid-cols-2 gap-1 lg:gap-6 mx-1 mb-2">
    <div class="mb-1 lg:mb-0 col-span-2 lg:col-span-1">
        <label for="tipo" class="label mb-0 pb-0">
            <span
                class="
                    label-text tracking-wide
                    text-md uppercase
                    font-semibold dark:text-gray-400
                    text-gray-500
                "
            >
                Tipo movimiento
            </span>
        </label>
        <br />
        <select
            class="
                w-full border
                bg-white dark:bg-slate-900
                border-gray-300 dark:border-gray-600
                rounded-md px-3 py-1.5 text-sm
                focus:outline-none focus:ring-1 focus:ring-gray-700 focus:border-gray-700
                "
            bind:value={ingreso}
        >
            {#each tipomovimiento as s}
                <option value={s.id}>{s.nombre}</option>
            {/each}
        </select>
    </div>
    <div class="mb-1 lg:mb-0 col-span-2 lg:col-span-1">
        <label for="remito" class="label mb-0 pb-0">
            <span
                class="
                    label-text tracking-wide
                    text-md uppercase
                    font-semibold dark:text-gray-400
                    text-gray-500
                "
            >
                Remito
            </span>
        </label>
        <label class="input-group">
            <input
                id="remito"
                type="text"
                class={`input input-bordered w-full ${estilos.bgdark}`}
                oninput={onInputRemito}
                bind:value={remito}
            />
        </label>
    </div>
    <div class="mb-1 lg:mb-0 col-span-2 lg:col-span-1">
        <label for="observacion" class="label mb-0 pb-0">
            <span
                class="
                    label-text tracking-wide
                    text-md uppercase
                    font-semibold dark:text-gray-400
                    text-gray-500
                "
            >
                Observacion
            </span>
        </label>
        <label class="input-group">
            <input
                id="observacion"
                type="text"
                class={`input input-bordered w-full ${estilos.bgdark}`}
                bind:value={observacion}
            />
        </label>
    </div>

    <div class="mb-1 lg:mb-0 col-span-2 lg:col-span-1 mt-4">
        <button
            onclick={procesar}
            class="
                cursor-pointer w-full
                dark:bg-red-900 dark:hover:bg-red-800
                bg-red-900 hover:bg-red-800
                text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200
            "
            disabled={movimientosrows.length == 0}
        >
            Procesar
        </button>
    </div>
    <div class="mb-1 lg:mb-0 col-span-2 lg:col-span-1">
        <div class="mb-1 lg:mb-0 col-span-1 lg:col-span-2">
            <label class="label">
                <input
                    type="checkbox"
                    bind:checked={cerrarLotes}
                    class="checkbox"
                    onchange={onChangeCierre}
                />
                Cerrar lotes
            </label>
        </div>
    </div>
</div>
