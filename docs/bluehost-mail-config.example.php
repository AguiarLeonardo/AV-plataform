<?php
/**
 * Plantilla de configuración de correo para Bluehost (Arquitectura Dividida).
 *
 * INSTRUCCIONES DE DESPLIEGUE:
 * 1. Copia este archivo en el servidor web de Bluehost (Servicio 2) con el nombre:
 *      asiaven-mail-config.php
 *    ubicado UN NIVEL ARRIBA de public_html (ej. /home/usuario/asiaven-mail-config.php),
 *    NUNCA dentro de public_html ni versionado en Git.
 * 2. Ajusta permisos del archivo a 600 o 640 (chmod 600 asiaven-mail-config.php).
 * 3. Completa las credenciales de la cuenta de correo alojada en el servidor de correo
 *    Bluehost (Servicio 1, donde viven los buzones @asiaven.com).
 * 4. Si Bluehost en el Servicio 2 tiene SMTP_BLOCK activo para conexiones salientes a
 *    servidores externos (puertos 465/587), cambia 'transport' a 'mail' como respaldo.
 */

return [
    // 'smtp' (recomendado para arquitectura dividida) o 'mail' (respaldo nativo de PHP).
    'transport' => 'smtp',

    // Hostname del servidor de correo Bluehost (Servicio 1), ej. 'boxXXXX.bluehost.com' o 'mail.asiaven.com'.
    'smtp_host' => 'mail.asiaven.com',

    // 465 para 'ssl' (recomendado) o 587 para 'tls' (STARTTLS).
    'smtp_port' => 465,

    // 'ssl' (puerto 465) o 'tls' (puerto 587).
    'smtp_encryption' => 'ssl',

    // Cuenta autenticada en el servidor de correo (Servicio 1).
    'smtp_user' => 'web@asiaven.com',
    'smtp_pass' => 'REEMPLAZAR_CON_CONTRASENA_REAL',

    // Remitente visible (debe coincidir con la cuenta/dominio autenticado para pasar SPF/DKIM).
    'from_email' => 'web@asiaven.com',
    'from_name' => 'Web Grupo Asiaven',

    // Buzón receptor de las consultas del sitio.
    'to_email' => 'proyectos@asiaven.com',

    // Orígenes permitidos para enviar solicitudes POST a /api/contact.php.
    'allowed_origins' => [
        'https://www.asiaven.com',
        'https://asiaven.com',
    ],
];
