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

// Include PHPMailer
require 'libs/PHPMailer/src/Exception.php';
require 'libs/PHPMailer/src/PHPMailer.php';
require 'libs/PHPMailer/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

$action = $_GET['action'] ?? '';
$data = json_decode(file_get_contents("php://input"), true);

$allowed_emails_str = $_ENV['ALLOWED_DEVELOPER_EMAILS'] ?? '';
$allowed_emails = array_map('trim', explode(',', $allowed_emails_str));

function logAttempt($pdo, $email, $status) {
    $ip = getClientIP();
    $stmt = $pdo->prepare("INSERT INTO developer_login_logs (email, ip_address, status) VALUES (?, ?, ?)");
    $stmt->execute([$email, $ip, $status]);
}

if ($action === 'verify_credentials') {
    $email = $data['email'] ?? '';
    $password = $data['password'] ?? '';
    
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

    if (!in_array($email, $allowed_emails)) {
        http_response_code(403);
        echo json_encode(["error" => "This email is not registered for developer access."]);
        exit;
    }

    $stmt = $pdo->query("SELECT setting_value FROM developer_settings WHERE setting_key = 'developer_common_password'");
    $setting = $stmt->fetch();

    if (!$setting || !password_verify($password, $setting['setting_value'])) {
        logAttempt($pdo, $email, "Failed (Wrong Password)");
        http_response_code(401);
        echo json_encode(["error" => "Invalid credentials."]);
        exit;
    }

    // Generate 6-digit OTP (cryptographically secure)
    $otp = sprintf("%06d", random_int(0, 999999));
    $hashed_otp = password_hash($otp, PASSWORD_DEFAULT);
    $expires_at = date('Y-m-d H:i:s', strtotime('+5 minutes'));

    // Store in DB
    $stmt = $pdo->prepare("INSERT INTO developer_otps (email, hashed_otp, expires_at) VALUES (?, ?, ?)");
    $stmt->execute([$email, $hashed_otp, $expires_at]);

    // Send email via PHPMailer
    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host       = $_ENV['SMTP_HOST'] ?? 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = $_ENV['SMTP_USER'] ?? 'cocbhubaneswar@gmail.com';
        $mail->Password   = $_ENV['SMTP_PASS'] ?? '';
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port       = 465;

        $mail->setFrom($mail->Username, 'Developer Auth System');
        $mail->addAddress($email);

        $mail->isHTML(true);
        $mail->Subject = 'Developer Access OTP - Church of Christ';
        
        $year = date('Y');
        $mail->Body = <<<HTML
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
</head>
<body style="font-family: Arial, sans-serif; background-color: #f4f4f5; margin: 0; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
        <div style="background-color: #991b1b; color: #ffffff; padding: 24px; text-align: center;">
            <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">Church of Christ</h1>
        </div>
        <div style="padding: 40px 30px; text-align: center; color: #333333;">
            <h2 style="margin-top: 0; color: #1e293b;">Developer Authentication</h2>
            <p style="font-size: 16px; line-height: 1.6; margin-bottom: 24px; color: #475569;">
                A request was made to access the developer portal. Please copy the following One-Time Password (OTP) to securely log in. It is valid for the next <strong>5 minutes</strong>.
            </p>
            <div style="background-color: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 8px; padding: 20px; margin: 0 auto 20px auto; max-width: 300px;">
                <p style="font-family: 'Courier New', Courier, monospace; font-size: 40px; font-weight: bold; color: #991b1b; letter-spacing: 8px; margin: 0; user-select: all;">{$otp}</p>
            </div>
            
            <div style="margin-bottom: 30px;">
                <a href="#copy" onclick="navigator.clipboard.writeText('{$otp}'); document.getElementById('copy-msg').style.display='inline-block'; return false;" style="display: inline-block; background-color: #991b1b; color: #ffffff; text-decoration: none; padding: 10px 24px; border-radius: 6px; font-weight: bold; font-size: 14px; cursor: pointer; vertical-align: middle;">
                    Copy OTP
                </a>
                <span id="copy-msg" style="display: none; color: #15803d; font-weight: bold; font-size: 14px; margin-left: 12px; vertical-align: middle;">
                    ✓ OTP Copied!
                </span>
            </div>

            <p style="font-size: 14px; color: #64748b; margin-bottom: 0;">
                If you did not request this OTP, you can safely ignore this email.
            </p>
        </div>
        <div style="background-color: #f8fafc; padding: 20px; text-align: center; color: #94a3b8; font-size: 12px; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0;">&copy; {$year} Church of Christ, Union Church Bhubaneswar. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
HTML;

        $mail->send();
        echo json_encode(["message" => "OTP sent successfully."]);
    } catch (Exception $e) {
        error_log('developer_auth.php mailer error: ' . $mail->ErrorInfo);
        http_response_code(500);
        echo json_encode(["error" => "Failed to send OTP. Please try again or contact your system administrator."]);
    }
} elseif ($action === 'verify_otp') {
    $email = $data['email'] ?? '';
    $otp = $data['otp'] ?? '';

    if (!in_array($email, $allowed_emails)) {
        http_response_code(403);
        echo json_encode(["error" => "This email is not registered."]);
        exit;
    }

    // Fetch the latest OTP for this email
    $stmt = $pdo->prepare("SELECT id, hashed_otp, expires_at FROM developer_otps WHERE email = ? ORDER BY created_at DESC LIMIT 1");
    $stmt->execute([$email]);
    $record = $stmt->fetch();

    if ($record) {
        if (strtotime($record['expires_at']) < time()) {
            logAttempt($pdo, $email, "Failed (Expired OTP)");
            http_response_code(401);
            echo json_encode(["error" => "OTP has expired."]);
            exit;
        }

        if (password_verify($otp, $record['hashed_otp'])) {
            // Success
            $pdo->prepare("DELETE FROM developer_otps WHERE email = ?")->execute([$email]);
            logAttempt($pdo, $email, "Success");

            // Generate JWT (Assuming id = 999 for developers since they aren't strictly in users table anymore)
            $payload = [
                'id' => 999,
                'email' => $email,
                'full_name' => 'Developer',
                'designation' => 'Developer'
            ];
            $token = generateJWT($payload, JWT_SECRET);
            
            echo json_encode(["message" => "Login successful", "token" => $token, "user" => $payload]);
        } else {
            logAttempt($pdo, $email, "Failed (Invalid OTP)");
            http_response_code(401);
            echo json_encode(["error" => "Invalid OTP."]);
        }
    } else {
        logAttempt($pdo, $email, "Failed (No OTP Record)");
        http_response_code(401);
        echo json_encode(["error" => "No OTP requested or expired."]);
    }
} else {
    http_response_code(404);
    echo json_encode(["error" => "Invalid action"]);
}
?>
