<script>
    //import lotes from "$lib/genericos/lotes";
    import Cargando from "$lib/components/Cargando.svelte";
    import Navbar from "$lib/components/Navbar.svelte";
    import Buscador from "$lib/components/lotes/Buscador.svelte";
    import TablaLotes from "$lib/components/lotes/TablaLotes.svelte";
    import { createStorageProxy } from "$lib/genericos/localstorage";
    import { goto } from "$app/navigation";
    import Swal from "sweetalert2";
    import { onMount } from "svelte";
    import PocketBase from "pocketbase";
    import ListaLotes from "$lib/components/lotes/ListaLotes.svelte";
    import FilterPill from "$lib/components/FilterPill.svelte";
    import { getNombreFecha, getNombreLista } from "$lib/genericos/strings";
    let ruta = import.meta.env.VITE_RUTA;
    const pb = new PocketBase(ruta);

    let cargado = $state(false);
    let cargadoListas = $state(false);
    //filtros
    let ordenVencimiento = $state(false);
    let agrupado = $state(false);
    let buscar = $state("");
    let cliente = $state("");
    let codigo = $state("");
    let estado = $state("open");
    let fechadesde = $state("");
    let fechahasta = $state("");
    let fechadesdevenc = $state("");
    let fechahastavenc = $state("");
    let remito = $state("");
    let lote = $state("");

    //listas
    let estados = [
        { id: "todos", nombre: "Todos" },
        { id: "open", nombre: "Abierto" },
        { id: "close", nombre: "Cerrado" },
    ];
    let clientes = $state([]);
    let lotes = $state([]);
    let lotesrows = $state();
    let movpendientes = $state({})
    //storage
    let defaultlote = {
        id: "",
        codigo: "",
        cerrado: 0,
        producto: "",
        cantidad: "",
        pendiente: "",
        unidad: "",
        vencimiento: "",
        ingreso: "",
        cierre: "",
        cliente: "",
        remito: "",
        lote: "",
        detallemovimiento:"",
        edit: false,
    };
    let detallelote = $state(defaultlote);
    let storageLote = createStorageProxy("detallelote", defaultlote);
    let defaultFiltros = {
        cliente: "",
        codigo: "",
        estado: "open",
        fechadesde: "",
        fechahasta: "",
        fechadesdevenc: "",
        fechahastavenc: "",
        remito: "",
        lote: "",
    };
    let detalleFiltos = $state(defaultFiltros);
    let storageFiltro = createStorageProxy("lotesFiltros", defaultFiltros);
    //fin storage
    //seleccionados
    let lotesSelect = $state({});
    function clickFila(id) {
        if (lotesSelect[id]) {
            delete lotesSelect[id];
        } else {
            lotesSelect[id] = { id };
        }
    }
    function enFila(id) {
        if (lotesSelect[id]) {
            return true;
        } else {
            return false;
        }
    }
    //fin seleccionados
    function limpiarFiltros() {
        buscar = "";
        cliente = "";
        codigo = "";
        estado = "open";
        fechadesde = "";
        fechahasta = "";
        fechadesdevenc = "";
        fechahastavenc = "";
        remito = "";
        lote = "";
        detalleFiltos = defaultFiltros;
        filterUpdate();
    }
    function filterUpdate() {
        detalleFiltos.cliente = cliente;
        detalleFiltos.codigo = codigo;
        detalleFiltos.estado = estado;
        detalleFiltos.fechadesde = fechadesde;
        detalleFiltos.fechahasta = fechahasta;
        detalleFiltos.fechadesdevenc = fechadesdevenc;
        detalleFiltos.fechahastavenc = fechahastavenc;
        detalleFiltos.remito = remito;
        detalleFiltos.lote = lote;
        storageFiltro.save(detalleFiltos);
        lotesrows = lotes;
        if (buscar != "") {
            lotesrows = lotesrows.filter(
                (t) =>
                    t.expand &&
                    t.expand.producto &&
                    t.expand.producto.nombre
                        .toLocaleLowerCase()
                        .includes(buscar.toLocaleLowerCase()),
            );
        }
        if (codigo != "") {
            lotesrows = lotesrows.filter((l) =>
                l.codigo.toLocaleLowerCase().includes(codigo),
            );
        }
        if (remito != "") {
            lotesrows = lotesrows.filter((l) =>
                l.remito.toLocaleLowerCase().includes(remito),
            );
        }
        if (lote != "") {
            lotesrows = lotesrows.filter((l) =>
                l.lote.toLocaleLowerCase().includes(lote),
            );
        }
        if (cliente != "") {
            lotesrows = lotesrows.filter((lt) => lt.cliente == cliente);
        }

        if (estado != "todos") {
            let filtro_estado = estado == "open" ? 0 : 1;
            lotesrows = lotesrows.filter((l) => l.cerrado == filtro_estado);
        }
        if (fechadesde != "") {
            lotesrows = lotesrows.filter(
                (l) => new Date(l.fechaingreso) >= new Date(fechadesde),
            );
        }
        if (fechahasta != "") {
            lotesrows = lotesrows.filter(
                (l) => new Date(l.fechaingreso) < new Date(fechahasta),
            );
        }
        if (fechadesdevenc != "") {
            lotesrows = lotesrows.filter(
                (l) => new Date(l.fechavencimiento) >= new Date(fechadesdevenc),
            );
        }
        if (fechahastavenc != "") {
            lotesrows = lotesrows.filter(
                (l) => new Date(l.fechavencimiento) < new Date(fechahastavenc),
            );
        }
    }
    function openNew() {
        storageLote.save(defaultlote);
        goto("/lotes/0");
    }
    function openEditModal(p_id) {
        let c_idx = lotes.findIndex((u) => u.id == p_id);
        if (c_idx != -1) {
            let c = lotes[c_idx];
            detallelote = {
                id: c.id,
                codigo: c.codigo,
                cerrado: c.cerrado,
                producto: c.producto,
                cantidad: c.cantidad,
                pendiente: c.pendiente,
                unidad: c.unidad,
                remito: c.remito,
                lote: c.lote,
                cliente: c.expand ? c.expand.producto.cliente : "",
                vencimiento:
                    c.fechavencimiento.length > 0
                        ? c.fechavencimiento.split(" ")[0]
                        : "",
                ingreso:
                    c.fechaingreso.length > 0
                        ? c.fechaingreso.split(" ")[0]
                        : "",
                cierre:
                    c.fechacierre.length > 0 ? c.fechacierre.split(" ")[0] : "",
                detallemovimiento:c.detallemovimiento,
                edit: true,
            };

            storageLote.save(detallelote);
            goto("/lotes/" + c.id);
        }
    }
    function openViewModal(p_id) {
        let c_idx = lotes.findIndex((u) => u.id == p_id);
        if (c_idx != -1) {
            let c = lotes[c_idx];
            detallelote = {
                id: c.id,
                codigo: c.codigo,
                cerrado: c.cerrado,
                producto: c.producto,
                cantidad: c.cantidad,
                pendiente: c.pendiente,
                unidad: c.unidad,
                remito: c.remito,
                lote: c.lote,
                cliente: c.expand ? c.expand.producto.cliente : c.cliente,
                vencimiento:
                    c.fechavencimiento.length > 0
                        ? c.fechavencimiento.split(" ")[0]
                        : "",
                ingreso:
                    c.fechaingreso.length > 0
                        ? c.fechaingreso.split(" ")[0]
                        : "",
                cierre:
                    c.fechacierre.length > 0 ? c.fechacierre.split(" ")[0] : "",
                detallemovimiento:c.detallemovimiento,
                edit: false,
            };
            storageLote.save(detallelote);
            goto("/lotes/" + c.id);
        }
    }
    async function eliminar(p_id) {
        let data = {
            active: false,
        };
        try {
            let recordc = await pb.collection("lotes").update(p_id, data);
            await getData();
            filterUpdate();
            Swal.fire("Éxito eliminar", `Se logró eliminar el lote`, "success");
        } catch (err) {
            console.error(err);
            Swal.fire(
                "Error eliminar",
                `No se logró eliminar el usuario`,
                "error",
            );
        }
    }
    function openDelModal(p_id) {
        Swal.fire({
            title: "Eliminar lote",
            text: "¿Seguro que deseas eliminar el lote?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Si",
            cancelButtonText: "No",
        }).then(async (result) => {
            if (result.value) {
                await eliminar(p_id);
            }
        });
    }
    async function multiEliminar() {
        Object.keys(lotesSelect).forEach(async (itemid) => {
            let data = {
                active: false,
            };
            let datamov = {
                eliminado: true,
            };
            try {
                let detalles = await pb
                    .collection("detallemovimientos")
                    .getFullList({ filter: `lote='${itemid}'` });
                let setMov = new Set();
                for (let i = 0; i < detalles.length; i++) {
                    let fila = detalles[i];
                    setMov.add(fila.movimiento);
                    await pb
                        .collection("detallemovimientos")
                        .update(fila.id, datamov);
                }
                for (const mov of setMov) {
                    await pb.collection("movimientos").update(mov, datamov);
                }
                let recordc = await pb.collection("lotes").update(itemid, data);
            } catch (err) {
                console.error(err);
            }
        });
    }
    function openMultiDel() {
        Swal.fire({
            title: "Eliminar multiples lotes",
            text: "¿Seguro que deseas eliminar los lotes seleccionados?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Si",
            cancelButtonText: "No",
        }).then(async (result) => {
            if (result.value) {
                await multiEliminar();
                cargado = false;
                await getData();
                filterUpdate();

                lotesSelect = {};
                cargado = true;
                Swal.fire(
                    "Operación completada",
                    "Se realizó la eliminación múltiple",
                    "success",
                );
            }
        });
    }
    function reiniciar() {
        ordenVencimiento = false;
        agrupado = false;
        filterUpdate();
    }
    function ordenarPorVencimiento() {
        ordenVencimiento = true;
        agrupado = false;
        filterUpdate();
        lotesrows = lotesrows.filter(
            (item) => item.fechavencimiento.length > 0,
        );

        lotesrows = lotesrows.sort((a, b) => {
            if (
                a.fechavencimiento.length == 0 &&
                b.fechavencimiento.length == 0
            ) {
                return 0;
            } else if (a.fechavencimiento.length == 0) {
                return -1;
            } else if (b.fechavencimiento.length == 0) {
                return 1;
            } else {
                return a.fechavencimiento > b.fechavencimiento ? 1 : -1;
            }
        });
    }
    function agruparPorProductos() {
        agrupado = true;
        ordenVencimiento = false;
        filterUpdate();
        let tablaProductos = {};
        for (let i = 0; i < lotesrows.length; i++) {
            let fila = lotesrows[i];
            if (tablaProductos[fila.producto]) {
                tablaProductos[fila.producto].cantidad += fila.cantidad;
                tablaProductos[fila.producto].pendiente += fila.pendiente;
            } else {
                tablaProductos[fila.producto] = {
                    codigo: "",
                    id: fila.id,
                    cantidad: fila.cantidad,
                    pendiente: fila.pendiente,
                    expand: fila.expand,
                    cerrado: "",
                    fechavencimiento: "",
                    fechaingreso: "",
                    remito: "",
                    lote: "",
                };
            }
        }
        lotesrows = [];
        Object.values(tablaProductos).forEach((item) => {
            lotesrows.push(item);
        });
    }
    function reiniciarStocks() {
        agrupado = false;
        ordenVencimiento = false;
        filterUpdate();
    }
    async function getPendientes() {
        const recordsm = await pb.collection("detallemovimientos").getFullList({
            expand: "movimiento,producto",
            filter: `movimiento.active = true && eliminado=false && pendiente > 0 && movimiento.ingreso = 1`,
            sort: "-movimiento.fecha",
        });
        movpendientes = {}
        for(let i = 0;i<recordsm.length;i++){
            let fila = recordsm[i]
            if(movpendientes[fila.lote]){
                movpendientes[fila.lote].detalles.push(fila)
            }
            else{
                movpendientes[fila.lote]={
                    detalles:[fila]
                }
            }
        }
    }
    async function getData() {
        await getPendientes()
        const recordsl = await pb.collection("lotes").getFullList({
            filter: `active = true`,
            expand: "producto,unidad",
            sort: "-fechaingreso",
        });

        lotes = recordsl.map((c) => ({ ...c }));
        
        cargado = true;

    }
    async function getListas() {
        clientes = [];
        const recordsc = await pb.collection("clientes").getFullList({
            filter: "active = true",
            sort: "nombre",
        });
        cargadoListas = true;
        clientes = [{ id: "", nombre: "Todos" }].concat(
            recordsc.map((c) => ({ ...c })),
        );
    }
    onMount(async () => {
        detalleFiltos = storageFiltro.load();
        cliente = detalleFiltos.cliente;
        codigo = detalleFiltos.codigo;
        estado = detalleFiltos.estado;
        fechadesde = detalleFiltos.fechadesde;
        fechahasta = detalleFiltos.fechahasta;
        fechadesdevenc = detalleFiltos.fechadesdevenc;
        fechahastavenc = detalleFiltos.fechahastavenc;
        remito = detalleFiltos.remito;
        lote = detalleFiltos.lote;
        await getData();
        await getListas();
        filterUpdate();
    });
    let nombrecliente = $derived(
        cliente == "" ? "" : getNombreLista(cliente, clientes),
    );
    let nombrefechadesde = $derived(getNombreFecha(fechadesde));
    let nombrefechahasta = $derived(getNombreFecha(fechahasta));
    let nombrefechadesdevenc = $derived(getNombreFecha(fechadesdevenc));
    let nombrefechahastavenc = $derived(getNombreFecha(fechahastavenc));
    let nombreestado = $derived(
        estado == "" ? "" : getNombreLista(estado, estados),
    );
