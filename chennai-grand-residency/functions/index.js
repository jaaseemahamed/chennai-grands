const { defineSecret } = require("firebase-functions/params");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");

const telegramBotToken = defineSecret("TELEGRAM_BOT_TOKEN");
const telegramChatId = defineSecret("TELEGRAM_CHAT_ID");

function formatValue(value) {
  const text = value === undefined || value === null || value === "" ? "—" : String(value);
  return text.replace(/[\r\n]+/g, " ").slice(0, 250);
}

exports.notifyBooking = onDocumentCreated(
  {
    document: "bookings/{bookingId}",
    secrets: [telegramBotToken, telegramChatId],
  },
  async (event) => {
    const booking = event.data?.data();
    if (!booking) return;

    const total = Number(booking.estTotal);
    const message = [
      "New booking request",
      `Property: ${formatValue(booking.property)}`,
      `Room: ${formatValue(booking.roomTitle)}`,
      `Name: ${formatValue(booking.name)}`,
      `Email: ${formatValue(booking.email)}`,
      `Phone: ${formatValue(booking.phone)}`,
      `Rooms: ${formatValue(booking.rooms)}`,
      `Adults: ${formatValue(booking.adults)}`,
      `Children: ${formatValue(booking.children)}`,
      `Check-in: ${formatValue(booking.checkin)}`,
      `Check-out: ${formatValue(booking.checkout)}`,
      `Estimated total: ${Number.isFinite(total) ? `₹${total.toLocaleString("en-IN")}` : "—"}`,
    ].join("\n");

    const response = await fetch(`https://api.telegram.org/bot${telegramBotToken.value()}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: telegramChatId.value(),
        text: message,
      }),
    });

    if (!response.ok) {
      throw new Error(`Telegram booking notification failed with HTTP ${response.status}.`);
    }
  },
);
