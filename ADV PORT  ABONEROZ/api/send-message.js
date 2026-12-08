
export default async function handler(req, res) {

    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    const { name, message, website } = req.body || {};

    // Spam protection
    if (website) {
        return res.status(200).json({ success: true });
    }

    if (
        typeof name !== "string" ||
        typeof message !== "string" ||
        !name.trim() ||
        !message.trim() ||
        name.length > 80 ||
        message.length > 1000
    ) {
        return res.status(400).json({
            success: false,
            message: "Enter a valid name and message."
        });
    }

    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM;
    const to = process.env.NOTIFICATION_PHONE;

    if (!sid || !token || !from || !to) {
        return res.status(500).json({
            success: false,
            message: "SMS service is not configured."
        });
    }

    try {

        const form = new URLSearchParams({
            To: to,
            From: from,
            Body:
                `NEW PORTFOLIO MESSAGE\n` +
                `From: ${name.trim()}\n` +
                `Message: ${message.trim()}`
        });

        const auth = Buffer.from(
            `${sid}:${token}`
        ).toString("base64");

        const smsResponse = await fetch(
            `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
            {
                method: "POST",

                headers: {
                    Authorization: `Basic ${auth}`,
                    "Content-Type": "application/x-www-form-urlencoded"
                },

                body: form
            }
        );

        const result = await smsResponse.json();

        if (!smsResponse.ok) {

            console.error(result);

            return res.status(502).json({
                success: false,
                message: "SMS provider could not deliver the message."
            });
        }

        return res.status(200).json({
            success: true,
            message: "SMS sent successfully!"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Server error. Please try again."
        });

    }
}
