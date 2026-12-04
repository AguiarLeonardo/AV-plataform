<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');

/**
 * Envía una respuesta JSON y termina la ejecución.
 *
 * @param int   $status
 * @param array $payload
 * @return void
 */
function respond_json(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Elimina saltos de línea y bytes nulos para prevenir header injection.
 */
function sanitize_header_value(string $value): string
{
    return trim(str_replace(["\r", "\n", "\0"], '', $value));
}

/**
 * Longitud segura en caracteres UTF-8 con respaldo si mbstring no está activo.
 */
function str_len_utf8(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

/**
 * Codifica texto UTF-8 para cabeceras MIME (RFC 2047).
 */
function encode_mime_header(string $value): string
{
    $clean = sanitize_header_value($value);
    if ($clean === '') {
        return '';
    }
    return '=?UTF-8?B?' . base64_encode($clean) . '?=';
}

/**
 * Normaliza un Origin o Referer a esquema://host[:puerto].
 */
function extract_origin(string $url): ?string
{
    $parts = parse_url($url);
    if (!is_array($parts) || empty($parts['scheme']) || empty($parts['host'])) {
        return null;
    }
    $origin = strtolower($parts['scheme']) . '://' . strtolower($parts['host']);
    if (!empty($parts['port'])) {
        $origin .= ':' . (int) $parts['port'];
    }
    return $origin;
}

/**
 * Carga la configuración de correo fuera de public_html.
 *
 * @return array|null
 */
function load_mail_config(): ?array
{
    $candidates = [];
    if (!empty($_SERVER['DOCUMENT_ROOT']) && is_string($_SERVER['DOCUMENT_ROOT'])) {
        $candidates[] = dirname(rtrim($_SERVER['DOCUMENT_ROOT'], '/\\')) . '/asiaven-mail-config.php';
    }
    $candidates[] = dirname(__DIR__, 2) . '/asiaven-mail-config.php';

    foreach (array_unique($candidates) as $path) {
        if (is_file($path) && is_readable($path)) {
            $config = require $path;
            if (is_array($config)) {
                return $config;
            }
        }
    }

    error_log('[asiaven-contact] No se encontró o no se pudo leer asiaven-mail-config.php fuera de public_html.');
    return null;
}

/**
 * Verifica rate limiting por IP (máx. 5 envíos cada 15 minutos) en sys_get_temp_dir().
 */
function check_rate_limit(string $ip, int $maxRequests = 5, int $windowSeconds = 900): bool
{
    $file = rtrim(sys_get_temp_dir(), '/\\') . '/asiaven_contact_rl_' . hash('sha256', $ip) . '.json';
    $now = time();

    $fp = @fopen($file, 'c+');
    if ($fp === false) {
        // Si el directorio temporal no permite escritura, no bloqueamos envíos legítimos pero registramos el aviso.
        error_log('[asiaven-contact] No se pudo abrir archivo de rate limit en sys_get_temp_dir().');
        return true;
    }

    $allowed = true;
    if (flock($fp, LOCK_EX)) {
        $raw = stream_get_contents($fp);
        $timestamps = [];
        if (is_string($raw) && $raw !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                foreach ($decoded as $ts) {
                    if (is_int($ts) && ($now - $ts) < $windowSeconds) {
                        $timestamps[] = $ts;
                    }
                }
            }
        }

        if (count($timestamps) >= $maxRequests) {
            $allowed = false;
        } else {
            $timestamps[] = $now;
            ftruncate($fp, 0);
            rewind($fp);
            fwrite($fp, json_encode($timestamps));
            fflush($fp);
        }

        flock($fp, LOCK_UN);
    }

    fclose($fp);
    return $allowed;
}

/**
 * Lee una respuesta SMTP (simple o multilínea) y devuelve [codigo, texto].
 *
 * @param resource $socket
 * @return array{0: int, 1: string}
 */
function smtp_read_response($socket): array
{
    $response = '';
    while (($line = fgets($socket, 515)) !== false) {
        $response .= $line;
        if (strlen($line) < 4 || $line[3] === ' ') {
            break;
        }
    }
    $code = (int) substr($response, 0, 3);
    return [$code, trim($response)];
}

/**
 * Envía un comando SMTP y valida el código esperado.
 *
 * @param resource $socket
 * @param string   $command
 * @param int[]    $expectedCodes
 * @return string
 * @throws RuntimeException
 */
function smtp_command($socket, string $command, array $expectedCodes): string
{
    if (fwrite($socket, $command . "\r\n") === false) {
        throw new RuntimeException('Error escribiendo comando SMTP.');
    }
    [$code, $text] = smtp_read_response($socket);
    if (!in_array($code, $expectedCodes, true)) {
        throw new RuntimeException("Respuesta SMTP inesperada ({$code}): {$text}");
    }
    return $text;
}

/**
 * Envía correo mediante cliente SMTP puro (SSL 465 o STARTTLS 587).
 *
 * @param array  $config
 * @param string $toEmail
 * @param string $fromEmail
 * @param string $fromName
 * @param string $replyToEmail
 * @param string $replyToName
 * @param string $subject
 * @param string $body
 * @return void
 * @throws RuntimeException
 */
function send_via_smtp(
    array $config,
    string $toEmail,
    string $fromEmail,
    string $fromName,
    string $replyToEmail,
    string $replyToName,
    string $subject,
    string $body
): void {
    $host = sanitize_header_value((string) ($config['smtp_host'] ?? ''));
    $port = (int) ($config['smtp_port'] ?? 465);
    $encryption = strtolower(sanitize_header_value((string) ($config['smtp_encryption'] ?? 'ssl')));
    $user = sanitize_header_value((string) ($config['smtp_user'] ?? ''));
    $pass = (string) ($config['smtp_pass'] ?? '');
    $timeout = 15;

    if ($host === '' || $port <= 0 || $user === '' || $pass === '') {
        throw new RuntimeException('Configuración SMTP incompleta.');
    }

    $remote = ($encryption === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $context = stream_context_create([
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
            'allow_self_signed' => false,
        ],
    ]);

    $errno = 0;
    $errstr = '';
    $socket = @stream_socket_client($remote, $errno, $errstr, $timeout, STREAM_CLIENT_CONNECT, $context);
    if ($socket === false) {
        throw new RuntimeException("No se pudo conectar a {$remote}: [{$errno}] {$errstr}");
    }

    stream_set_timeout($socket, $timeout);

    try {
        [$greetCode, $greetText] = smtp_read_response($socket);
        if ($greetCode !== 220) {
            throw new RuntimeException("Saludo SMTP inválido ({$greetCode}): {$greetText}");
        }

        $ehloHost = preg_replace('/[^a-zA-Z0-9.-]/', '', (string) ($_SERVER['SERVER_NAME'] ?? 'asiaven.com'));
        if ($ehloHost === '') {
            $ehloHost = 'asiaven.com';
        }

        smtp_command($socket, "EHLO {$ehloHost}", [250]);

        if ($encryption === 'tls') {
            smtp_command($socket, 'STARTTLS', [220]);
            $cryptoMethod = defined('STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT')
                ? (STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT') ? STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT : 0))
                : STREAM_CRYPTO_METHOD_TLS_CLIENT;

            if (!@stream_socket_enable_crypto($socket, true, $cryptoMethod)) {
                throw new RuntimeException('No se pudo negociar STARTTLS.');
            }
            smtp_command($socket, "EHLO {$ehloHost}", [250]);
        }

        smtp_command($socket, 'AUTH LOGIN', [334]);
        smtp_command($socket, base64_encode($user), [334]);
        smtp_command($socket, base64_encode($pass), [235]);

        smtp_command($socket, "MAIL FROM:<{$fromEmail}>", [250]);
        smtp_command($socket, "RCPT TO:<{$toEmail}>", [250, 251]);
        smtp_command($socket, 'DATA', [354]);

        $encodedFromName = encode_mime_header($fromName);
        $encodedReplyName = encode_mime_header($replyToName);
        $encodedSubject = encode_mime_header($subject);

        $headers = [
            'Date: ' . gmdate('r'),
            'Message-ID: <' . bin2hex(random_bytes(16)) . '@' . $ehloHost . '>',
            'From: ' . ($encodedFromName !== '' ? "{$encodedFromName} <{$fromEmail}>" : $fromEmail),
            "To: <{$toEmail}>",
            'Reply-To: ' . ($encodedReplyName !== '' ? "{$encodedReplyName} <{$replyToEmail}>" : $replyToEmail),
            "Subject: {$encodedSubject}",
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: 8bit',
        ];

        $normalizedBody = str_replace(["\r\n", "\r"], "\n", $body);
        $normalizedBody = str_replace("\n", "\r\n", $normalizedBody);
        $stuffedBody = preg_replace('/^\./m', '..', $normalizedBody);

        $rawMessage = implode("\r\n", $headers) . "\r\n\r\n" . $stuffedBody . "\r\n.";
        smtp_command($socket, $rawMessage, [250]);

        @fwrite($socket, "QUIT\r\n");
    } finally {
        fclose($socket);
    }
}

/**
 * Envía correo mediante mail() nativo como respaldo.
 *
 * @throws RuntimeException
 */
function send_via_php_mail(
    string $toEmail,
    string $fromEmail,
    string $fromName,
    string $replyToEmail,
    string $replyToName,
    string $subject,
    string $body
): void {
    $encodedFromName = encode_mime_header($fromName);
    $encodedReplyName = encode_mime_header($replyToName);
    $encodedSubject = encode_mime_header($subject);

    $headers = [
        'From: ' . ($encodedFromName !== '' ? "{$encodedFromName} <{$fromEmail}>" : $fromEmail),
        'Reply-To: ' . ($encodedReplyName !== '' ? "{$encodedReplyName} <{$replyToEmail}>" : $replyToEmail),
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
    ];

    $additionalParams = '-f' . escapeshellarg($fromEmail);
    $sent = @mail($toEmail, $encodedSubject, $body, implode("\r\n", $headers), $additionalParams);
    if (!$sent) {
        throw new RuntimeException('mail() devolvió false.');
    }
}

// 1. Solo método POST
if (strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? '')) !== 'POST') {
    respond_json(405, ['ok' => false, 'error' => 'Method not allowed.']);
}