</script>

<Navbar>
    {#if cargadoListas}
        <Buscador
            bind:buscar
            {filterUpdate}
            {limpiarFiltros}
            nuevo={openNew}
            bind:cliente
            bind:codigo
            bind:estado
            bind:fechadesde
            bind:fechahasta
            bind:remito
            bind:lote
            bind:fechadesdevenc
            bind:fechahastavenc
            {clientes}
            {estados}
            data={lotesrows}
        />
        <div class={`container mx-auto py-1 w-full `}>
            <div
                class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1 my-2"
            >
                <FilterPill etiqueta="Estado:" valor={nombreestado} />
                <FilterPill etiqueta="Fecha desde :" valor={nombrefechadesde} />
                <FilterPill etiqueta="Fecha hasta :" valor={nombrefechahasta} />
                <FilterPill
                    etiqueta="Fecha desde venc : "
                    valor={nombrefechadesdevenc}
                />
                <FilterPill
                    etiqueta="Fecha hasta venc :"
                    valor={nombrefechahastavenc}
                />
                <FilterPill etiqueta="Cliente:" valor={nombrecliente} />
                <FilterPill etiqueta="Remito:" valor={remito} />
                <FilterPill etiqueta="Código:" valor={codigo} />
                <FilterPill etiqueta="Lote:" valor={lote} />
            </div>
        </div>
    {/if}

    <div class={`container mx-auto py-1  w-full `}>
        <div class="flex flex-wrap gap-2 justify-end">
            {#if !ordenVencimiento}
                <button
                    class={`
                        hover:cursor-pointer
                        border rounded-full px-3 py-1 text-md flex items-center gap-1
                        bg-white  border-gray-300  hover:bg-gray-300 dark:bg-transparent 
                        dark:hover:bg-gray-600 dark:border-gray-600 dark:text-white
                    `}
                    onclick={ordenarPorVencimiento}
                >
                    Ordenar por vencimiento
                </button>
            {:else}
                <button
                    class={`
                        hover:cursor-pointer
                        border rounded-full px-3 py-1 text-md flex items-center gap-1
                        bg-white  border-gray-300  hover:bg-gray-300 dark:bg-transparent 
                        dark:hover:bg-gray-600 dark:border-gray-600 dark:text-white
                    `}
                    onclick={reiniciar}
                >
                    Reiniciar orden
                </button>
            {/if}
            {#if !agrupado}
                <button
                    class={`
                        hover:cursor-pointer
                        border rounded-full px-3 py-1 text-md flex items-center gap-1
                        bg-white  border-gray-300  hover:bg-gray-300 dark:bg-transparent 
                        dark:hover:bg-gray-600 dark:border-gray-600 dark:text-white
                    `}
                    onclick={agruparPorProductos}
                >
                    Agrupar por producto
                </button>
            {:else}
                <button
                    class={`
                        hover:cursor-pointer
                        border rounded-full px-3 py-1 text-md flex items-center gap-1
                        bg-white  border-gray-300  hover:bg-gray-300 dark:bg-transparent 
                        dark:hover:bg-gray-600 dark:border-gray-600 dark:text-white
                    `}
                    onclick={reiniciarStocks}
                >
                    Reiniciar grupos
                </button>
            {/if}
            {#if Object.entries(lotesSelect).length > 0}
                <button
                    onclick={openMultiDel}
                    class="hover:cursor-pointer mt-2 px-10 py-2 bg-[#A94442] text-white font-medium rounded-full shadow-sm hover:bg-red-800 transition-colors text-base"
                >
                    Eliminar ({Object.entries(lotesSelect).length})
                </button>
            {/if}
        </div>
    </div>
    {#if cargado}
        <!--Tabla-->
        <div
            class={`
                hidden w-full  xl:grid
                mx-auto py-0 my-0 px-4
            `}
        >
            <div
                class={`
                    py-0 my-0
                    overflow-hidden rounded-xl
                    border border-gray-300 dark:border-gray-700
                `}
            >
                <TablaLotes
                    {lotesrows}
                    {openDelModal}
                    {openViewModal}
                    {openEditModal}
                    {clickFila}
                    {enFila}
                />
            </div>
        </div>
        <div
            class={`
            xl:hidden
            w-full grid grid-cols-1
            mx-auto py-3 px-4 max-w-7xl
        `}
        >
            <ListaLotes
                {lotesrows}
                {openDelModal}
                {openViewModal}
                {openEditModal}
                {clickFila}
                {enFila}
            />
        </div>
    {:else}
        <div
            class={`
            
            w-full grid grid-cols-1
            mx-auto py-3 px-4 max-w-7xl
        `}
        >
            <Cargando />
        </div>
    {/if}
</Navbar>
