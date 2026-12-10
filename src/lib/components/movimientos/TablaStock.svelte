<script>
    import estilos from "$lib/estilos";


    import { getNombreLista, maxString, shorterWord } from "$lib/genericos/strings";
    import estadoslote from "$lib/genericos/estadoslote";
    let {
        lotesrows = [],

    } = $props();


    
    let pyfila = "py-1";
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
                
            </tr>
        </thead>
        <tbody>
            {#each lotesrows as t}
                <tr>
                    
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
                </tr>
            {/each}
        </tbody>
    </table>
</div>
