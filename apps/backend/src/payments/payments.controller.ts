import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaymentsService } from './payments.service';

@Controller()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('payments/checkout')
  checkout(@CurrentUser() user: any, @Body() body: { planCode?: string; credits?: number }) {
    return this.paymentsService.createCheckout(user.id, body);
  }

  @Post('payments/webhook/:provider')
  webhook(@Param('provider') provider: string, @Body() payload: any) {
    return this.paymentsService.handleWebhook(provider, payload);
  }

  @UseGuards(JwtAuthGuard)
  @Get('billing/subscription')
  subscription(@CurrentUser() user: any) {
    return this.paymentsService.getSubscription(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('billing/history')
  history(@CurrentUser() user: any) {
    return this.paymentsService.getHistory(user.id);
  }
}
