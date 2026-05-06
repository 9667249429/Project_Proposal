const sendEmail = async (to, subject, text) => {
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": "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",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        sender: { name: "Project Allocator", email: "dishu.project135@gmail.com" },
        to: [{ email: to }],
        subject: subject,
        textContent: text
      })
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log("SUCCESS: Brevo accepted the email for:", to);
      console.log("Message ID:", result.messageId);
    } else {
      console.log("BREVO REJECTED THE EMAIL:", result);
    }

  } catch (err) {
    console.log("BREVO API CONNECTION ERROR:", err.message);
  }
};

module.exports = sendEmail;