// 2. Cargar configuración fuera de public_html
$config = load_mail_config();
if ($config === null) {
    respond_json(500, ['ok' => false, 'error' => 'Service temporarily unavailable.']);
}

$transport = strtolower(sanitize_header_value((string) ($config['transport'] ?? 'smtp')));
$fromEmail = sanitize_header_value((string) ($config['from_email'] ?? ''));
$fromName = sanitize_header_value((string) ($config['from_name'] ?? 'Web Grupo Asiaven'));
$toEmail = sanitize_header_value((string) ($config['to_email'] ?? 'proyectos@asiaven.com'));

if (
    !filter_var($fromEmail, FILTER_VALIDATE_EMAIL) ||
    !filter_var($toEmail, FILTER_VALIDATE_EMAIL) ||
    !in_array($transport, ['smtp', 'mail'], true)
) {
    error_log('[asiaven-contact] Configuración inválida: revise transport, from_email y to_email.');
    respond_json(500, ['ok' => false, 'error' => 'Service temporarily unavailable.']);
}

// 3. Validar Origin / Referer
$allowedOrigins = $config['allowed_origins'] ?? ['https://www.asiaven.com', 'https://asiaven.com'];
if (!is_array($allowedOrigins) || count($allowedOrigins) === 0) {
    $allowedOrigins = ['https://www.asiaven.com', 'https://asiaven.com'];
}
$allowedNormalized = [];
foreach ($allowedOrigins as $ao) {
    if (is_string($ao)) {
        $norm = extract_origin($ao);
        if ($norm !== null) {
            $allowedNormalized[] = $norm;
        }
    }
}

