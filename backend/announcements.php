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
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'db_config.php';
require_once 'jwt_helper.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT announcements.*, users.full_name as author_name, users.designation as author_role FROM announcements JOIN users ON announcements.author_id = users.id ORDER BY created_at DESC");
    $announcements = $stmt->fetchAll();
    echo json_encode($announcements);
} elseif ($method === 'POST') {
    // Only Secretary can post announcements
    $token = getBearerToken();
    if (!$token) {
        http_response_code(401);
        echo json_encode(["error" => "Unauthorized"]);
        exit;
    }

    $payload = verifyJWT($token, JWT_SECRET);
    if (!$payload || ($payload['designation'] !== 'Secretary' && $payload['designation'] !== 'Developer')) {
        http_response_code(403);
        echo json_encode(["error" => "Forbidden: Only Secretary or Developers can post announcements"]);
        exit;
    }

    $title = $_POST['title'] ?? '';
    $content = $_POST['content'] ?? '';
    $media_type = $_POST['media_type'] ?? 'none';
    $media_path = null;

    if (isset($_FILES['media'])) {
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'webm', 'ogg', 'mov'];
        $allowedMimeTypes  = [
            'image/jpeg', 'image/png', 'image/gif', 'image/webp',
            'video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'
        ];

        $target_dir = "../uploads/announcements/";
        if (!is_dir($target_dir)) @mkdir($target_dir, 0755, true);

        $origName = $_FILES['media']['name'];
        $ext      = strtolower(pathinfo($origName, PATHINFO_EXTENSION));

        if (!in_array($ext, $allowedExtensions, true)) {
            http_response_code(400);
            echo json_encode(["error" => "File type not allowed."]);
            exit;
        }

        // Validate actual MIME safely across all PHP runtime environments
        $mimeType = null;
        if (class_exists('finfo')) {
            $finfo    = new finfo(FILEINFO_MIME_TYPE);
            $mimeType = $finfo->file($_FILES['media']['tmp_name']);
        } elseif (function_exists('mime_content_type')) {
            $mimeType = @mime_content_type($_FILES['media']['tmp_name']);
        }
        if (!$mimeType) {
            $mimeType = $_FILES['media']['type'] ?? '';
        }
        if (!empty($mimeType) && !in_array($mimeType, $allowedMimeTypes, true)) {
            http_response_code(400);
            echo json_encode(["error" => "File content does not match its extension."]);
            exit;
        }

        // 20 MB limit for media
        if ($_FILES['media']['size'] > 20 * 1024 * 1024) {
            http_response_code(400);
            echo json_encode(["error" => "File exceeds the 20 MB size limit."]);
            exit;
        }

        $fileName    = time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
        $target_file = $target_dir . $fileName;

        if (move_uploaded_file($_FILES['media']['tmp_name'], $target_file)) {
            $media_path = "/uploads/announcements/" . $fileName;
            if (in_array($ext, ['mp4', 'webm', 'ogg', 'mov'])) {
                $media_type = 'video';
            } else {
                $media_type = 'image';
            }
        }
    } else {
        // Fallback to JSON payload if no file is uploaded
        $data = json_decode(file_get_contents("php://input"), true);
        $title = $title ?: ($data['title'] ?? '');
        $content = $content ?: ($data['content'] ?? '');
        $media_type = $data['media_type'] ?? 'none';
        $media_path = $data['media_path'] ?? null;
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO announcements (title, content, media_type, media_path, author_id) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$title, $content, $media_type, $media_path, $payload['id']]);
        
        $new_id = $pdo->lastInsertId();
        if ($payload['designation'] === 'Developer') {
            logDeveloperAction($pdo, $payload['email'], 'INSERT', 'announcements', "Created new announcement ID {$new_id}");
        }
        
        echo json_encode(["message" => "Announcement created successfully", "id" => $new_id]);
    } catch (PDOException $e) {
        error_log('announcements.php PDO error: ' . $e->getMessage());
        http_response_code(500);
        echo json_encode(["error" => "A database error occurred. Please try again later."]);
    }
}
?>
