<?php
session_start();
include 'db.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $role = trim($_POST['role'] ?? '');
    $identifier = trim($_POST['identifier'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($role) || empty($identifier) || empty($password)) {
        header("Location: login.html?status=error&msg=" . urlencode("Please select Driver or Passenger first."));
        exit();
    }

    $stmt = $conn->prepare("SELECT id, fullname, password, role FROM users WHERE identifier = ? AND role = ?");
    $stmt->bind_param("ss", $identifier, $role);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        if (password_verify($password, $row['password'])) {
            $_SESSION['user_id'] = $row['id'];
            $_SESSION['fullname'] = $row['fullname'];
            $_SESSION['role'] = $row['role'];

            $log = $conn->prepare("INSERT INTO login_logs (user_id, fullname, identifier, role) VALUES (?, ?, ?, ?)");
            $log->bind_param("isss", $row['id'], $row['fullname'], $identifier, $row['role']);
            $log->execute();

            if ($row['role'] === 'Driver') {
                header("Location: driver-dashboard.html");
            } else {
                header("Location: passenger-dashboard.html");
            }
            exit();
        } else {
            header("Location: login.html?status=error&msg=" . urlencode("Mali ang password! Subukan ulit."));
            exit();
        }
    } else {
        header("Location: login.html?status=error&msg=" . urlencode("Walang nakitang account o mali ang piniling user role."));
        exit();
    }
}
?>
