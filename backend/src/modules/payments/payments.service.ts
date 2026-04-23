import prisma from '../../config/database.js';
import { snap, coreApi } from '../../config/midtrans.js';
import crypto from 'crypto';

export const createPayment = async (userId: string, orderId: string) => {
  // Get order
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: true,
      items: true,
      address: true,
    },
  });

  if (!order) {
    throw new Error('Order tidak ditemukan');
  }

  if (order.userId !== userId) {
    throw new Error('Unauthorized');
  }

  if (order.status !== 'PENDING') {
    throw new Error('Order sudah diproses');
  }

  // Check if payment already exists
  const existingPayment = await prisma.payment.findUnique({
    where: { orderId },
  });

  if (existingPayment && existingPayment.status === 'pending') {
    // Return existing snap token
    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      snapToken: existingPayment.snapToken,
      amount: Number(existingPayment.amount),
    };
  }

  // Prepare Midtrans transaction
  const parameter = {
    transaction_details: {
      order_id: order.orderNumber,
      gross_amount: Number(order.totalAmount),
    },
    customer_details: {
      first_name: order.user.name,
      email: order.user.email,
      phone: order.user.phone || '',
      billing_address: {
        first_name: order.address.recipient,
        phone: order.address.phone,
        address: order.address.street,
        city: order.address.city,
        postal_code: order.address.postalCode,
      },
      shipping_address: {
        first_name: order.address.recipient,
        phone: order.address.phone,
        address: order.address.street,
        city: order.address.city,
        postal_code: order.address.postalCode,
      },
    },
    item_details: order.items.map((item) => ({
      id: item.productId,
      name: item.productName,
      price: Number(item.priceAtPurchase),
      quantity: item.quantity,
    })),
    callbacks: {
      finish: `${process.env.FRONTEND_URL}/orders/${order.id}`,
    },
  };

  // Add shipping cost as item
  if (order.shippingCost > 0) {
    parameter.item_details.push({
      id: 'SHIPPING',
      name: `Ongkir - ${order.shippingMethod}`,
      price: Number(order.shippingCost),
      quantity: 1,
    });
  }

  try {
    // Create Snap transaction
    const transaction = await snap.createTransaction(parameter);

    // Save payment to database
    const payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        provider: 'midtrans',
        transactionId: order.orderNumber,
        amount: order.totalAmount,
        status: 'PENDING',
        snapToken: transaction.token,
        expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      },
    });

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      snapToken: transaction.token,
      redirectUrl: transaction.redirect_url,
      amount: Number(order.totalAmount),
    };
  } catch (error: any) {
    console.error('Midtrans error:', error);
    throw new Error('Gagal membuat transaksi pembayaran');
  }
};

export const handleWebhook = async (notification: any) => {
  try {
    const orderId = notification.order_id;
    const statusCode = notification.status_code;
    const grossAmount = notification.gross_amount;
    const signatureKey = notification.signature_key;
    const transactionTime = notification.transaction_time;

    // Validate required fields
    if (!orderId || !statusCode || !grossAmount || !signatureKey) {
      throw new Error('Missing required webhook fields');
    }

    // Check for replay attack (webhook older than 5 minutes)
    if (transactionTime) {
      const webhookTime = new Date(transactionTime);
      const now = new Date();
      const diffMinutes = (now.getTime() - webhookTime.getTime()) / 1000 / 60;
      
      if (diffMinutes > 5) {
        console.warn('[SECURITY] Webhook replay attempt detected:', orderId);
        throw new Error('Webhook too old');
      }
    }

    // Check idempotency (prevent duplicate processing)
    const idempotencyKey = `webhook:${orderId}:${statusCode}`;
    const processed = await redis.get(idempotencyKey);
    
    if (processed) {
      console.warn('[SECURITY] Duplicate webhook detected:', orderId);
      return { message: 'Already processed', orderNumber: orderId };
    }

    // Verify signature
    const serverKey = process.env.MIDTRANS_SERVER_KEY || '';
    const hash = crypto
      .createHash('sha512')
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
      .digest('hex');

    if (hash !== signatureKey) {
      console.error('[SECURITY] Invalid webhook signature detected:', orderId);
      throw new Error('Invalid signature');
    }

    // Get transaction status from Midtrans
    const transactionStatus = notification.transaction_status;
    const fraudStatus = notification.fraud_status;
    const paymentType = notification.payment_type;

    // Find order by order number
    const order = await prisma.order.findUnique({
      where: { orderNumber: orderId },
      include: { payment: true },
    });

    if (!order) {
      throw new Error('Order tidak ditemukan');
    }

    let paymentStatus = 'pending';
    let orderStatus = 'PENDING';

    // Determine status based on Midtrans response
    if (transactionStatus === 'capture') {
      if (fraudStatus === 'accept') {
        paymentStatus = 'success';
        orderStatus = 'PAID';
      }
    } else if (transactionStatus === 'settlement') {
      paymentStatus = 'success';
      orderStatus = 'PAID';
    } else if (
      transactionStatus === 'cancel' ||
      transactionStatus === 'deny' ||
      transactionStatus === 'expire'
    ) {
      paymentStatus = 'failed';
      orderStatus = 'CANCELLED';
    } else if (transactionStatus === 'pending') {
      paymentStatus = 'pending';
      orderStatus = 'PENDING';
    }

    // Update payment and order status
    await prisma.$transaction(async (tx) => {
      // Update payment
      await tx.payment.update({
        where: { id: order.payment!.id },
        data: {
          status: paymentStatus,
          paymentType,
          paidAt: paymentStatus === 'success' ? new Date() : null,
        },
      });

      // Update order
      await tx.order.update({
        where: { id: order.id },
        data: { status: orderStatus },
      });

      // If cancelled, restore stock
      if (orderStatus === 'CANCELLED') {
        const orderItems = await tx.orderItem.findMany({
          where: { orderId: order.id },
        });

        for (const item of orderItems) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { increment: item.quantity },
              sold: { decrement: item.quantity },
            },
          });
        }
      }
    });

    // Mark as processed (expire after 24 hours)
    await redis.setex(idempotencyKey, 86400, 'processed');

    return {
      message: 'Webhook processed successfully',
      orderNumber: orderId,
      status: orderStatus,
    };
  } catch (error: any) {
    console.error('Webhook error:', error);
    throw error;
  }
};

export const checkPaymentStatus = async (userId: string, orderId: string) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payment: true },
  });

  if (!order) {
    throw new Error('Order tidak ditemukan');
  }

  if (order.userId !== userId) {
    throw new Error('Unauthorized');
  }

  if (!order.payment) {
    throw new Error('Payment tidak ditemukan');
  }

  try {
    // Check status from Midtrans
    const status = await coreApi.transaction.status(order.orderNumber);

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      transactionStatus: status.transaction_status,
      paymentType: status.payment_type,
      grossAmount: status.gross_amount,
      fraudStatus: status.fraud_status,
      paymentStatus: order.payment.status,
      orderStatus: order.status,
    };
  } catch (error: any) {
    console.error('Check status error:', error);
    throw new Error('Gagal mengecek status pembayaran');
  }
};
