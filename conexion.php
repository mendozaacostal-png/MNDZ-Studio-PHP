<?php
// Credenciales de conexión local para XAMPP
$servidor = "localhost";
$usuario = "root";
$password = "";
$base_datos = "mndz_studio";

$conexion = new mysqli($servidor, $usuario, $password, $base_datos);

if ($conexion->connect_error) {
    die(json_encode([
        "exito" => false,
        "mensaje" => "Error de conexión a MySQL: " . $conexion->connect_error
    ]));
}

$conexion->set_charset("utf8mb4");
?>