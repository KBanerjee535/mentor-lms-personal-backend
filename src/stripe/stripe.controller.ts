import { Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { StripeService } from './stripe.service';

@Controller('stripe')
export class StripeController {
  constructor(private readonly stripeService: StripeService) {}

  @HttpCode(HttpStatus.PROCESSING)
  @Post('/stripe_webhooks')
  async catchingStripePayment(@Req() req: Request) {
    await this.stripeService.catchingStripePayment(req);
  }
}
