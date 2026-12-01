<script>
    import Plus from "../svg/Plus.svelte";
    import Exportar from "../Exportar.svelte";
    let { buscar = $bindable(""),data=[],filterUpdate=()=>{},nuevo = ()=>{} } = $props();
    function prepararData(item) {
        return {
            CLIENTE:item.nombre,
            STOCK:item.lotes
        };
    }
    let inputRef = $state(null)
    let botonRef = $state(null);
    // Se ejecuta automáticamente cuando el componente se monta
    // y botonRef ya está disponible en el DOM
    $effect(() => {
        if (botonRef) {
            botonRef.focus();
        }
    });
    function handleBuscadorKeydown(event) {
        if (inputRef) {
            // Detectar Ctrl+E o Cmd+E
            if ((event.ctrlKey || event.metaKey) && event.key === "f") {
                event.preventDefault();
                inputRef.focus();
            }
        }
    }
    // Agregar listener al montar
    $effect(() => {
        document.addEventListener('keydown', handleBuscadorKeydown);
        
        return () => {
            document.removeEventListener('keydown', handleBuscadorKeydown);
        };
    });
</script>

<div class="container mx-auto py-1 px-4 max-w-7xl w-full xl:w-3/4">
    <!--Header-->
    <div
        class={`
            rounded-xl p-1 shadow-2xl mb-1
            dark:bg-slate-900 bg-white
            px-6
        `}
    >
        <div
            class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1 mb-2 border-b border-gray-300 dark:border-gray-800"
        >
            <div
                class={`
                    bg-transparent
                    py-2
                `}
            >
                <h1
                    class={`
                        text-3xl font-semibold 
                        dark:text-white text-gray-900
                `}
                >
                    Clientes
                </h1>
            </div>
        </div>
        <!--Filtros-->
        <div
            class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-1 md:p-2 bg-transparent rounded-lg"
        >
            <!-- Input de búsqueda -->
            <div
                class={`
                  flex items-center flex-1
                  shadow-2xl
                  rounded-full p-3
                
                  bg-white dark:bg-gray-900
                  shadow-[0_4px_8px_-2px_rgba(0,0,0,0.2)]
                  dark:shadow-[0_4px_8px_-2px_rgba(255,255,255,0.1)]
                `}
            >
                <input
                    type="text"
                    placeholder="Buscar cliente ..."
                    class={`
                    shadow-2xl
                    dark:placeholder-gray-500 
                    dark:text-gray-100
                    placeholder-gray-600 text-gray-800
                    
                    w-full bg-transparent focus:outline-none
                    border border-transparent
                    
                `}
                    bind:value={buscar}
                    oninput={filterUpdate}
                    bind:this={inputRef}
                />
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="w-5 h-5 text-gray-400 dark:text-gray-500 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103 10.5a7.5 7.5 0 0013.15 6.15z"
                    />
                </svg>
            </div>
            <div class="flex flex-wrap gap-2">
                <button
                    class={`
                        hover:cursor-pointer
                        border rounded-full px-3 py-1 text-md flex items-center gap-1
                        bg-white  border-gray-300  hover:bg-gray-300 dark:bg-transparent 
                        dark:hover:bg-gray-600 dark:border-gray-600 dark:text-white
                    `}
                    onclick={nuevo}
                    bind:this={botonRef}
                >
                    <Plus size="size-4" />
                    Nuevo
                </button>
                <Exportar
                {data}
                    titulo="Clientes Egeo"
                    {prepararData}
                    sheetname="clientes"
                />
            </div>
        </div>
    </div>
</div>
