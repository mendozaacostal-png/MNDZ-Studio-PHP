

document.addEventListener('DOMContentLoaded', function () {

    /* ============================================================================
       0. CONFIGURACIÓN DE ENVÍO DE CORREOS (EMAILJS)
       Pega aquí tus 3 credenciales obtenidas en https://dashboard.emailjs.com
       ============================================================================ */
    const EMAILJS_CONFIG = {
        serviceId: 'service_etj0srj',      // Ej. 'service_8a9b12c'
        templateId: 'template_8ujib5k',    // Ej. 'template_x1y2z3'
        publicKey: 'XPr6P74Ns9hLuHfaE'       // Ej. 'AbCdEf123456'
    };


    /* ============================================================================
       1. REFERENCIAS A ELEMENTOS DEL DOM Y ESTADO GLOBAL
       ============================================================================ */
    const vistas = document.querySelectorAll('#contenedor-vistas > section');
    const enlacesVistas = document.querySelectorAll('a[href^="#vista-"]');
    const btnMenuMovil = document.getElementById('btn-menu-movil');
    const navPrincipal = document.querySelector('#encabezado-principal nav');
    const btnCarritoFijo = document.getElementById('btn-carrito-fijo');
    const botonesAgregar = document.querySelectorAll('.tarjeta-producto button');
    const tbodyCarrito = document.getElementById('lista-carrito');
    const celdaTotalCarrito = document.getElementById('total-carrito');
    const btnVaciarCarrito = document.getElementById('btn-vaciar-carrito');
    const formularioPago = document.getElementById('formulario-pago');
    const bloquePagoExitoso = document.getElementById('mensaje-pago-exitoso');
    const bloquePagoRechazado = document.getElementById('mensaje-pago-rechazado');

    let carrito = [];


    /* ============================================================================
       2. NAVEGACIÓN ENTRE VISTAS Y FLUJO PROGRESIVO DE COMPRA
       ============================================================================ */
    function mostrarVista(idVista) {
        vistas.forEach(function (seccion) {
            if (seccion.id === idVista) {
                seccion.classList.remove('oculto');
            } else {
                seccion.classList.add('oculto');
            }
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    enlacesVistas.forEach(function (enlace) {
        enlace.addEventListener('click', function (evento) {
            evento.preventDefault();
            const destinoId = enlace.getAttribute('href').substring(1);

            if (destinoId === 'vista-pago' && carrito.length === 0) {
                mostrarNotificacionFlotante('Agrega al menos un producto al carrito antes de continuar al pago.');
                return;
            }

            mostrarVista(destinoId);

            if (navPrincipal && navPrincipal.classList.contains('menu-abierto')) {
                navPrincipal.classList.remove('menu-abierto');
                if (btnMenuMovil) {
                    btnMenuMovil.setAttribute('aria-expanded', 'false');
                }
            }
        });
    });


    /* ============================================================================
       3. MENÚ HAMBURGUESA INTERACTIVO PARA VERSIÓN MÓVIL (<768px)
       ============================================================================ */
    if (btnMenuMovil && navPrincipal) {
        btnMenuMovil.addEventListener('click', function () {
            const estaAbierto = navPrincipal.classList.toggle('menu-abierto');
            btnMenuMovil.setAttribute('aria-expanded', String(estaAbierto));
        });
    }


    /* ============================================================================
       4. GESTIÓN DINÁMICA DEL CARRITO DE COMPRAS
       ============================================================================ */
    function mostrarNotificacionFlotante(mensaje) {
        const alertaPrevia = document.querySelector('.alerta-info');
        if (alertaPrevia) {
            alertaPrevia.remove();
        }

        const aviso = document.createElement('p');
        aviso.className = 'alerta-visual alerta-info';
        aviso.setAttribute('role', 'status');
        aviso.textContent = mensaje;
        document.body.appendChild(aviso);

        setTimeout(function () {
            aviso.remove();
        }, 2800);
    }

    function formatearMoneda(cantidad) {
        return '$' + cantidad.toLocaleString('es-MX', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + ' MXN';
    }

    function renderizarCarrito() {
        if (!tbodyCarrito || !celdaTotalCarrito) {
            return;
        }

        tbodyCarrito.innerHTML = '';
        let totalGeneral = 0;
        let cantidadTotalArticulos = 0;

        if (carrito.length === 0) {
            const filaVacia = document.createElement('tr');
            filaVacia.innerHTML =
                '<td colspan="6" style="text-align: center; padding: 1.5rem;">' +
                'Tu carrito de compras está vacío. Explora el catálogo para agregar productos.' +
                '</td>';
            tbodyCarrito.appendChild(filaVacia);
        } else {
            carrito.forEach(function (item, indice) {
                const subtotal = item.precio * item.cantidad;
                totalGeneral += subtotal;
                cantidadTotalArticulos += item.cantidad;

                const fila = document.createElement('tr');
                fila.innerHTML =
                    '<td><strong>' + item.nombre + '</strong></td>' +
                    '<td>' + item.categoria + '</td>' +
                    '<td>' + formatearMoneda(item.precio) + '</td>' +
                    '<td>' + item.cantidad + '</td>' +
                    '<td><strong>' + formatearMoneda(subtotal) + '</strong></td>' +
                    '<td><button type="button" class="btn-eliminar-item" data-indice="' + indice + '">Eliminar</button></td>';
                tbodyCarrito.appendChild(fila);
            });
        }

        celdaTotalCarrito.innerHTML = '<strong>' + formatearMoneda(totalGeneral) + '</strong>';

        if (btnCarritoFijo) {
            btnCarritoFijo.textContent = 'Carrito de Compras (' + cantidadTotalArticulos + ')';
        }

        const botonesEliminar = document.querySelectorAll('.btn-eliminar-item');
        botonesEliminar.forEach(function (btn) {
            btn.addEventListener('click', function () {
                const indice = Number(btn.getAttribute('data-indice'));
                carrito.splice(indice, 1);
                renderizarCarrito();
            });
        });
    }

    function agregarProductoAlCarrito(nombre, categoria, precio) {
        const productoExistente = carrito.find(function (item) {
            return item.nombre === nombre;
        });

        if (productoExistente) {
            productoExistente.cantidad += 1;
        } else {
            carrito.push({
                nombre: nombre,
                categoria: categoria,
                precio: precio,
                cantidad: 1
            });
        }

        renderizarCarrito();
        mostrarNotificacionFlotante('Agregado al carrito: ' + nombre);
    }

    botonesAgregar.forEach(function (boton) {
        boton.addEventListener('click', function () {
            const tarjeta = boton.closest('.tarjeta-producto');
            const nombreBase = boton.getAttribute('data-producto');
            const precio = Number(boton.getAttribute('data-precio'));
            const categoriaRaw = tarjeta ? tarjeta.getAttribute('data-categoria') : 'General';

            const mapaCategorias = {
                'ropa': 'Ropa y Calzado',
                'gorras-perfumes': 'Gorras y Perfumes',
                'joyeria': 'Joyería y Relojes'
            };
            const categoria = mapaCategorias[categoriaRaw] || 'Catálogo MNDZ';

            const selectorTalla = tarjeta ? tarjeta.querySelector('select') : null;
            const nombreFinal = selectorTalla
                ? nombreBase + ' (Talla: ' + selectorTalla.value + ')'
                : nombreBase;

            agregarProductoAlCarrito(nombreFinal, categoria, precio);
        });
    });

    if (btnVaciarCarrito) {
        btnVaciarCarrito.addEventListener('click', function () {
            carrito = [];
            renderizarCarrito();
            mostrarNotificacionFlotante('El carrito ha sido vaciado.');
        });
    }


    /* ============================================================================
       5. ENVÍO AUTOMÁTICO DE COMPROBANTE POR CORREO ELECTRÓNICO
       ============================================================================ */

    /**
     * Actualiza un párrafo semántico dentro del recibo en pantalla con el estado del correo.
     */
    function actualizarEstadoCorreoEnPantalla(mensaje) {
        if (!bloquePagoExitoso) return;

        let parrafoCorreo = document.getElementById('estado-envio-correo');
        if (!parrafoCorreo) {
            parrafoCorreo = document.createElement('p');
            parrafoCorreo.id = 'estado-envio-correo';
            const ultimoParrafo = bloquePagoExitoso.querySelector('p:last-of-type');
            bloquePagoExitoso.insertBefore(parrafoCorreo, ultimoParrafo);
        }
        parrafoCorreo.innerHTML = '<strong>Comprobante digital:</strong> ' + mensaje;
    }

    /**
     * Envía el recibo de compra al correo del cliente mediante la API REST de EmailJS.
     */
    function enviarReciboPorCorreo(datosOrden) {
        // Verifica si el desarrollador ya configuró sus credenciales reales
        if (EMAILJS_CONFIG.serviceId === 'TU_SERVICE_ID' ||
            EMAILJS_CONFIG.templateId === 'TU_TEMPLATE_ID' ||
            EMAILJS_CONFIG.publicKey === 'TU_PUBLIC_KEY') {
            actualizarEstadoCorreoEnPantalla(
                'Orden registrada para ' + datosOrden.to_email +
                ' (Configura tus claves de EmailJS en js/main.js para activar el envío real a bandeja).'
            );
            return;
        }

        actualizarEstadoCorreoEnPantalla('Enviando recibo a ' + datosOrden.to_email + '...');

        fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                service_id: EMAILJS_CONFIG.serviceId,
                template_id: EMAILJS_CONFIG.templateId,
                user_id: EMAILJS_CONFIG.publicKey,
                template_params: datosOrden
            })
        })
        .then(function (respuesta) {
            if (respuesta.ok) {
                actualizarEstadoCorreoEnPantalla('¡Enviado con éxito a ' + datosOrden.to_email + '! Revisa tu bandeja de entrada.');
                mostrarNotificacionFlotante('Recibo enviado a ' + datosOrden.to_email);
            } else {
                actualizarEstadoCorreoEnPantalla('Tu pedido fue aprobado, pero no se pudo conectar con el servicio de correo.');
            }
        })
        .catch(function () {
            actualizarEstadoCorreoEnPantalla('Tu pedido fue aprobado (sin conexión al servidor de correo).');
        });
    }

 /* ============================================================================
       6. VALIDACIÓN DEL FORMULARIO DE PAGO Y PROCESAMIENTO DE ORDEN (MYSQL + EMAIL)
       ============================================================================ */
    function guardarPedidoEnBaseDeDatos(datosParaMySQL) {
        fetch('guardar_pedido.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosParaMySQL)
        })
        .then(function (respuesta) {
            return respuesta.json();
        })
        .then(function (resultado) {
            if (resultado.exito) {
                console.log('MySQL:', resultado.mensaje);
            } else {
                console.error('Error MySQL:', resultado.mensaje);
            }
        })
        .catch(function (error) {
            console.error('Error de red al guardar en MySQL:', error);
        });
    }

    function mostrarErrorFormulario(mensajeError) {
        const errorPrevio = document.getElementById('alerta-validacion-pago');
        if (errorPrevio) {
            errorPrevio.remove();
        }
        const contenedorAlerta = document.createElement('p');
        contenedorAlerta.id = 'alerta-validacion-pago';
        contenedorAlerta.className = 'alerta-visual alerta-error';
        contenedorAlerta.setAttribute('role', 'alert');
        contenedorAlerta.textContent = 'Error de validación: ' + mensajeError;
        if (formularioPago) {
            formularioPago.prepend(contenedorAlerta);
            contenedorAlerta.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    function validarFormularioPago() {
        if (carrito.length === 0) {
            mostrarErrorFormulario('Tu carrito está vacío. Agrega al menos un producto antes de pagar.');
            return false;
        }
        const nombre = document.getElementById('nombre-cliente').value.trim();
        const correo = document.getElementById('correo-cliente').value.trim();
        const telefono = document.getElementById('telefono-cliente').value.trim();
        const direccion = document.getElementById('direccion-envio').value.trim();
        const metodo = document.getElementById('metodo-pago').value;
        const tarjeta = document.getElementById('numero-tarjeta').value.trim();
        const expiracion = document.getElementById('fecha-expiracion').value.trim();
        const cvv = document.getElementById('cvv-tarjeta').value.trim();

        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const regexTelefono = /^[0-9]{10}$/;
        const regexTarjeta = /^[0-9]{16}$/;
        const regexExpiracion = /^(0[1-9]|1[0-2])\/[0-9]{2}$/;
        const regexCvv = /^[0-9]{3,4}$/;

        if (nombre.length < 3) {
            mostrarErrorFormulario('Ingresa tu nombre completo (mínimo 3 caracteres).');
            return false;
        }
        if (!regexCorreo.test(correo)) {
            mostrarErrorFormulario('Ingresa un correo electrónico válido (ejemplo@dominio.com).');
            return false;
        }
        if (!regexTelefono.test(telefono)) {
            mostrarErrorFormulario('El teléfono debe contener exactamente 10 dígitos numéricos.');
            return false;
        }
        if (direccion.length < 10) {
            mostrarErrorFormulario('Ingresa una dirección de envío completa.');
            return false;
        }
        if (metodo === '') {
            mostrarErrorFormulario('Selecciona un método de pago válido.');
            return false;
        }
        if (!regexTarjeta.test(tarjeta)) {
            mostrarErrorFormulario('El número de tarjeta debe tener exactamente 16 dígitos sin espacios.');
            return false;
        }
        if (!regexExpiracion.test(expiracion)) {
            mostrarErrorFormulario('La fecha de expiración debe tener el formato MM/AA (ej. 08/28).');
            return false;
        }
        if (!regexCvv.test(cvv)) {
            mostrarErrorFormulario('El código CVV debe ser de 3 o 4 dígitos.');
            return false;
        }

        const errorPrevio = document.getElementById('alerta-validacion-pago');
        if (errorPrevio) {
            errorPrevio.remove();
        }
        return true;
    }

    if (formularioPago) {
        formularioPago.setAttribute('novalidate', 'true');
        formularioPago.addEventListener('submit', function (evento) {
            evento.preventDefault();
            if (!validarFormularioPago()) {
                return;
            }
            const numeroTarjeta = document.getElementById('numero-tarjeta').value.trim();
            if (numeroTarjeta.endsWith('0000')) {
                if (bloquePagoExitoso) bloquePagoExitoso.classList.add('oculto');
                if (bloquePagoRechazado) bloquePagoRechazado.classList.remove('oculto');
            } else {
                const folioGenerado = '#MNDZ-2026-' + Math.floor(1000 + Math.random() * 9000);
                const nombreCliente = document.getElementById('nombre-cliente').value.trim();
                const correoCliente = document.getElementById('correo-cliente').value.trim();
                const telefonoCliente = document.getElementById('telefono-cliente').value.trim();
                const direccionCliente = document.getElementById('direccion-envio').value.trim();
                const selectMetodo = document.getElementById('metodo-pago');
                const metodoTexto = selectMetodo.options[selectMetodo.selectedIndex].text;

                let totalOrden = 0;
                const listaProductosTexto = carrito.map(function (item) {
                    const subtotal = item.precio * item.cantidad;
                    totalOrden += subtotal;
                    return '• ' + item.nombre + ' (x' + item.cantidad + ') — ' + formatearMoneda(subtotal);
                }).join('\n');

                if (bloquePagoExitoso) {
                    const etiquetaFolio = bloquePagoExitoso.querySelector('p:nth-of-type(2) strong');
                    if (etiquetaFolio) {
                        etiquetaFolio.textContent = folioGenerado;
                    }
                    bloquePagoExitoso.classList.remove('oculto');
                }
                if (bloquePagoRechazado) {
                    bloquePagoRechazado.classList.add('oculto');
                }

                // 1. Guarda el pedido en MySQL (XAMPP / InfinityFree)
                guardarPedidoEnBaseDeDatos({
                    nombre: nombreCliente,
                    correo: correoCliente,
                    telefono: telefonoCliente,
                    direccion: direccionCliente,
                    folio: folioGenerado,
                    metodo_pago: metodoTexto,
                    total: totalOrden,
                    productos: carrito
                });

                // 2. Envía el comprobante al correo electrónico del comprador
                enviarReciboPorCorreo({
                    to_name: nombreCliente,
                    to_email: correoCliente,
                    folio: folioGenerado,
                    metodo_pago: metodoTexto,
                    direccion: direccionCliente,
                    productos: listaProductosTexto,
                    total: formatearMoneda(totalOrden)
                });

                // Limpia el carrito y el formulario tras procesar
                carrito = [];
                renderizarCarrito();
                formularioPago.reset();
            }
            mostrarVista('vista-estado-pago');
        });
    }

    /* ============================================================================
       7. INICIALIZACIÓN DE LA TIENDA
       ============================================================================ */
    renderizarCarrito();
    mostrarVista('vista-ropa');
});

