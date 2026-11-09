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
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'db_config.php';
require_once 'jwt_helper.php';

$method = $_SERVER['REQUEST_METHOD'];

// FIFO Logic: Delete blogs older than 3 months automatically
try {
    $pdo->query("DELETE FROM blogs WHERE created_at < DATE_SUB(NOW(), INTERVAL 3 MONTH)");
} catch (PDOException $e) {
    // Ignore error if table doesn't exist yet
}

if ($method === 'GET') {
    // Anyone can read blogs
    $stmt = $pdo->query("SELECT blogs.*, users.full_name as author_name, users.designation as author_role FROM blogs JOIN users ON blogs.author_id = users.id ORDER BY created_at DESC");
    $blogs = $stmt->fetchAll();
    echo json_encode($blogs);

} elseif ($method === 'DELETE') {
    $token = getBearerToken();
    if (!$token) {
        http_response_code(401);
        echo json_encode(["error" => "Unauthorized"]);
        exit;
    }
    $payload = verifyJWT($token, JWT_SECRET);
    if (!$payload || ($payload['designation'] !== 'Pastor' && $payload['designation'] !== 'Developer')) {
        http_response_code(403);
        echo json_encode(["error" => "Forbidden: Only Pastors or Developers can delete blogs"]);
        exit;
    }

    $data = json_decode(file_get_contents("php://input"), true);
    $id = $data['id'] ?? null;
    
    if (!$id) {
        http_response_code(400);
        echo json_encode(["error" => "Missing blog ID"]);
        exit;
    }

    $stmt = $pdo->prepare("DELETE FROM blogs WHERE id = ?");
    $stmt->execute([$id]);
    
    if ($payload['designation'] === 'Developer') {
        logDeveloperAction($pdo, $payload['email'], 'DELETE', 'blogs', "Deleted blog ID {$id}");
    }
    
    echo json_encode(["message" => "Blog deleted successfully"]);

} elseif ($method === 'POST') {
    // Only Pastors can post/edit blogs
    $token = getBearerToken();
    if (!$token) {
        http_response_code(401);
        echo json_encode(["error" => "Unauthorized"]);
        exit;
    }

    $payload = verifyJWT($token, JWT_SECRET);
    if (!$payload || ($payload['designation'] !== 'Pastor' && $payload['designation'] !== 'Developer')) {
        http_response_code(403);
        echo json_encode(["error" => "Forbidden: Only Pastors or Developers can post blogs"]);
        exit;
    }

    $id = $_POST['id'] ?? null;
    $title = $_POST['title'] ?? '';
    $content = $_POST['content'] ?? '';
    $custom_author = $_POST['custom_author'] ?? 'Pastor';
    
    $has_attachment = (isset($_FILES['image1']) && $_FILES['image1']['error'] === UPLOAD_ERR_OK) ||
                      (isset($_FILES['image2']) && $_FILES['image2']['error'] === UPLOAD_ERR_OK) ||
                      (isset($_FILES['pdf']) && $_FILES['pdf']['error'] === UPLOAD_ERR_OK);

    if ((!$title || !$content) && !$has_attachment) {
        http_response_code(400);
        echo json_encode(["error" => "Please provide either title & content, or an attachment"]);
        exit;
    }

    $target_dir = "../uploads/blogs/";
    if (!is_dir($target_dir)) @mkdir($target_dir, 0777, true);

    function handleUpload($fileInputName, $targetDir) {
        if (isset($_FILES[$fileInputName]) && $_FILES[$fileInputName]['error'] === UPLOAD_ERR_OK) {
            $allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            $allowedPdfTypes   = ['application/pdf'];
            $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf'];

            $tmpName  = $_FILES[$fileInputName]['tmp_name'];
            $origName = $_FILES[$fileInputName]['name'];
            $ext      = strtolower(pathinfo($origName, PATHINFO_EXTENSION));

            // Validate extension
            if (!in_array($ext, $allowedExtensions, true)) {
                return null; // Silently reject disallowed extensions
            }

            // Validate MIME type safely across all PHP runtime environments
            $mimeType = null;
            if (class_exists('finfo')) {
                $finfo    = new finfo(FILEINFO_MIME_TYPE);
                $mimeType = $finfo->file($tmpName);
            } elseif (function_exists('mime_content_type')) {
                $mimeType = @mime_content_type($tmpName);
            }
            if (!$mimeType) {
                $mimeType = $_FILES[$fileInputName]['type'] ?? '';
            }
            $allowed  = array_merge($allowedImageTypes, $allowedPdfTypes);
            if (!empty($mimeType) && !in_array($mimeType, $allowed, true)) {
                return null;
            }

            // Limit file size to 5 MB
            if ($_FILES[$fileInputName]['size'] > 5 * 1024 * 1024) {
                return null;
            }

            $fileName    = time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
            $target_file = $targetDir . $fileName;
            if (move_uploaded_file($tmpName, $target_file)) {
                return "/uploads/blogs/" . $fileName;
            }
        }
        return null;
    }

    try {
        // UPDATE MODE
        if ($id) {
            $stmt = $pdo->prepare("SELECT * FROM blogs WHERE id = ?");
            $stmt->execute([$id]);
            $existing = $stmt->fetch();
            if (!$existing) {
                http_response_code(404);
                echo json_encode(["error" => "Blog not found"]);
                exit;
            }

            $image1_path = handleUpload('image1', $target_dir) ?? $existing['image1_path'];
            $image2_path = handleUpload('image2', $target_dir) ?? $existing['image2_path'];
            $pdf_path = handleUpload('pdf', $target_dir) ?? $existing['pdf_path'];

            $stmt = $pdo->prepare("UPDATE blogs SET title = ?, content = ?, image1_path = ?, image2_path = ?, pdf_path = ?, custom_author = ? WHERE id = ?");
            $stmt->execute([$title, $content, $image1_path, $image2_path, $pdf_path, $custom_author, $id]);
            
            if ($payload['designation'] === 'Developer') {
                logDeveloperAction($pdo, $payload['email'], 'UPDATE', 'blogs', "Updated blog ID {$id}");
            }
            
            echo json_encode(["message" => "Blog updated successfully"]);
        } 
        // INSERT MODE
        else {
            $image1_path = handleUpload('image1', $target_dir);
            $image2_path = handleUpload('image2', $target_dir);
            $pdf_path = handleUpload('pdf', $target_dir);

            $stmt = $pdo->prepare("INSERT INTO blogs (title, content, image1_path, image2_path, pdf_path, author_id, custom_author) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([$title, $content, $image1_path, $image2_path, $pdf_path, $payload['id'], $custom_author]);
            
            $new_id = $pdo->lastInsertId();
            if ($payload['designation'] === 'Developer') {
                logDeveloperAction($pdo, $payload['email'], 'INSERT', 'blogs', "Created new blog ID {$new_id}");
            }
            
            echo json_encode(["message" => "Blog created successfully", "id" => $new_id]);
        }
    } catch (PDOException $e) {
        error_log('blogs.php PDO error: ' . $e->getMessage());
        http_response_code(500);
        echo json_encode(["error" => "A database error occurred. Please try again later."]);
    }
}
?>
