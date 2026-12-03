<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'conexion.php';

// Leer los datos enviados desde JavaScript (fetch)
$datos = json_decode(file_get_contents("php://input"), true);

if (!$datos) {
    echo json_encode(["exito" => false, "mensaje" => "No se recibieron datos de la compra."]);
    exit;
}

// Extraer datos del cliente y del pedido
$nombre = $conexion->real_escape_string($datos['nombre']);
$correo = $conexion->real_escape_string($datos['correo']);
$telefono = $conexion->real_escape_string($datos['telefono']);
$direccion = $conexion->real_escape_string($datos['direccion']);
$folio = $conexion->real_escape_string($datos['folio']);
$metodo_pago = $conexion->real_escape_string($datos['metodo_pago']);
$total = floatval($datos['total']);
$productos = $datos['productos'];

// 1. Insertar en la tabla CLIENTES
$sql_cliente = "INSERT INTO clientes (nombre, correo, telefono, direccion)
                VALUES ('$nombre', '$correo', '$telefono', '$direccion')";

if ($conexion->query($sql_cliente) === TRUE) {
    $id_cliente = $conexion->insert_id;

    // 2. Insertar en la tabla PEDIDOS
    $sql_pedido = "INSERT INTO pedidos (id_cliente, folio, total)
                   VALUES ($id_cliente, '$folio', $total)";
    $conexion->query($sql_pedido);
    $id_pedido = $conexion->insert_id;

    // 3. Insertar cada artículo en DETALLE_PEDIDO
    foreach ($productos as $item) {
        $prod_nombre = $conexion->real_escape_string($item['nombre']);
        $prod_cat = $conexion->real_escape_string($item['categoria']);
        $prod_precio = floatval($item['precio']);
        $prod_cant = intval($item['cantidad']);

        $sql_detalle = "INSERT INTO detalle_pedido (id_pedido, producto, categoria, precio, cantidad)
                        VALUES ($id_pedido, '$prod_nombre', '$prod_cat', $prod_precio, $prod_cant)";
        $conexion->query($sql_detalle);
    }

    // 4. Insertar en la tabla PAGOS
    $sql_pago = "INSERT INTO pagos (id_pedido, metodo_pago, estado)
                 VALUES ($id_pedido, '$metodo_pago', 'Aprobado')";
    $conexion->query($sql_pago);

    echo json_encode(["exito" => true, "mensaje" => "Pedido guardado en MySQL correctamente."]);
} else {
    echo json_encode(["exito" => false, "mensaje" => "Error al guardar: " . $conexion->error]);
}

$conexion->close();
?>