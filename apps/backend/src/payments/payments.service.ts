import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async createCheckout(userId: string, body: { planCode?: string; credits?: number }) {
    const provider = process.env.PAYMENT_PROVIDER || 'mock';

    const amount = body.credits ? body.credits * 0.5 : 19.99;
    const payment = await this.prisma.payment.create({
      data: {
        userId,
        provider,
        amount,
        currency: 'EUR',
        status: 'PENDING',
        providerPaymentId: `mock_${Date.now()}`,
      },
    });

    return {
      ok: true,
      provider,
      checkoutUrl: `https://example.com/mock-checkout/${payment.id}`,
      paymentId: payment.id,
      note: 'Подключи Stripe/YooKassa и обновляй лимиты только после webhook',
    };
  }

  async handleWebhook(provider: string, payload: any) {
    // TODO: verify signature and update payment/subscription/credits
    return {
      ok: true,
      provider,
      received: true,
      message: 'Webhook заглушка. Реализуй проверку подписи и идемпотентность.',
      payloadPreview: payload && typeof payload === 'object' ? Object.keys(payload).slice(0, 10) : null,
    };
  }

  async getSubscription(userId: string) {
    const subscription = await this.prisma.subscription.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return {
      subscription,
      limits: {
        free: {
          aiRequestsPerWeek: 2,
          savedVacancies: 5,
          resumes: 2,
        },
        pro: {
          aiRequestsPerMonth: 50,
          savedVacancies: 'unlimited',
          export: true,
          priorityQueue: true,
        },
      },
    };
  }

  async getHistory(userId: string) {
    const payments = await this.prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    const credits = await this.prisma.creditTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return { payments, credits };
  }
}
