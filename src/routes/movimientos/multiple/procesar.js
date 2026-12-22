export function agruparMovimientos(movimientosrows) {
    const grupos = {};

    for (const detalle of movimientosrows) {
        const id = detalle.movimiento;

        if (!grupos[id]) {
            grupos[id] = {
                movimiento: detalle.expand.movimiento,
                detalles: [],
            };
        }

        grupos[id].detalles.push(detalle);
    }

    return Object.values(grupos);
}
export function prepararOperacion(datos, generarId) {
    const movimientos = agruparMovimientos(
        datos.movimientosrows
    );

    const plan = {
        movimientos: [],
        detalles: [],
        lotes: [],
        actualizacionesLotes: [],
    };

    const tablaLotes = {};

    // Acá trasladás el procesamiento de cada
    // movimiento, detalle y lote.

    // En lugar de guardar en PocketBase,
    // agregás los registros al plan.

    return plan;
}
export function prepararOperacion(datos, generarId) {
    const movimientos = agruparMovimientos(
        datos.movimientosrows
    );

    const plan = {
        movimientos: [],
        detalles: [],
        lotes: [],
        actualizacionesLotes: [],
    };

    const tablaLotes = {};

    // Acá trasladás el procesamiento de cada
    // movimiento, detalle y lote.

    // En lugar de guardar en PocketBase,
    // agregás los registros al plan.

    return plan;
}
export async function guardarOperacion(pb, plan) {

    const movimientosGuardados = {};

    for (const mov of plan.movimientos) {
        const registro = await pb
            .collection("movimientos")
            .create(mov);

        movimientosGuardados[mov.idTemporal] = registro.id;
    }

    // Después guardarías lotes, detalles
    // y actualizaciones utilizando las relaciones
    // entre los registros ya creados.

}
/*
Probar
- Caso 1: ingreso de un producto con un lote nuevo.
- Caso 2: egreso de mercadería de un lote existente.
- Caso 3: varios movimientos sobre el mismo lote.
- Caso 4: devolución de mercadería.
- Caso 5: ingreso y egreso combinados.
- Caso 6: varios detalles asociados a un mismo lote nuevo.
Para cada escenario comprobaría:
1. Que se generen los movimientos correctos.
2. Que los detalles tengan las referencias correctas.
3. Que los lotes tengan las cantidades esperadas.
4. Que la relación siguiente sea correcta.
5. Que las actualizaciones de lotes sean coherentes.
*/