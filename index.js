// --- IMPORTS ---
import express from "express";
import { Telegraf, Markup } from "telegraf";
import Stripe from "stripe";
import "dotenv/config";

// --- BASIC SETUP ---
const app = express();
app.use(express.static("public")); // serve miniapp.html from /public folder
app.use(express.json()); // allow JSON body parsing

// --- STRIPE SETUP ---
const stripe = new Stripe(process.env.STRIPE_SECRET);

// --- TELEGRAM BOT SETUP ---
const bot = new Telegraf(process.env.BOT_TOKEN);

// 1️⃣  BOT RESPONSE — shown when user enters bot
bot.start((ctx) => {
  ctx.reply(
    "🎸 Welcome to The Bambir Vinyl Store!\n\nOwn our limited-edition record.",
    Markup.inlineKeyboard([
      [
        Markup.button.webApp(
          "💿 Buy Now",
          "https://your-render-url.onrender.com/miniapp.html"
        ),
      ],
    ])
  );
});

// --- STRIPE CHECKOUT ENDPOINT (used by miniapp.html) ---
app.post("/create-checkout", async (req, res) => {
  try {
    const { name, address, phone, quantity } = req.body;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: `The Bambir Vinyl (${quantity} pcs)` },
            unit_amount: 2000, // $20 each, in cents
          },
          quantity,
        },
      ],
      success_url: "https://t.me/GA_Test_Eccomerce_bot",
      cancel_url: "https://t.me/GA_Test_Eccomerce_bot",
    });

    // (optional) save order details to database or Google Sheet here later
    res.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    res.status(500).json({ error: "Failed to create checkout session" });
  }
});

// --- START BOTH BOT AND SERVER ---
bot.launch();

app.get("/", (req, res) => res.send("Bot and MiniApp are running!"));

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