$requestOrigin = null;
if (!empty($_SERVER['HTTP_ORIGIN']) && is_string($_SERVER['HTTP_ORIGIN'])) {
    $requestOrigin = extract_origin($_SERVER['HTTP_ORIGIN']);
} elseif (!empty($_SERVER['HTTP_REFERER']) && is_string($_SERVER['HTTP_REFERER'])) {
    $requestOrigin = extract_origin($_SERVER['HTTP_REFERER']);
}

if ($requestOrigin === null || !in_array($requestOrigin, $allowedNormalized, true)) {
    respond_json(403, ['ok' => false, 'error' => 'Forbidden origin.']);
}

// 4. Leer payload JSON o application/x-www-form-urlencoded
$contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
$input = [];
if (strpos($contentType, 'application/json') !== false) {
    $rawBody = file_get_contents('php://input');
    $decoded = is_string($rawBody) ? json_decode($rawBody, true) : null;
    if (!is_array($decoded)) {
        respond_json(400, ['ok' => false, 'error' => 'Invalid JSON payload.']);
    }
    $input = $decoded;
} else {
    $input = $_POST;
}

$lang = (isset($input['lang']) && $input['lang'] === 'en') ? 'en' : 'es';

// 5. Honeypot (si viene con texto, simular 200 OK sin enviar correo)
$honeypot = trim((string) ($input['company_website'] ?? ''));
if ($honeypot !== '') {
    respond_json(200, [
        'ok' => true,
        'message' => $lang === 'en'
            ? 'Thank you. Your message has been sent.'
            : 'Gracias. Tu mensaje fue enviado correctamente.',
    ]);
}

// 6. Tiempo mínimo de llenado (>= 2 segundos)
$startedRaw = $input['form_started_at'] ?? null;
$startedNum = is_numeric($startedRaw) ? (float) $startedRaw : 0.0;
if ($startedNum > 1000000000000) {
    $startedNum = $startedNum / 1000.0;
}
$elapsed = microtime(true) - $startedNum;
if ($startedNum <= 0 || $elapsed < 2.0) {
    respond_json(400, [
        'ok' => false,
        'error' => $lang === 'en'
            ? 'Please wait a moment before submitting the form.'
            : 'Por favor espera un momento antes de enviar el formulario.',
    ]);
}

