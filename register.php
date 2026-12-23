<?php
include 'db.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $role = trim($_POST['role'] ?? '');
    $fullname = trim($_POST['fullname'] ?? '');
    $identifier = trim($_POST['identifier'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($role)) {
        header("Location: register.html?status=error&msg=" . urlencode("Please select Driver or Passenger first."));
        exit();
    }

    $check = $conn->prepare("SELECT id FROM users WHERE identifier = ?");
    $check->bind_param("s", $identifier);
    $check->execute();
    $check->store_result();

    if ($check->num_rows > 0) {
        header("Location: register.html?status=error&msg=" . urlencode("Mobile number or email is already registered."));
        exit();
    }

    $hashed_password = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO users (fullname, identifier, password, role) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("ssss", $fullname, $identifier, $hashed_password, $role);

    if ($stmt->execute()) {
        header("Location: login.html?status=success&msg=" . urlencode("Registration successful! Please log in."));
    } else {
        header("Location: register.html?status=error&msg=" . urlencode("Error creating account. Please try again."));
    }
    exit();
}
?>
