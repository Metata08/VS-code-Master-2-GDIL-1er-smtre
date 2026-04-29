<?php
require_once __DIR__ . '/config.php';
header('Content-Type: application/json');

try {
  // Champs texte
  $titre = trim($_POST['titre'] ?? '');
  $description = trim($_POST['description'] ?? '');
  $lieu = trim($_POST['lieu'] ?? '');
  $userId = trim($_POST['user_id'] ?? '');

  if ($titre === '' || $description === '' || $lieu === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'bad_request', 'message' => 'Champs requis manquants']);
    exit;
  }

  // Upload image optionnel
  $imageUrl = null;
  if (!empty($_FILES['image']['name'])) {
    $uploadsDir = __DIR__ . '/uploads';
    if (!is_dir($uploadsDir)) { mkdir($uploadsDir, 0755, true); }

    $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
    $ext = strtolower($ext);
    $allowed = ['jpg','jpeg','png','webp'];
    if (!in_array($ext, $allowed)) { $ext = 'jpg'; } // force jpeg par défaut

    $filename = 'inc_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    $target = $uploadsDir . '/' . $filename;

    if (!move_uploaded_file($_FILES['image']['tmp_name'], $target)) {
      throw new RuntimeException('upload_failed');
    }

    // Construire l’URL publique (adapter le domaine)
    $base = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http')
            . '://' . $_SERVER['HTTP_HOST']
            . rtrim(dirname($_SERVER['PHP_SELF']), '/\\');
    $imageUrl = $base . '/uploads/' . $filename;
  }

  // Insert
  $stmt = $pdo->prepare('
    INSERT INTO incidents (titre, description, lieu, image_url, user_id)
    VALUES (:titre, :description, :lieu, :image_url, :user_id)
  ');
  $stmt->execute([
    ':titre' => $titre,
    ':description' => $description,
    ':lieu' => $lieu,
    ':image_url' => $imageUrl,
    ':user_id' => $userId ?: null,
  ]);

  echo json_encode(['ok' => true, 'id' => $pdo->lastInsertId(), 'image_url' => $imageUrl]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'server_error', 'message' => $e->getMessage()]);
}
