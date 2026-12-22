<script>
    import Navbar from "$lib/components/Navbar.svelte";

    import DetalleMultiple from "$lib/components/movimientos/DetalleMultiple.svelte";
    import { page } from "$app/state";
    import { createStorageProxy } from "$lib/genericos/localstorage";
    import { onMount } from "svelte";
    import { goto } from "$app/navigation";
    import PocketBase from "pocketbase";
    import TablaStock from "$lib/components/movimientos/TablaStock.svelte";
    import {
        makecodigo,
        makeid,
        makenumber,
        randomString,
    } from "$lib/genericos/strings";
    import Swal from "sweetalert2";
    import NuevoProducto from "$lib/components/NuevoProducto.svelte";
    import estilos from "$lib/estilos";
    import HeaderMultiple from "$lib/components/movimientos/HeaderMultiple.svelte";
    import MovMultiple from "$lib/components/movimientos/MovMultiple.svelte";
    import NuevoLoteMultiple from "$lib/components/movimientos/NuevoLoteMultiple.svelte";
    import StockMultiple from "$lib/components/movimientos/StockMultiple.svelte";
    import DetallesMultiples from "$lib/components/movimientos/DetallesMultiples.svelte";
    import tipomovimiento from "$lib/genericos/tipomovimiento";

    let ruta = import.meta.env.VITE_RUTA;
    const pb = new PocketBase(ruta);

    //Size
    let innerWidth = $state(0);
    let innerHeight = $state(0);
    let esCelu = $derived(innerWidth <= 1250);
    //Storage
    let defaultcierre = {
        cerrarLotes: false,
    };
    let detallecierre = $state(defaultcierre);
    let storagecierre = createStorageProxy("detallecierre", defaultcierre);
    //fin storage

    //TAb
    let tab = $state("prod");
    let opciones = [
        //{ id: "grupo", nombre: "Grupos" },
        { id: "prod", nombre: "Productos" },
        { id: "lote", nombre: "Stock" },
        { id: "movi", nombre: "Movimientos" },
        { id: "stock", nombre: "Nuevo stock" },
    ];
    //listas
    let clientes = $state([]);
    let productos = $state([]);
    let productosrows = $state([]);
    let grupos = $state([]);
    let unidades = $state([]);
    let stock = $state([]);
    let stocksnuevos = $state([]);
    let stockrows = $state([]);
    let movimientosrows = $state([]);
    let devoluciones = $state([]);

    //ids
    let idlote = $state("");
    let idproducto = $state("");
    let idgrupo = $state("");
    let cliente = $state("");
    //codigos
    let codigolote = $state("");
    let codigoproducto = $state("");
    let codigogrupo = $state("");
    //nombres
    let nombreproducto = $state("");
    let nombregrupo = $state("");
    //unidad
    let unidad = $state("");
    let unidadnombre = $state("");
    //fecha vencimiento
    let fechavencimiento = $state("");
    //Cantidad lote
    let cantidadlote = $state(0);
    let pendientelote = $state(0);

    let cantidadlotenegativa = $derived(cantidadlote < 0);
    //lote individuaal
    let producto = $state("");
    let remito = $state("");
    let lote = $state("");
    let codigostock = $state("");
    let selectedLote = $state("");
    let siguiente = $state("");
    //Feedback
    let malverificadogrupo = $state(false);
    let malverificadoproducto = $state(false);
    let malverificadolote = $state(false);
    let verificadogrupo = $state(false);
    let verificadoproducto = $state(false);
    let verificadolote = $state(false);
    let procesando = $state(false);
    //Data
    let id = $state("");
    let codigo = $state("");
    let cerrarLotes = $state(false);
    let observacion = $state("");
    let fecha = $state("");
    let oldfecha = $state("");
    let ingreso = $state(0);
    let oldingreso = $state(0);
    let cargado = $state(false);
    let remitoMov = $state("");
    // movimiento
    let movimientoregister = $state({});
    //productos
    //nuevo producto
    let nombre = $state("");
    let codigoprod = $state("");
    function nuevoProducto() {
        nombre = "";

        codigoprod = makecodigo("prod");
        movimientoMultipleProducto.showModal();
    }
    function cerrarProducto() {
        nombre = "";

        codigoprod = "";
        movimientoMultipleProducto.close();
    }
    async function guardarProducto() {
        if (nombre.length == "") {
            return;
        }
        let data = {
            active: true,
            nombre,
            cliente,
            codigo: codigoprod,
        };
        try {
            let recordc = await pb.collection("productos").create(data);
            Swal.fire(
                "Éxito guardar",
                `Se logró registar el producto`,
                "success",
            );
            await getProductos();
            selectCliente();
            cerrarProducto();
        } catch (err) {
            Swal.fire(
                "Error guardar",
                `No se logró registar el producto`,
                "error",
            );
        }
    }
    let detalles = $state([]);
    async function getProductos() {
        productos = await pb.collection("productos").getFullList({
            filter: `active = true`,
        });
    }
    async function getStocks() {
        let records = await pb.collection("lotes").getFullList({
            expand: "producto",
            filter: `active = true && cerrado = 0`,
        });
        stock = records.map((s) => ({ ...s, nuevo: false }));
    }
    async function getData() {
        await getStocks();
        unidades = await pb.collection("unidades").getFullList({
            filter: `active = true`,
        });
        const recordsc = await pb
            .collection("clientes")
            .getFullList({ filter: "active = true" });
        clientes = recordsc
            .map((c) => ({ ...c }))
            .sort((a, b) =>
                a.nombre.toLocaleLowerCase() < b.nombre.toLocaleLowerCase()
                    ? -1
                    : 1,
            );
        await getProductos();
        detalles = [];
        codigo = makecodigo("mov", 3, true);

        cargado = true;
    }
    function selectCliente() {
        productosrows = productos.filter((p) => p.cliente == cliente);
        productosrows = productosrows.sort((a, b) =>
            a.nombre.toLocaleLowerCase() < b.nombre.toLocaleLowerCase()
                ? -1
                : 1,
        );
        stockrows = stock.filter((s) => s.cliente == cliente);
    }
    function onInputRemito() {
        remito = remitoMov;
    }
    onMount(async () => {
        detallecierre = storagecierre.load();
        cerrarLotes = detallecierre.cerrarLotes;
        await getData();
    });
    function esNuevoMovimiento() {
        if (fecha != oldfecha || ingreso != oldingreso) {
            return true;
        }
        return false;
    }
    //procesar lotes
    function seleccionarProductoParaLote(p_cantidad) {
        if(fecha ==""){
            Swal.fire("Error fecha", "Debe seleccionar una fecha", "error");
            return
        }
        if (unidad == "") {
            Swal.fire("Error producto", "Debe seleccionar una unidad", "error");
            return;
        }
        if (cliente == "") {
            Swal.fire("Error cliente", "Debe seleccionar un cliente", "error");
            return;
        }
        if (p_cantidad < 0) {
            Swal.fire(
                "Cantidad negativa",
                "La cantidad no puede ser negativa",
                "error",
            );
            return;
        }
        if (producto != "") {
            let idx_prod = productos.findIndex((g) => g.id == producto);
            if (idx_prod != -1) {
                let p = productos[idx_prod];
                nombreproducto = p.nombre;
                let idmove = "nuevo-" + makeid();
                let iddeta = "nuevo-" + makeid();
                let idlote = "nuevo-" + makeid();
                let cantidadxgrupo = p_cantidad;
                let codigo = makecodigo(nombreproducto, 3, true);

                if (esNuevoMovimiento()) {
                    let filamovimiento = {
                        id: idmove,
                        fecha,
                        observacion,
                        ingreso,
                        codigo,
                        remito,
                        nuevo: true,
                    };
                    oldfecha = fecha;
                    oldingreso = ingreso;
                    movimientoregister = { ...filamovimiento };
                }
                let filastock = {
                    id: idlote,
                    fechavencimiento:
                        fechavencimiento.length > 0
                            ? fechavencimiento + " 03:00:00"
                            : "",
                    fechaingreso: fecha + " 03:00:00",
                    unidad,
                    producto,
                    codigo: codigolote,
                    cantidad: p_cantidad,
                    cerrado: 0,
                    destinatario: "",
                    remito,
                    lote,
                    cliente,
                    nombredestinatario: "",
                    fechacierre: "",
                    detallemovimiento: iddeta,
                    pendiente: 0,
                    nuevo: true,
                    expand: {
                        producto: {
                            id: producto,
                            codigo: p.codigo,
                            nombre: nombreproducto,
                        },
                        unidad: {
                            id: unidad,
                            nombre: unidadnombre,
                        },
                    },
                };
                let filadetalle = {
                    id: iddeta,
                    movimiento: movimientoregister.id,
                    cantidad: p_cantidad,
                    unidad,
                    producto,

                    lote: idlote,
                    cliente,
                    historial: 0,
                    remito,
                    pendiente: 0,
                    primero: true,
                    siguiente: "",
                    pendienteViejo: 0,
                    ingreso,
                    expand: {
                        movimiento: { ...movimientoregister },
                        lote: { ...filastock },
                        producto: {
                            id: producto,
                            nombre: nombreproducto,
                        },
                    },
                };

                movimientosrows.push(filadetalle);
                stock.push(filastock);
                stocksnuevos.push(filastock);
                stockrows = stock.filter((s) => s.cliente == cliente);
            }
        }
    }
    function seleccionarLoteMovimiento(
        p_cantidad,
        p_pendiente = 0,
        p_devolucion = 0,
    ) {
        if (cliente == "") {
            Swal.fire("Error cliente", "Debe seleccionar un cliente", "error");
            return;
        }
        if (p_cantidad < 0) {
            Swal.fire(
                "Cantidad negativa",
                "La cantidad no puede ser negativa",
                "error",
            );
            return;
        }
        if (p_devolucion < 0) {
            Swal.fire(
                "Devoución negativa",
                "La devolución no puede ser negativa",
                "error",
            );
            return;
        }
        if (p_pendiente < 0) {
            Swal.fire(
                "Pendiente negativo",
                "El pendiente no puede ser negativo",
                "error",
            );
            return;
        }
        if(fecha ==""){
            Swal.fire("Error fecha", "Debe seleccionar una fecha", "error");
            return
        }
        if (selectedLote != "") {
            let idx_lote = stock.findIndex((s) => s.id == selectedLote);

            if (idx_lote != -1) {
                let filastock = stock[idx_lote];
                let cantidadxgrupo = p_cantidad;
                let pendientedetalle = p_pendiente;
                //siguiente = filastock.detallemovimiento;
                let p = productos.find((pro) => pro.id == filastock.producto);
                if (!p) {
                    return;
                }
                nombreproducto = p.nombre;
                unidad = filastock.unidad;
                cantidadlote = filastock.cantidad;
                pendientelote = filastock.pendiente;
                idlote = filastock.id;
                idproducto = p.id;
                fechavencimiento = filastock.fechavencimiento;
                let idx_unidad = unidades.findIndex((u) => (u.id = unidad));

                if (idx_unidad != -1) {
                    unidadnombre = unidades[idx_unidad].nombre;
                }
                let factoringreso = ingreso == 0 ? 1 : -1;
                stock[idx_lote].cantidad +=
                    factoringreso * p_cantidad + p_devolucion;
                stock[idx_lote].pendiente += p_pendiente;

                let codigo = makecodigo(nombreproducto, 3, true);
                let idmove = "nuevo-" + makeid();
                let iddeta = "nuevo-" + makeid();
                let iddev = "nuevo-" + makeid();
                if (esNuevoMovimiento()) {
                    let filamovimiento = {
                        id: idmove,
                        fecha: fecha,
                        observacion,
                        ingreso,
                        codigo,
                        remito,
                        nuevo: true,
                    };
                    oldfecha = fecha;
                    oldingreso = ingreso;
                    movimientoregister = { ...filamovimiento };
                }
                let filadetalle = {
                    id: iddeta,
                    movimiento: movimientoregister.id,
                    cantidad: p_cantidad,
                    unidad,
                    producto: idproducto,

                    lote: idlote,
                    cliente,
                    historial: cantidadlote,
                    remito,
                    pendiente: p_pendiente,
                    primero: false,
                    //siguiente: filastock.detallemovimiento,
                    pendienteViejo: 0,
                    ingreso,
                    expand: {
                        movimiento: { ...movimientoregister },
                        lote: { ...filastock },
                        producto: {
                            id: producto,
                            nombre: nombreproducto,
                        },
                    },
                };
                movimientosrows.push(filadetalle);
                if (p_devolucion > 0) {
                    let filamovimientodev = {
                        id: idmove + "devolucion",
                        fecha,
                        observacion: "",
                        cliente: "",
                        ingreso: 0,
                        codigo: "devolucion - " + codigo,
                        remito: remito + " - devolucion",
                        nuevo: true,
                    };
                    let filadevolucion = {
                        id: iddeta + "devolucion",
                        movimiento: idmove + "devolucion",
                        cantidad: p_devolucion,
                        unidad,
                        producto: idproducto,

                        lote: idlote,
                        cliente,
                        historial: cantidadlote - p_cantidad,
                        remito: remito + " - devolucion",
                        pendiente: 0,
                        primero: false,
                        devolucion: true,
                        //siguiente: iddeta,
                        pendienteViejo: 0,
                        expand: {
                            movimiento: { ...filamovimientodev },
                            lote: { ...filastock },
                            producto: {
                                id: producto,
                                nombre: nombreproducto,
                            },
                        },
                    };
                    movimientosrows.push(filadevolucion);
                }

                stockrows = stock.filter((s) => s.cliente == cliente);
                let idx_lote_nuevo = stocksnuevos.findIndex(
                    (s) => s.id == selectedLote,
                );
                if (idx_lote_nuevo != -1) {
                    stocksnuevos[idx_lote_nuevo].cantidad +=
                        factoringreso * p_cantidad + p_devolucion;
                    stocksnuevos[idx_lote_nuevo].pendiente += p_pendiente;
                }
            }
        }
    }
    //Deberia quitar los movimientos asociados pero me parece raro
    function quitarLote(p_id) {
        let idx_lote = stocksnuevos.findIndex((s) => s.id == p_id);
        if (idx_lote != -1) {
            movimientosrows = movimientosrows.filter((m) => m.lote == p_id);
            stocksnuevos = stocksnuevos.filter((s) => s.id == p_id);
            stock = stock.filter((s) => s.id == p_id);
            stockrows = stock.filter((s) => s.cliente == cliente);
        }
    }

    //Si es primero debería quitar el lote asociado si el detalle es primero
    // Si es el último detalle del lote quitar el lote
    function quitarDetalle(d_id) {
        let idx_deta = movimientosrows.findIndex((d) => d.id == d_id);
        if (idx_deta != -1) {
            let deta = movimientosrows[idx_deta];
            movimientosrows = movimientosrows.filter((d) => d.id != d_id);
            let detas_stock = movimientosrows.filter(
                (d) => d.lote == deta.lote,
            );

            if (detas_stock.length == 0) {
                //limpiar stock
                stocksnuevos = stocksnuevos.filter((s) => s.id != deta.lote);
                stock = stock.filter((s) => s.id == deta.lote);
                stockrows = stock.filter((s) => s.cliente == cliente);
            } else {
                let idx_deta_lote = stock.findIndex((s) => s.id == deta.lote);
                let stock_afectado = stock[idx_deta_lote];
                let ingreso_deta = deta.ingreso;
                let antiingreso = ingreso_deta == 0 ? -1 : 1;
                let cantidadstock_afectado = stock_afectado.cantidad;
                let pendientestock_afectado = stock_afectado.pendiente;
                let nuevacantidad =
                    cantidadstock_afectado + antiingreso * deta.cantidad;
                let nuevopendiente =
                    pendientestock_afectado - antiingreso * deta.pendiente;
                stock[idx_deta_lote].cantidad = nuevacantidad;
                stock[idx_deta_lote].pendiente = nuevopendiente;
                let idx_deta_nuevolote = stocksnuevos.findIndex(
                    (s) => s.id == deta.lote,
                );
                if (idx_deta_nuevolote != -1) {
                    stocksnuevos[idx_deta_nuevolote].cantidad = nuevacantidad;
                    stocksnuevos[idx_deta_nuevolote].pendiente = nuevopendiente;
                }
                stockrows = stock.filter((s) => s.cliente == cliente);
            }
        }
    }
    async function procesar() {
        //Diccionario de ids
        let tablalotes = {};
        let tabladetalles = {};
        let tablamovimientos = {};

        //movimientos =
        for (let i = 0; i < movimientosrows.length; i++) {
            let fila = movimientosrows[i];
            if (tablamovimientos[fila.movimiento]) {
                tablamovimientos[fila.movimiento].detalles.push(fila);
            } else {
                tablamovimientos[fila.movimiento] = {
                    movimiento: {
                        ...fila.expand.movimiento,
                    },

                    detalles: [fila],
                };
            }
        }
        let movimientos = [];
        Object.values(tablamovimientos).forEach((mov) => movimientos.push(mov));

        let errores = [];
        let pb_movs = [];
        let pb_detas = [];
        let pb_lotes = [];

        for (let i = 0; i < movimientos.length; i++) {
            let fila = movimientos[i];
            let filamov = fila.movimiento;
            let factoringreso = fila.ingreso == 0 ? 1 : -1;
            let factorantingreso = fila.ingreso == 0 ? -1 : 1;
            let datamov = {
                active: true,
                fecha: filamov.fecha + " 03:00:00",
                observacion: filamov.observacion,
                ingreso: filamov.ingreso,
                codigo: filamov.codigo,
                precargado: false,
                remito: filamov.remito,
            };
            try {
                let recordmov = await pb
                    .collection("movimientos")
                    .create(datamov);
                //let recordmov = {
                //    id: "inventado_" + i,
                //    ...datamov,
                //};
                //pb_movs.push(recordmov)
                for (let j = 0; j < fila.detalles.length; j++) {
                    let filadeta = fila.detalles[j];
                    let idlote = filadeta.lote;
                    let cantidadlote = 0;
                    let pendientelote = 0;
                    let nuevoid = filadeta.lote;
                    let siguiente = "";
                    let primero = false;

                    let nuevolote = idlote.includes("nuevo");
                    if (nuevolote) {
                        if (tablalotes[filadeta.lote]) {
                            idlote = tablalotes[filadeta.lote].idlote;
                            //siguiente = tablalotes[filadeta.lote].siguiente;
                            cantidadlote =
                                tablalotes[filadeta.lote].cantidadlote;
                        } else {
                            primero = true;
                            let idx_nuevo = stocksnuevos.findIndex(
                                (l) => l.id == idlote,
                            );
                            if (idx_nuevo != -1) {
                                let lotenuevo = stocksnuevos[idx_nuevo];
                                let pidx = productos.findIndex(
                                    (p) => p.id == lotenuevo.producto,
                                );
                                let fecha_hoy = new Date();
                                let dia = fecha_hoy.getDate();
                                let mes = fecha_hoy.getMonth() + 1;
                                let año = fecha_hoy.getFullYear();
                                let datecodigo =
                                    dia + "_" + mes + "_" + año + "-";
                                let codigolote = `${productos[pidx].codigo} ${lotenuevo.lote.length > 0 ? " - " + lotenuevo.lote : ""}${lotenuevo.remito.length > 0 ? " - " + lotenuevo.remito : ""} ${datecodigo + " - " + makenumber(4)}`;
                                let lotedata = {
                                    cantidad: lotenuevo.cantidad,
                                    pendiente: lotenuevo.pendiente,

                                    producto: lotenuevo.producto,
                                    unidad: lotenuevo.unidad,
                                    codigo: codigolote,
                                    active: true,
                                    fechaingreso: filamov.fecha + " 03:00:00",
                                    fechavencimiento:
                                        lotenuevo.fechavencimiento,
                                    remito: lotenuevo.remito,
                                    lote: lotenuevo.lote,
                                    cliente: lotenuevo.cliente,
                                };
                                let recordlote = await pb
                                    .collection("lotes")
                                    .create(lotedata);
                                //let recordlote = {
                                //    id: "inventado_" + i + j,
                                //    ...lotedata,
                                //};
                                //pb_lotes.push(recordlote)
                                cantidadlote = lotenuevo.cantidad;
                                pendientelote = lotenuevo.pendiente;
                                idlote = recordlote.id;
                                tablalotes[filadeta.lote] = {
                                    idlote,
                                    siguiente: "",
                                    cantidadlote,
                                    pendientelote,
                                };
                            }
                        }
                    } else {
                        if (tablalotes[idlote]) {
                            siguiente = tablalotes[idlote].siguiente;
                            cantidadlote = tablalotes[idlote].cantidadlote;
                            pendientelote = tablalotes[idlote].pendientelote;
                        } else {
                            let idx_lote = stock.findIndex(
                                (s) => s.id == idlote,
                            );
                            let lot = stock[idx_lote];
                            tablalotes[idlote] = {
                                idlote,
                                siguiente: lot.detallemovimiento,
                                cantidadlote: lot.cantidad,
                                pendientelote: lot.pendiente,
                            };
                            //siguiente = lot.detallemovimiento;
                            cantidadlote = lot.cantidad;
                            pendientelote = lot.pendiente;
                        }
                    }

                    let datadetalle = {
                        movimiento: recordmov.id,
                        cantidad: filadeta.cantidad,
                        pendiente: filadeta.pendiente,
                        producto: filadeta.producto,
                        unidad: filadeta.unidad,
                        active: true,
                        lote: idlote,
                        cliente: filadeta.cliente,
                        remito: filadeta.remito,
                        historial: filadeta.historial,
                        devolucion: filadeta.devolucion,
                        primero,
                        //siguiente,
                    };
                    let recorddetalle = await pb
                        .collection("detallemovimientos")
                        .create(datadetalle);
                    //let recorddetalle = {
                    //    id: "inventado_" + i + j,
                    //    ...datadetalle,
                    //};
                    //pb_detas.push(recorddetalle)
                    if (nuevolote) {
                        tablalotes[nuevoid].siguiente = recorddetalle.id;
                    } else {
                        tablalotes[idlote].siguiente = recorddetalle.id;
                        tablalotes[idlote].cantidadlote =
                            cantidadlote + factorantingreso * fila.cantidad;
                        tablalotes[idlote].pendientelote =
                            pendientelote + fila.pendiente;
                        cantidadlote = tablalotes[nuevoid].cantidadlote;
                    }

                    let datalotedetalle = {
                        detallemovimiento: recorddetalle.id,
                    };
                    if (!nuevolote) {
                        datalotedetalle.cantidad =
                            cantidadlote + factorantingreso * fila.cantidad;
                        datalotedetalle.pendiente =
                            pendientelote + fila.pendiente;
                        if (datalotedetalle.cantidad == 0 && cerrarLotes) {
                            datalotedetalle.cerrado = 1;
                        }
                    } else {
                        if (
                            tablalotes[nuevoid].cantidadlote == 0 &&
                            cerrarLotes
                        ) {
                            datalotedetalle.cerrado = 1;
                        }
                    }

                    await pb
                        .collection("lotes")
                        .update(idlote, datalotedetalle);
                }
            } catch (err) {
                console.error(err);
                errores.push(filamov.remito);
            }
        }

        //console.log(pb_lotes)
        //console.log(pb_movs)
        //console.log(pb_detas)

        if (errores.length > 0) {
            Swal.fire(
                "Error movimientos",
                "No todos los movimientos se guardaron",
                "error",
            );
        } else {
            movimientosrows = [];
            stocksnuevos = [];
            Swal.fire(
                "Exito movimientos",
                "Todos los movimientos se guardaron",
                "success",
            );
        }
    }
    //Cerrar
    function onChangeCierre() {
        detallecierre.cerrarLotes = cerrarLotes;
        storagecierre.save(detallecierre);
    }
    //tab
    function changeTab(p_tab) {
        tab = p_tab;
    }
    // Listener de alt
    let isAltOn = $state(false);

    function onKeyDown(e) {
        // Detectar Alt
        if (e.key === "Alt") {
            event.preventDefault();
            isAltOn = true;

            return;
        }
    }
    function onKeyUp(e) {
        if (e.key === "Alt") {
            isAltOn = false;
        }
    }

    // Si la ventana pierde el foco con Alt apretado (ej: Alt+Tab), se resetea
    function onBlur() {
        isAltOn = false;
    }
