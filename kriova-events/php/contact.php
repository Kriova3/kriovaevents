<?php
/**
 * KRIOVA EVENTS — CONTACT FORM HANDLER
 * ------------------------------------
 * Receives the query-box submission from contact.html and
 * emails it to kriovaevents@gmail.com.
 *
 * NOTE: PHP's built-in mail() function depends on your web
 * host having a mail transfer agent configured, and Gmail
 * often marks mail() messages as spam or blocks them outright.
 * For reliable delivery, swap the send section below for
 * PHPMailer + Gmail SMTP (App Password) — see the comment
 * near sendMail() for a drop-in example.
 */

header('Content-Type: application/json');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$recipient = 'kriovaevents@gmail.com';

// ---- Honeypot spam trap (hidden field named "website" in the form) ----
if (!empty($_POST['website'])) {
    // Silently pretend success to bots
    echo json_encode(['success' => true, 'message' => 'Thank you.']);
    exit;
}

// ---- Collect + sanitize inputs ----
function clean($value) {
    return htmlspecialchars(trim($value ?? ''), ENT_QUOTES, 'UTF-8');
}

$name       = clean($_POST['name'] ?? '');
$email      = clean($_POST['email'] ?? '');
$phone      = clean($_POST['phone'] ?? '');
$eventType  = clean($_POST['event_type'] ?? '');
$message    = clean($_POST['message'] ?? '');

$errors = [];

if ($name === '' || strlen($name) < 2) {
    $errors[] = 'Please enter your full name.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Please enter a valid email address.';
}
if ($message === '' || strlen($message) < 10) {
    $errors[] = 'Please enter a message of at least 10 characters.';
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => implode(' ', $errors)]);
    exit;
}

// ---- Build the email ----
$subject = 'New Query — Kriova Events Website' . ($eventType ? ' (' . $eventType . ')' : '');

$body  = "You have a new enquiry from the Kriova Events website.\n\n";
$body .= "Name: {$name}\n";
$body .= "Email: {$email}\n";
$body .= "Phone: " . ($phone !== '' ? $phone : 'Not provided') . "\n";
$body .= "Event Type: " . ($eventType !== '' ? $eventType : 'Not specified') . "\n";
$body .= "Message:\n{$message}\n";

$headers   = [];
$headers[] = "From: Kriova Events Website <no-reply@kriovaevents.com>";
$headers[] = "Reply-To: {$name} <{$email}>";
$headers[] = "Content-Type: text/plain; charset=UTF-8";
$headers[] = "X-Mailer: PHP/" . phpversion();

$sent = sendMail($recipient, $subject, $body, implode("\r\n", $headers));

if ($sent) {
    echo json_encode(['success' => true, 'message' => 'Thank you — your message has been sent. We will get back to you shortly.']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Something went wrong while sending your message. Please email us directly at kriovaevents@gmail.com.']);
}

/**
 * Wraps the mail send so it's easy to swap in PHPMailer + SMTP later.
 *
 * Example PHPMailer replacement (after composer require phpmailer/phpmailer):
 *
 *   require 'vendor/autoload.php';
 *   $mail = new PHPMailer\PHPMailer\PHPMailer(true);
 *   $mail->isSMTP();
 *   $mail->Host       = 'smtp.gmail.com';
 *   $mail->SMTPAuth   = true;
 *   $mail->Username   = 'kriovaevents@gmail.com';
 *   $mail->Password   = 'YOUR_GMAIL_APP_PASSWORD'; // Google Account > App Passwords
 *   $mail->SMTPSecure = 'tls';
 *   $mail->Port       = 587;
 *   $mail->setFrom('kriovaevents@gmail.com', 'Kriova Events Website');
 *   $mail->addAddress('kriovaevents@gmail.com');
 *   $mail->addReplyTo($email, $name);
 *   $mail->Subject = $subject;
 *   $mail->Body    = $body;
 *   return $mail->send();
 */
function sendMail($to, $subject, $body, $headers) {
    return @mail($to, $subject, $body, $headers);
}
