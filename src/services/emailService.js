export async function sendEmailToUser(orderData) {
  const smtpUser = import.meta.env.VITE_SMTP_USER;
  const smtpPass = import.meta.env.VITE_SMTP_PASS;
  const emailEndpoint = import.meta.env.VITE_EMAIL_ENDPOINT;

  const user = orderData.userAddress || {};
  const firstName = user.name || "Customer";
  const lastName = user.lastname || "";
  const email = user.email || "example@example.com"; // fallback

  // ✅ Destructure safely
  const {
    orderId = "N/A",
    totalAmount = 0,
    paymentMethod = "Not Available"
  } = orderData;

  const requestBody = {
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    smtpUser,
    smtpPass,
    from: 'Website Order Confirmation',
    to: email,
    subject: `Thank you ${firstName}, your order ${orderId} is confirmed!`,
    text: `Hello ${firstName},\n\nYour order with ID ${orderId} has been placed successfully.\nTotal: ₹${totalAmount}\nPayment Method: ${paymentMethod}\n\nWe'll notify you once it is shipped.\nThank you!`,
    html: `
      <h2>Order Confirmation</h2>
      <p>Hi ${firstName} ${lastName},</p>
      <p>Your order <strong>${orderId}</strong> has been placed successfully.</p>
      <p><strong>Total Amount:</strong> ₹${totalAmount}</p>
      <p><strong>Payment Method:</strong> ${paymentMethod}</p>
      <p>Thank you for shopping with us!</p>
    `
  };

  if (!smtpUser || !smtpPass || !emailEndpoint) {
    console.error("❌ Missing SMTP configuration or email endpoint");
    throw new Error("Email service is not properly configured.");
  }

  try {
    const response = await fetch(emailEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    const result = await response.json();
    console.log("✅ Email sent:", result);
    return result;
  } catch (error) {
    console.error("❌ Email sending failed:", error);
    throw error;
  }
}
