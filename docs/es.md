# De'Longhi Coffee Link

Supervise tus cafeteras Wi-Fi De'Longhi desde Gladys, a través de la nube Coffee Link.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **De'Longhi Coffee Link** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abre la pestaña **Configuración** y rellena:

- **Región de la nube**: Europa o América, según tu cuenta Coffee Link;
- **Correo electrónico** y **Contraseña**: tu cuenta Coffee Link;
- **Identificador** y **secreto de app de la nube**: los de la app móvil Coffee Link (nube Ayla Networks). De'Longhi no los publica, debes obtenerlos tú mismo;
- **Intervalo de actualización**: cada cuánto se lee la nube (mínimo un minuto).

Usa **Probar la conexión** para comprobar la cuenta y guarda.

## Uso

Abre la pantalla de descubrimiento de la integración: cada máquina de tu cuenta se ofrece como un dispositivo con un sensor _Conectada a la nube_. El estado sigue la conexión de la máquina a la nube, leída en el intervalo de actualización.

## Escenas y paneles

- **Disparadores**: _Máquina en línea_ y _Máquina sin conexión_, con un filtro por máquina y su nombre como variable.
- **Acción**: _Actualizar las máquinas_ lee la nube de inmediato y devuelve el número de máquinas encontradas y en línea.
- **Widget**: _Cafeteras_ muestra el estado de conexión de cada máquina y un botón para actualizar.

## Límites

La integración solo supervisa las máquinas: los comandos (preparar, encender/apagar) usan un protocolo propietario y no son compatibles. Se apoya en un uso no oficial de la nube de la app Coffee Link, que De'Longhi puede cambiar. Solo acceso a la nube.