</script>

<svelte:window
    bind:innerWidth
    bind:innerHeight
    onkeydown={onKeyDown}
    onkeyup={onKeyUp}
    onblur={onBlur}
/>
<Navbar>
    {#if cargado}
        <DetalleMultiple {cliente} {nuevoProducto}>
            
            <HeaderMultiple
                {clientes}
                bind:cliente
                bind:fecha
                {selectCliente}
                {isAltOn}
            />
            <MovMultiple
                bind:remito={remitoMov}
                bind:observacion
                bind:ingreso
                bind:cerrarLotes
                {movimientosrows}
                {onInputRemito}
                {procesar}
                {onChangeCierre}
            />
            <div
                class="flex items-center gap-1 border-b border-gray-200 dark:border-gray-700 pb-1"
            >
                {#each opciones.filter((o) => ingreso == 0 || o.id != "prod") as option}
                    <button
                        onclick={() => changeTab(option.id)}
                        class="hover:cursor-pointer indicator px-4 py-2 text-sm font-medium rounded-t-lg transition-all duration-200 whitespace-nowrap
                                {tab === option.id
                            ? 'bg-transparent  text-red-900 dark:text-red-400  border-t-2 border-e-2 border-s-2 border-red-900 dark:border-red-400 shadow-sm'
                            : 'text-gray-900 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'}"
                    >
                        {option.nombre}
                        {#if option.id == "movi"}
                            <span class="indicator-item indicator-middle badge">
                                {movimientosrows.length}
                            </span>
                        {/if}
                        {#if option.id == "stock"}
                            <span class="indicator-item indicator-middle badge">
                                {stocksnuevos.length}
                            </span>
                        {/if}
                    </button>
                {/each}
            </div>
            <div>
                {#if tab == "prod"}
                    <div class="flex flex-col gap-1 py-1">
                        <NuevoLoteMultiple
                            {clientes}
                            bind:producto
                            {productosrows}
                            agregarLote={seleccionarProductoParaLote}
                            {unidades}
                            bind:idunidad={unidad}
                            bind:nombreunidad={unidadnombre}
                            bind:fechavencimiento
                            bind:lote
                            bind:remito
                            ingreso={fecha}
                        />
                    </div>
                {:else if tab == "movi"}
                    <div class="flex flex-col gap-1 py-1">
                        <DetallesMultiples
                            {movimientosrows}
                            openDetalleDelModal={quitarDetalle}
                        />
                    </div>
                {:else if tab == "stock"}
                    <div class="flex flex-col gap-1 py-1">
                        <TablaStock lotesrows={stocksnuevos} />
                    </div>
                {:else}
                    <div class="flex flex-col gap-1 py-1">
                        <StockMultiple
                            {ingreso}
                            {stockrows}
                            {productosrows}
                            bind:selectedLote
                            agregarLote={seleccionarLoteMovimiento}
                        />
                    </div>
                {/if}
            </div>
        </DetalleMultiple>
    {:else}
        <span class="loading loading-spinner loading-xl"></span>
    {/if}
</Navbar>
<dialog id="movimientoMultipleProducto" class="modal">
    <div class="modal-box">
        <h3 class="text-lg font-bold">Nuevo producto</h3>
        <NuevoProducto
            bind:nombre
            bind:codigo={codigoprod}
            {cliente}
            {clientes}
        />

        <div class="modal-action">
            <form method="dialog">
                <button
                    class="hover:cursor-pointer mt-2 px-10 py-2 bg-[#A94442] text-white font-medium rounded-full shadow-sm hover:bg-red-800 transition-colors text-base"
                    onclick={cerrarProducto}
                >
                    Cerrar
                </button>
                <button
                    onclick={guardarProducto}
                    class="hover:cursor-pointer mt-2 px-5 py-1 md:py-2 md:px-10 bg-[#115642] text-white font-medium rounded-full shadow-sm hover:bg-green-700 transition-colors text-base"
                >
                    Guardar
                </button>
            </form>
        </div>
    </div>
</dialog>
