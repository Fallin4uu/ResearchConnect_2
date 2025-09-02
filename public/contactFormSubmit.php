<?php
header('Content-Type: application/json');

// Database connection details
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASSWORD', '');
define('DB_NAME', 'researchConnect');

$conn = new mysqli(DB_HOST, DB_USER, DB_PASSWORD, DB_NAME);

if ($conn->connect_error) {
    echo json_encode(['message' => 'Database connection failed']);
    exit();
}

$data = json_decode(file_get_contents('php://input'), true);

$email = $conn->real_escape_string($data['email']);
$message = $conn->real_escape_string($data['message']);

$stmt = $conn->prepare("INSERT INTO contactForm (email, message) VALUES (?, ?)");
$stmt->bind_param("ss", $email, $message);

if ($stmt->execute()) {
    echo json_encode(['message' => 'Message sent successfully!']);
} else {
    echo json_encode(['message' => 'Error saving message: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>