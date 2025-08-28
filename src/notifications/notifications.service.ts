import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async listNotifications(ctx, paginationArgs) {
    let skip = paginationArgs?.skip || 0;
    let take = paginationArgs?.limit || 10;

    try {
      const loggedinUserId = ctx.req?.user?.userId;

      if (!loggedinUserId) throw new Error('No logged in user found!');

      let notificationsCount;
      let notifications;
      try {
        notificationsCount = await this.prisma.notification.count({
          where: {
            userId: loggedinUserId,
            read: false,
          },
        });

        notifications = await this.prisma.notification.findMany({
          select: { description: true, read: true, id: true },
          where: {
            userId: loggedinUserId,
            read: false,
          },
          skip,
          take,
        });
      } catch (error) {
        throw new Error('Notification Fetching Error!');
      }

      return { notifications, total: notificationsCount };
    } catch (error) {
      console.error(error);
      throw new Error('Internal Server Error!');
    }
  }

  async toggleNotifications(ctx, notificationId) {
    try {
      const loggedinUserId = ctx.req?.user?.userId;

      if (!loggedinUserId) throw new Error('No loggedin user found!');

      try {
        await this.prisma.notification.findFirst({
          where: {
            id: notificationId,
          },
        });
      } catch (error) {
        console.log(error);
        throw Error('No notification present with this ID!');
      }

      let notifications;
      try {
        notifications = await this.prisma.notification.update({
          where: {
            id: notificationId,
            read: false,
          },
          data: {
            read: true,
          },
        });
      } catch (error) {
        console.log(error);

        throw Error('Notification Updateing Error!');
      }

      return 'Notifications Seen!';
    } catch (error) {
      throw new Error(error.message);
    }
  }
}
