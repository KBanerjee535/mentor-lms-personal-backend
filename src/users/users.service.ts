import {
  Injectable,
  UnprocessableEntityException,
  Logger,
  HttpStatus,
} from '@nestjs/common';
import { User, Role, UserRole } from '@prisma/client';
import { CreateUserInput } from './dto/create-user.input';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { generateToken } from '../util/helper';
import HttpException from 'src/errors/HttpException';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private readonly logger: Logger,
    private readonly emailService: EmailService,
  ) {}

  async findAll(searchPaginateInput) {
    const { search = '', limit: take, skip } = searchPaginateInput;

    try {
      let whereClause;

      if (search) {
        whereClause = {
          OR: [
            {
              name: {
                contains: search,
                mode: 'insensitive',
              },
            },
            {
              email: {
                contains: search,
                mode: 'insensitive',
              },
            },
          ],
        };
      }

      const usersLength = await this.prisma.user.findMany({
        where: {
          ...whereClause,
        },
      });

      const users = await this.prisma.user.findMany({
        include: {
          role: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        where: {
          ...whereClause,
        },
        orderBy: { updatedAt: 'desc' },
        take,
        skip,
      });

      return { users, total: usersLength.length };
    } catch (error) {
      throw new Error(error);
    }
  }

  async findOne(email: string): Promise<
    User & {
      role: {
        id: string;
        name: string;
      };
    }
  > {
    const user = await this.prisma.user.findFirst({
      where: {
        email,
        deactivated: false,
      },
      include: {
        role: {
          select: {
            id: true,
            name: true,
            userType: true,
            privileges: true,
          },
        },
      },
    });

    return user;
  }

  async create(createUserInput: CreateUserInput) {
    const defaultRole = await this.prisma.role.findFirst({
      where: {
        userType: UserRole.ENDUSER,
      },
      select: {
        id: true,
      },
    });
    if (!defaultRole)
      throw new UnprocessableEntityException(
        "Can't find the role related information",
      );

    const confirmationToken = await generateToken();

    return await this.prisma.user.create({
      data: {
        email: createUserInput.email,
        username: createUserInput.username,
        password: createUserInput.password,
        roleId: defaultRole.id,
        emailConfirmationToken: confirmationToken,
      },
      include: {
        role: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async inviteAdmin(emails) {
    try {
      const defaultRole = await this.prisma.role.findFirst({
        where: {
          userType: UserRole.ADMIN,
        },
        select: {
          id: true,
        },
      });

      if (!defaultRole) {
        throw new UnprocessableEntityException(
          "Can't find the role related information",
        );
      }

      // Find all users with the given emails in one query
      const existingUsers = await this.prisma.user.findMany({
        where: {
          email: { in: emails },
          deactivated: false,
        },
        select: {
          email: true,
          isEmailConfirmed: true,
        },
      });

      const existingEmailSet = new Set(existingUsers.map((user) => user.email));

      // Prepare arrays for new and existing users
      const newEmailArrObj = [];
      const existingNonVerifiedEmailArrObj = [];

      for (const email of emails) {
        const confirmationToken = await generateToken();

        if (existingEmailSet.has(email)) {
          const user = existingUsers.find((user) => user.email === email);
          if (!user.isEmailConfirmed) {
            existingNonVerifiedEmailArrObj.push({
              email,
              emailConfirmationToken: confirmationToken,
            });
          }
        } else {
          newEmailArrObj.push({
            email,
            roleId: defaultRole.id,
            emailConfirmationToken: confirmationToken,
          });
        }
      }

      const invitationEmailArrObj = [
        ...existingNonVerifiedEmailArrObj,
        ...newEmailArrObj,
      ];

      // Bulk create new users
      if (newEmailArrObj.length > 0) {
        const createdAdmin = await this.prisma.user.createMany({
          data: newEmailArrObj,
        });

        if (!createdAdmin) {
          throw new Error(
            'Could not create users. Please try after some time!',
          );
        }
      }

      // Bulk update existing users
      if (existingNonVerifiedEmailArrObj.length > 0) {
        const updatePromises = existingNonVerifiedEmailArrObj.map(
          (updateUser) =>
            this.prisma.user.update({
              where: { email: updateUser.email, deactivated: false },
              data: {
                emailConfirmationToken: updateUser.emailConfirmationToken,
              },
            }),
        );
        await Promise.all(updatePromises);
      }

      // Send emails
      const emailPromises = invitationEmailArrObj.map(async (emailObj) => {
        const subject = 'Invitation Email!';
        const body = `<p>Please set your password.</p>
      <p>By clicking on this link ${process.env.FRONTEND_BASE_URL}/set-password?confirmation_token=${emailObj.emailConfirmationToken}</p>
      <p>Thanks</p>`;

        const emailSent = await this.emailService.run(
          emailObj.email,
          subject,
          body,
        );

        return { email: emailObj.email, sent: emailSent };
      });

      const emailResults = await Promise.all(emailPromises);

      // Collect emails that failed to send
      const emailNotSent = emailResults
        .filter((result) => !result.sent)
        .map((result) => result.email);

      if (emailNotSent.length > 0) {
        throw new Error(
          `No Confirmation email is sent to the emails ${emailNotSent.join(
            ', ',
          )}. Please try again after some time!`,
        );
      }

      return { success: 'Users Created Successfully!' };
    } catch (error) {
      throw new Error(error);
    }
  }

  async findOneById(id: string): Promise<User & { role: Partial<Role> }> {
    return await this.prisma.user.findFirst({
      where: {
        id,
        deactivated: false,
      },
      include: {
        role: true,
        keywords: true,
      },
    });
  }

  async updateUser(id: string, data) {
    let userData;
    try {
      userData = await this.prisma.user.findFirst({
        where: {
          id,
          deactivated: false,
        },
        include: {
          keywords: true,
        },
      });
    } catch (error) {
      throw new Error(error);
    }

    if (!userData) {
      throw new Error('No user present with this ID!');
    }

    // Disconnect all existing Keywords. starts.
    if (userData.keywords.length > 0 && data?.keywords) {
      try {
        await this.prisma.user.update({
          where: { id, deactivated: false },
          data: {
            keywords: {
              disconnect: userData.keywords.map((keyW) => ({
                id: keyW.id,
              })),
            },
          },
          include: {
            keywords: true,
          },
        });
      } catch (error) {
        throw new Error(error);
      }
    }
    // Disconnect all existing Keywords. ends.

    let updatedUser;

    if (data?.keywords && data?.keywords?.length > 0) {
      const keywords = data.keywords;

      // Checking if given keyword ID is present or not. starts.
      for (const keyw of keywords) {
        let keyword;
        try {
          keyword = await this.prisma.keyword.findFirst({
            where: {
              id: keyw,
            },
          });
        } catch (error) {
          throw new Error(error);
        }

        if (!keyword) {
          throw new Error('No keyword present with this ID!');
        }
      }
      // Checking if given keyword ID is present or not. ends.

      // connecting all the provided keywords with user. starts.
      try {
        updatedUser = await this.prisma.user.update({
          where: { id, deactivated: false },
          data: {
            keywords: {
              connect: data.keywords.map((id) => ({ id })),
            },
          },
          include: {
            keywords: true,
          },
        });
      } catch (error) {
        throw new Error(error);
      }
      // connecting all the provided keywords with user. ends.
    }

    // deleting the keywords array from the data object. starts.
    delete data.keywords;
    // deleting the keywords array from the data object. ends.

    if (data) {
      try {
        updatedUser = await this.prisma.user.update({
          where: {
            id,
            deactivated: false,
          },
          data,
          include: {
            keywords: true,
          },
        });
      } catch (error) {
        throw new Error(error);
      }
    }

    if (!updatedUser)
      throw new Error('Failed to update the user. Please try after sometime!');

    return updatedUser;
  }

  async findOneByToken(
    emailConfirmationToken: string,
  ): Promise<User & { role: Partial<Role> }> {
    const user = await this.prisma.user.findFirst({
      where: {
        emailConfirmationToken,
        deactivated: false,
      },
      include: {
        role: {
          select: {
            privileges: true,
            userType: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error(
        'Their is no user with this token Or the token has expired Or The user is already confirmed!!',
      );
    }

    const confirmingUser = await this.prisma.user.update({
      where: {
        id: user.id,
        deactivated: false,
      },
      data: {
        emailConfirmationToken: '',
        isEmailConfirmed: true,
      },
    });

    if (!confirmingUser) {
      throw new Error('User not confirmed. Please try after some time!');
    }

    return user;
  }

  async toggleUser(deactivateUserInput) {
    try {
      const userRoles = await this.prisma.user.findMany({
        where: {
          id: {
            in: deactivateUserInput,
          },
          deactivated: false,
        },
        include: {
          role: {
            select: { userType: true },
          },
        },
      });

      let superAdminPresent = false;
      let superAdminEmail = null;
      let updateDataObject = [];

      userRoles.forEach((userRole) => {
        if (userRole.role.userType === 'SUPERADMIN') {
          superAdminEmail = userRole.email;
          superAdminPresent = true;
        }

        updateDataObject.push({});
      });

      if (superAdminPresent) {
        throw new HttpException(
          HttpStatus.FORBIDDEN, // Use the appropriate HTTP status code
          `You can't deactivate a SuperAdmin ${superAdminEmail}!`,
        );
      }

      const usersToToggle = await this.prisma.user.findMany({
        where: {
          id: {
            in: deactivateUserInput,
          },
        },
        select: {
          id: true,
          deactivated: true,
        },
      });

      // Update each user with the toggled value of 'deactivated'
      await Promise.all(
        usersToToggle.map((user) =>
          this.prisma.user.update({
            where: { id: user.id },
            data: { deactivated: !user.deactivated },
          }),
        ),
      );

      return { success: 'User status changed!' };
    } catch (e) {
      console.log('ERROR:', e);

      if (e.message) {
        throw new HttpException(HttpStatus.INTERNAL_SERVER_ERROR, e.message);
      } else {
        throw new HttpException(
          HttpStatus.INTERNAL_SERVER_ERROR,
          'Could not deactivate user. Please try again later!',
        );
      }
    }
  }
}
