import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import midtransClient from 'midtrans-client';

dotenv.config();

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

app.get('/', (req, res) => {
  res.send('Backend aktif 🗿');
});

app.post('/create-payment', async (req, res) => {
  try {
    const { amount, userId } = req.body;

    const parameter = {
      transaction_details: {
        order_id: `ORDER-${Date.now()}`,
        gross_amount: Number(amount),
      },

      customer_details: {
        first_name: userId || 'Customer',
      },

      enabled_payments: [
        'gopay',
        'qris',
        'shopeepay',
        'bank_transfer',
      ],
    };

    const transaction = await snap.createTransaction(parameter);

    res.json({
      token: transaction.token,
      redirect_url: transaction.redirect_url,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

app.post('/midtrans-webhook', async (req, res) => {
  console.log('Webhook:', req.body);

  res.status(200).json({
    success: true,
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Midtrans server running on ${PORT}`);
});