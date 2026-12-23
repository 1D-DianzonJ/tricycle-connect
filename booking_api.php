<?php
header('Content-Type: application/json');
include 'db.php';
$action = $_POST['action'] ?? $_GET['action'] ?? '';

if ($action === 'create') {
    $conn->query("UPDATE bookings SET status = 'cancelled' WHERE status IN ('searching','accepted','arrived','ongoing')");
    $stmt = $conn->prepare("INSERT INTO bookings (passenger_name, pickup_location, dropoff_location, fare, status) VALUES ('Jessa Dela Cruz', ?, ?, ?, 'searching')");
    $stmt->bind_param("ssd", $_POST['pickup'], $_POST['dropoff'], $_POST['fare']);
    $stmt->execute();
    echo json_encode(['success' => true, 'id' => $conn->insert_id]);
} elseif ($action === 'status') {
    $res = $conn->query("SELECT * FROM bookings WHERE status IN ('searching','accepted','arrived','ongoing') ORDER BY id DESC LIMIT 1");
    echo json_encode($row = $res->fetch_assoc() ? ['active' => true, 'booking' => $row] : ['active' => false]);
} elseif ($action === 'update') {
    $stmt = $conn->prepare("UPDATE bookings SET status = ? WHERE id = ?");
    $stmt->bind_param("si", $_POST['status'], $_POST['id']);
    $stmt->execute();
    echo json_encode(['success' => true]);
}

elseif ($action === 'list') {
    $res = $conn->query("SELECT * FROM bookings ORDER BY id DESC LIMIT 20");
    $rows = [];
    while ($r = $res->fetch_assoc()) {
        $rows[] = $r;
    }
    echo json_encode(['bookings' => $rows]);
}

?>