// 7. Rate limit por IP (máx. 5 envíos / 15 min)
$clientIp = sanitize_header_value((string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'));
if (!check_rate_limit($clientIp, 5, 900)) {
    respond_json(429, [
        'ok' => false,
        'error' => $lang === 'en'
            ? 'Too many requests. Please try again in a few minutes.'
            : 'Demasiados intentos. Por favor intenta nuevamente en unos minutos.',
    ]);
}

// 8. Validación de campos
$name = sanitize_header_value((string) ($input['name'] ?? ''));
$email = sanitize_header_value((string) ($input['email'] ?? ''));
$message = trim(str_replace("\0", '', (string) ($input['message'] ?? '')));
$phone = sanitize_header_value((string) ($input['phone'] ?? ''));
$company = sanitize_header_value((string) ($input['company'] ?? ''));
$subjectField = sanitize_header_value((string) ($input['subject'] ?? ''));
$serviceField = sanitize_header_value((string) ($input['service'] ?? ''));

$allowedSources = ['contactanos', 'en-contact', 'store-contacto-ventas'];
$sourceRaw = sanitize_header_value((string) ($input['source'] ?? 'contactanos'));
$source = in_array($sourceRaw, $allowedSources, true) ? $sourceRaw : 'contactanos';

if ($name === '' || str_len_utf8($name) > 120) {
    respond_json(400, [
        'ok' => false,
        'error' => $lang === 'en'
            ? 'Please enter a valid name (max 120 characters).'
            : 'Por favor ingresa un nombre válido (máximo 120 caracteres).',
    ]);
}

if ($email === '' || str_len_utf8($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond_json(400, [
        'ok' => false,
        'error' => $lang === 'en'
            ? 'Please enter a valid email address.'
            : 'Por favor ingresa un correo electrónico válido.',
    ]);
}

if ($message === '' || str_len_utf8($message) > 4000) {
    respond_json(400, [
        'ok' => false,
        'error' => $lang === 'en'
            ? 'Please enter your message (max 4000 characters).'
            : 'Por favor escribe tu mensaje (máximo 4000 caracteres).',
    ]);
}

if (str_len_utf8($phone) > 40) {
    $phone = substr($phone, 0, 40);
}
if (str_len_utf8($company) > 120) {
    $company = substr($company, 0, 120);
}
if (str_len_utf8($subjectField) > 180) {
    $subjectField = substr($subjectField, 0, 180);
}
if (str_len_utf8($serviceField) > 120) {
    $serviceField = substr($serviceField, 0, 120);
}

// 9. Construir asunto y cuerpo
$topic = $subjectField !== '' ? $subjectField : ($serviceField !== '' ? $serviceField : 'Consulta Web');
$mailSubject = "[Web Asiaven] {$topic} — {$name}";

$bodyLines = [
    'Nueva consulta recibida desde www.asiaven.com',
    '================================================',
    'Origen:   ' . $source,
    'Idioma:   ' . strtoupper($lang),
    'Nombre:   ' . $name,
    'Correo:   ' . $email,
    'Teléfono: ' . ($phone !== '' ? $phone : 'No indicado'),
    'Empresa:  ' . ($company !== '' ? $company : 'No indicada'),
    'Asunto / Servicio: ' . ($topic !== '' ? $topic : 'No indicado'),
    '------------------------------------------------',
    'Mensaje:',
    $message,
    '------------------------------------------------',
    'Fecha (UTC): ' . gmdate('Y-m-d H:i:s') . ' UTC',
    'IP:          ' . $clientIp,
];
$mailBody = implode("\n", $bodyLines);

// 10. Enviar correo
try {
    if ($transport === 'smtp') {
        send_via_smtp($config, $toEmail, $fromEmail, $fromName, $email, $name, $mailSubject, $mailBody);
    } else {
        send_via_php_mail($toEmail, $fromEmail, $fromName, $email, $name, $mailSubject, $mailBody);
    }
} catch (Throwable $e) {
    error_log('[asiaven-contact] Error al enviar correo (' . $transport . '): ' . $e->getMessage());
    respond_json(500, [
        'ok' => false,
        'error' => $lang === 'en'
            ? 'We could not send your message right now. Please write directly to proyectos@asiaven.com.'
            : 'No pudimos enviar tu mensaje en este momento. Por favor escríbenos directamente a proyectos@asiaven.com.',
    ]);
}

respond_json(200, [
    'ok' => true,
    'message' => $lang === 'en'
        ? 'Your message has been sent successfully. Our team will get back to you shortly.'
        : 'Tu mensaje fue enviado correctamente. Nuestro equipo se pondrá en contacto contigo pronto.',
]);
