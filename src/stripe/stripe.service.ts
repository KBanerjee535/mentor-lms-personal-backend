import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { StripeInputArgs } from './dto/stripe-input';
import { AccountService } from '../account/account.service';

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const ENDPOINT_SECRET = process.env.ENDPOINT_SECRET;
const TRANSACTION_CURRENCY = process.env.TRANSACTION_CURRENCY;
const SUCCESS_URL = process.env.SUCCESS_URL;
const CANCEL_URL = process.env.CANCEL_URL;

@Injectable()
export class StripeService {
  private stripe: Stripe;
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountService: AccountService,
  ) {
    // Initialize the Stripe instance here
    this.stripe = new Stripe(STRIPE_SECRET_KEY);
  }

  async stripePayment(ctx, stripeInputArgs: StripeInputArgs) {
    const loggedinUser = await this.accountService.findOne(ctx);
    const loggedinUserId = loggedinUser?.user?.id;
    const loggedinUserEmail = loggedinUser?.user?.email;
    const loggedinUserName = loggedinUser?.user?.name;
    let loggedinUserStripeCustomerId = loggedinUser?.user?.stripeCustomerId;

    const courseId = stripeInputArgs.courseId;

    try {
      let customer;
      if (!loggedinUserStripeCustomerId) {
        customer = await this.stripe.customers.create({
          name: loggedinUserName,
          email: loggedinUserEmail,
        });

        if (!customer) {
          throw new Error(
            'Could not create the stripe customer. Please try after some time!',
          );
        }

        loggedinUserStripeCustomerId = customer.id;

        const updateCustomerStripeId = await this.prisma.user.update({
          where: { id: loggedinUserId, deactivated: false },
          data: {
            stripeCustomerId: loggedinUserStripeCustomerId,
          },
        });

        if (!updateCustomerStripeId)
          throw new Error(
            'Could not update the customer stripe ID. Please try after some time!',
          );
      } else {
        const customerPresentCheck = await this.stripe.customers.retrieve(
          loggedinUserStripeCustomerId,
        );

        if (!customerPresentCheck)
          throw new Error('No stripe customer present with this ID.');
      }

      const course = await this.prisma.course.findUnique({
        where: {
          id: courseId,
        },
      });

      if (!course) throw new Error('There is not course with this ID.');

      const line_items = [
        {
          price_data: {
            currency: TRANSACTION_CURRENCY,
            product_data: {
              name: course.name,
            },
            unit_amount: course.price,
          },
          quantity: 1,
        },
      ];

      const session = await this.stripe.checkout.sessions.create({
        mode: 'payment',
        success_url: SUCCESS_URL + '?purchase_booking_id={CHECKOUT_SESSION_ID}',
        cancel_url: CANCEL_URL,
        line_items,
        customer: loggedinUserStripeCustomerId,
        metadata: {
          userId: loggedinUserId,
          courseId,
        },
      });
      if (!session) {
        console.error('No Stripe session Created.');
        throw new Error('Server Error. Please try again later.');
      }
      return { checkoutUrl: session.url };
    } catch (e) {
      console.log(e);
      throw new Error(e.message);
    }
  }

  async catchingStripePayment(request) {
    const payload = request.body;
    const payloadString = JSON.stringify(payload, null, 2);

    try {
      const header = await this.stripe.webhooks.generateTestHeaderString({
        payload: payloadString,
        secret: ENDPOINT_SECRET,
      });

      let event = await this.stripe.webhooks.constructEvent(
        payloadString,
        header,
        ENDPOINT_SECRET,
      );

      if (!event) {
        throw new Error('Server Error. Please try again later.');
      }

      if (event.type === 'checkout.session.completed') {
        const stripePaymentId = event?.data?.object.id;
        const metaDataObj = event?.data?.object.metadata;

        const userId = metaDataObj.userId;
        const courseId = metaDataObj.courseId;

        const createPurchase = await this.prisma.purchases.create({
          data: {
            stripePaymentId,
            user: {
              connect: { id: userId },
            },
            course: {
              connect: {
                id: courseId,
              },
            },
            amount: event?.data?.object.amount_total,
          },
        });

        if (!createPurchase) {
          throw new Error(
            'Could not process the purchase. Please try after some time!',
          );
        }

        console.log('Purchase successful!');
      }
    } catch (err) {
      throw new Error(err);
    }
  }

  async purchaseHistoryList(user, paginationArgs) {
    let skip = paginationArgs?.skip || 0;
    let take = paginationArgs?.limit || 10;

    try {
      const purchasesCount = await this.prisma.purchases.count({
        where: {
          userId: user.userId,
        },
      });

      const purchases = await this.prisma.purchases.findMany({
        where: {
          userId: user.userId,
        },
        include: {
          user: true,
          course: true,
        },
        skip,
        take,
      });

      return { purchases, total: purchasesCount };
    } catch (e) {
      console.log(e);
      throw new Error(e.message);
    }
  }
}
