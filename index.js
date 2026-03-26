const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Get API Key from Environment Variables
const API_KEY = process.env.GEMINI_API_KEY; 

if (!API_KEY) {
    console.error("Error: GEMINI_API_KEY not found. Please set it in Secrets.");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        handleSIGINT: false,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

// Show QR Code in Terminal
client.on('qr', (qr) => {
    console.log('Scan this QR code on WhatsApp:');
    qrcode.generate(qr, {small: true});
});

client.on('ready', () => {
    console.log('Bot is ready! Gemini will now auto-reply.');
});

client.on('message', async (msg) => {
    if (msg.fromMe) return;

    try {
        console.log(`Received message: ${msg.body}`);
        
        const result = await model.generateContent(msg.body);
        const response = await result.response;
        const text = response.text();

        await msg.reply(text);
        console.log(`Reply sent: ${text}`);

    } catch (error) {
        console.error("Error occurred:", error);
    }
});

client.initialize();
      
