
/* MOBILE NAVIGATION */

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("active");
});

document.querySelectorAll("#navMenu a").forEach(link => {
    link.addEventListener("click", () => {
        navMenu.classList.remove("active");
    });
});


/* AUTOMATIC SMS NOTIFICATION */

const messageForm = document.getElementById("messageForm");
const sendButton = document.getElementById("sendMessageButton");
const statusText = document.getElementById("messageStatus");

messageForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const name = document.getElementById("visitorName").value.trim();

    const message = document.getElementById("visitorMessage").value.trim();

    const website = document.getElementById("website").value;

    if (!name || !message) {
        statusText.textContent = "Please complete all fields.";
        return;
    }

    sendButton.disabled = true;
    sendButton.textContent = "SENDING...";

    statusText.textContent = "Sending your message...";

    try {

        const response = await fetch("/api/send-message", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name,
                message,
                website
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Message could not be sent.");
        }

        statusText.textContent =
            "✓ Message sent successfully! Thank you for contacting me.";

        messageForm.reset();

    } catch (error) {

        statusText.textContent =
            error.message || "Unable to send. Please try again.";

        console.error(error);

    } finally {

        sendButton.disabled = false;
        sendButton.textContent = "✉ SEND MESSAGE";

    }

});
