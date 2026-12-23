<?php
$host = "sql205.infinityfree.com";
$user = "if0_43699030";
$pass = "TC2025252";
$dbname = "if0_43699030_tricycle_connect"; // Palitan ang XXX ng exact database name mo

$conn = mysqli_connect($host, $user, $pass, $dbname);

if (!$conn) {
    die("Connection failed: " . mysqli_connect_error());
}
?>
