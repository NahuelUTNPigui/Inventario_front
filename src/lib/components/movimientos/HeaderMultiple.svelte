<script>
    import estilos from "$lib/estilos";
    import { getNombreLista, getDateCorrect } from "$lib/genericos/strings";
    let {
        fecha = $bindable(""),
        cliente = $bindable(""),
        clientes = [],
        selectCliente = () => {},
        isAltOn=false
    } = $props();
    let inputRef = $state(null);

    // Se ejecuta apenas el componente se monta y el input está disponible
    $effect(() => {
        if (inputRef) {
            inputRef.focus();
        }
    });

    //atajos
    // Mapa de atajos: letra -> función que hace focus
    const atajos = {
        f: () => console.log("f"),
        c: () => console.log("c"),
    };
    function onKeyDown(e) {
        
        if (e.altKey) {
            const accion = atajos[e.key.toLowerCase()];
            if (accion) {
                e.preventDefault();
                accion();
            }
        }
    }
</script>
<svelte:window onkeydown={onKeyDown} />
<div class="grid grid-cols-2 gap-1 lg:gap-6 mx-1 mb-2">
    <div class="mb-1 lg:mb-0 col-span-2 lg:col-span-1">
        <label for="Fecha" class="label mb-0 pb-0">
            <span
                class="
                    label-text tracking-wide
                    text-md uppercase
                    font-semibold dark:text-gray-400
                    text-gray-500
                    
                "
            >
                <span
                    class={isAltOn
                        ? "underline text-blue-500 dark:text-blue-400 font-bold"
                        : ""}>F</span
                >echa
            </span>
        </label>
        <input
            id="Fecha"
            type="date"
            class={`
                        input input-bordered w-full
                        border border-gray-300 rounded-md
                        focus:outline-none focus:ring-2 
                        focus:ring-gray-500 
                        focus:border-gray-500
                        bg-transparent
                        ${estilos.bgdark2} 
                    `}
            bind:this={inputRef}
            bind:value={fecha}
        />
    </div>
    <div>
        <label for="Cliente" class="label mb-0 pb-0">
            <span
                class="
                    label-text tracking-wide
                    text-md uppercase
                    font-semibold dark:text-gray-400
                    text-gray-500
                    
                "
            >
                <span
                    class={isAltOn
                        ? "underline text-blue-500 dark:text-blue-400 font-bold"
                        : ""}>C</span
                >liente
            </span>
        </label>
        <select
            class="
                    w-full border
                    bg-white dark:bg-slate-900
                    border-gray-300 dark:border-gray-600
                    rounded-md px-3 py-1.5 text-sm
                    focus:outline-none focus:ring-1 focus:ring-gray-700 focus:border-gray-700
                "
            bind:value={cliente}
            onchange={selectCliente}
        >
            {#each clientes as s}
                <option value={s.id}>{s.nombre}</option>
            {/each}
        </select>
    </div>
</div>
