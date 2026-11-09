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
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Cache-Control: post-check=0, pre-check=0", false);
header("Pragma: no-cache");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'db_config.php';
require_once 'jwt_helper.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT weekly_notices.*, users.full_name as author_name FROM weekly_notices JOIN users ON weekly_notices.author_id = users.id ORDER BY release_date DESC, created_at DESC");
    $notices = $stmt->fetchAll();
    echo json_encode($notices);
} elseif ($method === 'DELETE') {
    $token = getBearerToken();
    if (!$token) {
        http_response_code(401);
        echo json_encode(["error" => "Unauthorized"]);
        exit;
    }
    $payload = verifyJWT($token, JWT_SECRET);
    if (!$payload || ($payload['designation'] !== 'Secretary' && $payload['designation'] !== 'Developer')) {
        http_response_code(403);
        echo json_encode(["error" => "Forbidden: Only Secretary or Developers can delete notices"]);
        exit;
    }

    $data = json_decode(file_get_contents("php://input"), true);
    $id = $data['id'] ?? null;

    if (!$id) {
        http_response_code(400);
        echo json_encode(["error" => "Missing notice ID"]);
        exit;
    }

    $stmt = $pdo->prepare("DELETE FROM weekly_notices WHERE id = ?");
    $stmt->execute([$id]);

    if ($payload['designation'] === 'Developer') {
        logDeveloperAction($pdo, $payload['email'], 'DELETE', 'weekly_notices', "Deleted notice ID {$id}");
    }

    echo json_encode(["message" => "Notice deleted successfully"]);

} elseif ($method === 'POST') {
    $token = getBearerToken();
    if (!$token) {
        http_response_code(401);
        echo json_encode(["error" => "Unauthorized"]);
        exit;
    }

    $payload = verifyJWT($token, JWT_SECRET);
    if (!$payload || ($payload['designation'] !== 'Secretary' && $payload['designation'] !== 'Developer')) {
        http_response_code(403);
        echo json_encode(["error" => "Forbidden: Only Secretary or Developers can post notices"]);
        exit;
    }

    $id = $_POST['id'] ?? null;
    $release_date = $_POST['release_date'] ?? '';
    $notices_json = $_POST['notices_json'] ?? '[]';

    if (!$release_date) {
        http_response_code(400);
        echo json_encode(["error" => "Missing release date"]);
        exit;
    }

    $target_dir = __DIR__ . "/uploads/weekly_notices/";
    if (!is_dir($target_dir))
        @mkdir($target_dir, 0755, true);

    // Allowed document/image extensions for weekly notices
    $allowedDocExtensions = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'webp'];
    $allowedDocMimes      = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg', 'image/png', 'image/webp',
    ];

    function handleUploads($fileInputName, $targetDir)
    {
        $allowedExtensions = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'webp'];
        $allowedMimes      = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'image/jpeg', 'image/png', 'image/webp',
        ];
        $uploadedPaths = [];
        if (isset($_FILES[$fileInputName])) {
            $files = $_FILES[$fileInputName];
            if (is_array($files['name'])) {
                for ($i = 0; $i < count($files['name']); $i++) {
                    if ($files['error'][$i] === UPLOAD_ERR_OK) {
                        $ext  = strtolower(pathinfo($files['name'][$i], PATHINFO_EXTENSION));
                        if (!in_array($ext, $allowedExtensions, true)) continue;
                        $mime = null;
                        if (class_exists('finfo')) {
                            $finfo = new finfo(FILEINFO_MIME_TYPE);
                            $mime  = $finfo->file($files['tmp_name'][$i]);
                        } elseif (function_exists('mime_content_type')) {
                            $mime  = @mime_content_type($files['tmp_name'][$i]);
                        }
                        if (!$mime) {
                            $mime = $files['type'][$i] ?? '';
                        }
                        if (!empty($mime) && !in_array($mime, $allowedMimes, true)) continue;
                        // 10 MB limit
                        if ($files['size'][$i] > 10 * 1024 * 1024) continue;

                        $fileName    = time() . '_' . $i . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
                        $target_file = $targetDir . $fileName;
                        if (move_uploaded_file($files['tmp_name'][$i], $target_file)) {
                            $uploadedPaths[] = "/uploads/weekly_notices/" . $fileName;
                        }
                    }
                }
            } else {
                if ($files['error'] === UPLOAD_ERR_OK) {
                    $ext  = strtolower(pathinfo($files['name'], PATHINFO_EXTENSION));
                    if (in_array($ext, $allowedExtensions, true)) {
                        $mime = null;
                        if (class_exists('finfo')) {
                            $finfo = new finfo(FILEINFO_MIME_TYPE);
                            $mime  = $finfo->file($files['tmp_name']);
                        } elseif (function_exists('mime_content_type')) {
                            $mime  = @mime_content_type($files['tmp_name']);
                        }
                        if (!$mime) {
                            $mime = $files['type'] ?? '';
                        }
                        if ((empty($mime) || in_array($mime, $allowedMimes, true)) && $files['size'] <= 10 * 1024 * 1024) {
                            $fileName    = time() . '_0_' . bin2hex(random_bytes(4)) . '.' . $ext;
                            $target_file = $targetDir . $fileName;
                            if (move_uploaded_file($files['tmp_name'], $target_file)) {
                                $uploadedPaths[] = "/uploads/weekly_notices/" . $fileName;
                            }
                        }
                    }
                }
            }
        }
        return $uploadedPaths;
    }

    $newDocs = handleUploads('documents', $target_dir);

    // Handle individual notice attachments
    $noticesArray = json_decode($notices_json, true) ?? [];

    try {
        if ($id) {
            $stmt = $pdo->prepare("SELECT documents_json, notices_json FROM weekly_notices WHERE id = ?");
            $stmt->execute([$id]);
            $existing = $stmt->fetch();
            if (!$existing) {
                http_response_code(404);
                echo json_encode(["error" => "Notice not found"]);
                exit;
            }

            $existingDocs = json_decode($existing['documents_json'] ?? '[]', true);
            if (!is_array($existingDocs))
                $existingDocs = [];
            $existingNotices = json_decode($existing['notices_json'] ?? '[]', true);
            if (!is_array($existingNotices))
                $existingNotices = [];

            // Either replace docs if new ones uploaded, or keep existing
            $finalDocs = !empty($newDocs) ? $newDocs : $existingDocs;

            foreach ($noticesArray as $idx => &$notice) {
                $noticeFileKey = 'notice_file_' . $idx;
                $noticeDoc = handleUploads($noticeFileKey, $target_dir);
                if (!empty($noticeDoc)) {
                    $notice['attachment'] = $noticeDoc[0];
                } else {
                    // Find existing attachment if it exists
                    // We match by index since notices are ordered
                    if (isset($existingNotices[$idx]['attachment'])) {
                        $notice['attachment'] = $existingNotices[$idx]['attachment'];
                    }
                }
            }
            $notices_json_final = json_encode($noticesArray);

            $stmt = $pdo->prepare("UPDATE weekly_notices SET release_date = ?, documents_json = ?, notices_json = ? WHERE id = ?");
            $stmt->execute([$release_date, json_encode($finalDocs), $notices_json_final, $id]);

            if ($payload['designation'] === 'Developer') {
                logDeveloperAction($pdo, $payload['email'], 'UPDATE', 'weekly_notices', "Updated notice ID {$id}");
            }

            echo json_encode(["message" => "Notice updated successfully"]);
        } else {
            foreach ($noticesArray as $idx => &$notice) {
                $noticeFileKey = 'notice_file_' . $idx;
                $noticeDoc = handleUploads($noticeFileKey, $target_dir);
                if (!empty($noticeDoc)) {
                    $notice['attachment'] = $noticeDoc[0];
                }
            }
            $notices_json_final = json_encode($noticesArray);

            $stmt = $pdo->prepare("INSERT INTO weekly_notices (release_date, documents_json, notices_json, author_id) VALUES (?, ?, ?, ?)");
            $stmt->execute([$release_date, json_encode($newDocs), $notices_json_final, $payload['id']]);

            $new_id = $pdo->lastInsertId();
            if ($payload['designation'] === 'Developer') {
                logDeveloperAction($pdo, $payload['email'], 'INSERT', 'weekly_notices', "Created new notice ID {$new_id}");
            }

            echo json_encode(["message" => "Notice created successfully", "id" => $new_id]);
        }
    } catch (PDOException $e) {
        error_log('weekly_notices.php PDO error: ' . $e->getMessage());
        http_response_code(500);
        echo json_encode(["error" => "A database error occurred. Please try again later."]);
    }
}
?>