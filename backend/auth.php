<?php
// Restrict CORS to known trusted origins with safe development fallback
$allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
    'https://www.unionchurch.in',
    'https://unionchurch.in',
];
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($requestOrigin !== '' && (in_array($requestOrigin, $allowedOrigins, true) || preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#', $requestOrigin))) {
    header('Access-Control-Allow-Origin: ' . $requestOrigin);
    header('Vary: Origin');
} else {
    header('Access-Control-Allow-Origin: *');
}

header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'db_config.php';
require_once 'jwt_helper.php';

$action = $_GET['action'] ?? '';
$data = json_decode(file_get_contents("php://input"), true);

if ($action === 'register') {
    // Verify reCAPTCHA
    $recaptchaToken = $data['recaptcha_token'] ?? '';
    if (!$recaptchaToken) {
        http_response_code(400);
        echo json_encode(["error" => "Missing reCAPTCHA token"]);
        exit;
    }
    $secretKey = $_ENV['RECAPTCHA_SECRET_KEY'] ?? '';
    $verifyResponse = file_get_contents("https://www.google.com/recaptcha/api/siteverify?secret={$secretKey}&response={$recaptchaToken}");
    $responseData = json_decode($verifyResponse);
    if (!$responseData->success) {
        http_response_code(403);
        echo json_encode(["error" => "reCAPTCHA verification failed. Please try again."]);
        exit;
    }
    
    $fullName = $data['full_name'] ?? '';
    $designation = $data['designation'] ?? ''; // Pastor, Secretary, Developer
    $email = $data['email'] ?? '';
    $mobile = $data['mobile'] ?? '';
    $password = $data['password'] ?? '';

    if (!$fullName || !$designation || !$password || (!$email && !$mobile)) {
        http_response_code(400);
        echo json_encode(["error" => "Missing required fields"]);
        exit;
    }

    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    try {
        $stmt = $pdo->prepare("INSERT INTO users (full_name, designation, email, mobile, password_hash) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$fullName, $designation, $email ?: null, $mobile ?: null, $hashedPassword]);
        echo json_encode(["message" => "Registration successful"]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["error" => "Email or mobile may already exist"]);
    }
} elseif ($action === 'login') {
    // ----- Brute-force rate limiting: max 10 failed attempts per IP per 15 minutes -----
    $loginIp = getClientIP();
    $windowSeconds = 900; // 15 minutes
    $maxAttempts   = 10;

    try {
        // Clean up old records first
        $pdo->prepare("DELETE FROM login_attempts WHERE attempted_at < DATE_SUB(NOW(), INTERVAL ? SECOND)")
            ->execute([$windowSeconds]);

        $stmt = $pdo->prepare("SELECT COUNT(*) FROM login_attempts WHERE ip_address = ? AND attempted_at > DATE_SUB(NOW(), INTERVAL ? SECOND)");
        $stmt->execute([$loginIp, $windowSeconds]);
        $attemptCount = (int) $stmt->fetchColumn();

        if ($attemptCount >= $maxAttempts) {
            http_response_code(429);
            echo json_encode(["error" => "Too many failed login attempts. Please wait 15 minutes before trying again."]);
            exit;
        }
    } catch (PDOException $e) {
        // If the table doesn't exist yet, we skip rate limiting gracefully
        error_log('auth.php rate-limit table missing: ' . $e->getMessage());
    }

    // Verify reCAPTCHA
    $recaptchaToken = $data['recaptcha_token'] ?? '';
    if (!$recaptchaToken) {
        http_response_code(400);
        echo json_encode(["error" => "Missing reCAPTCHA token"]);
        exit;
    }
    $secretKey = $_ENV['RECAPTCHA_SECRET_KEY'] ?? '';
    $verifyResponse = file_get_contents("https://www.google.com/recaptcha/api/siteverify?secret={$secretKey}&response={$recaptchaToken}");
    $responseData = json_decode($verifyResponse);
    if (!$responseData->success) {
        http_response_code(403);
        echo json_encode(["error" => "reCAPTCHA verification failed. Please try again."]);
        exit;
    }

    $identifier = $data['identifier'] ?? ''; // Can be email or mobile
    $password = $data['password'] ?? '';

    if (!$identifier || !$password) {
        http_response_code(400);
        echo json_encode(["error" => "Missing identifier or password"]);
        exit;
    }

    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ? OR mobile = ?");
    $stmt->execute([$identifier, $identifier]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password_hash'])) {
        // Clear failed attempts upon successful login
        try {
            $pdo->prepare("DELETE FROM login_attempts WHERE ip_address = ?")->execute([$loginIp]);
        } catch (PDOException $e) {
            // Ignore if table does not exist
        }

        $payload = [
            'id' => $user['id'],
            'full_name' => $user['full_name'],
            'designation' => $user['designation']
        ];
        $token = generateJWT($payload, JWT_SECRET);
        
        // Remove password hash from response
        unset($user['password_hash']);
        
        echo json_encode(["message" => "Login successful", "token" => $token, "user" => $user]);
    } else {
        // Log the failed attempt for rate-limiting
        try {
            $pdo->prepare("INSERT INTO login_attempts (ip_address, attempted_at) VALUES (?, NOW())")
                ->execute([$loginIp]);
        } catch (PDOException $e) {
            error_log('auth.php: failed to log attempt: ' . $e->getMessage());
        }
        http_response_code(401);
        echo json_encode(["error" => "Invalid credentials"]);
    }
} else {
    http_response_code(404);
    echo json_encode(["error" => "Invalid action"]);
}
?>
