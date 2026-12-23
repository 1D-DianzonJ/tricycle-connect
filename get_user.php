<?php
session_start();
header('Content-Type: application/json');
include 'db.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['logged_in' => false]);
    exit();
}

$id = $_SESSION['user_id'];
$stmt = $conn->prepare("SELECT fullname, identifier, role, created_at FROM users WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$res = $stmt->get_result();

if ($row = $res->fetch_assoc()) {
    echo json_encode(['logged_in' => true, 'user' => $row]);
} else {
    echo json_encode(['logged_in' => false]);
}
?>
