import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { CreateUserInput } from '../users/dto/create-user.input';
import { UsersService } from '../users/users.service';
import { LoginUserInput } from './dto/login-user.input';
import {
  PrivilegesList,
  PrivilegesListType,
} from '../privileges/user-privileges';
import {
  ForgotPasswordConfirmationInput,
  ForgotPasswordInput,
} from './dto/forgot-password';
import {
  ForgotPasswordResponse,
  ValidateForgotPasswordResponse,
} from './dto/forgot-password-response';
import { EmailService } from '../email/email.service';
import { generateToken } from '../util/helper';
import NotFoundException from '../errors/NotFoundException';
import { SetPasswordInput } from './dto/set-password';
import { TokenConfirmationInput } from './dto/token-confirmation.input';
import { AccountService } from 'src/account/account.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ApolloError, AuthenticationError } from 'apollo-server-express';
import { UserPayload } from '../util/extended-types';
import { CoursesService } from 'src/courses/courses.service';
import { Context } from '@nestjs/graphql';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
    private jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly accountService: AccountService,
  ) {}

  async generateAccessToken(userPayload: UserPayload) {
    return this.jwtService.sign(userPayload);
  }
  async generateRefreshToken(userPayload: UserPayload) {
    return this.jwtService.sign(userPayload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '7d',
    });
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findOne(email);
    const valid = user && (await bcrypt.compare(password, user?.password));

    if (user && valid) {
      const { password, ...result } = user;
      return result;
    }

    return null;
  }

  async login(loginUserInput: LoginUserInput) {
    try {
      let user: any = await this.usersService.findOne(loginUserInput.email);

      const { password, ...result } = user;

      const match = await bcrypt.compare(loginUserInput.password, password);

      if (!match) throw new UnauthorizedException('Invalid Credentials');

      const access_token = await this.generateAccessToken({
        email: user.email,
        sub: user.id,
        role: user.role,
      });

      if (!access_token) {
        throw new Error('Access token creation error!');
      }
      const refresh_token = await this.generateRefreshToken({
        email: user.email,
        sub: user.id,
        role: user.role,
      });

      if (!refresh_token) {
        throw new Error('Refresh token creation error!');
      }

      if (user?.role?.userType === 'ENDUSER') {
        const courses = await this.prisma.course.findMany({
          where: {
            purchases: {
              some: {
                userId: user.id,
              },
            },
          },
          include: {
            chapters: {
              include: {
                videos: {
                  include: {
                    video: {
                      include: {
                        watchHistory: true,
                      },
                    },
                  },
                },
              },
            },
          },
        });

        if (courses) {
          const notificationData = [];

          courses.map((course: any) => {
            course.price = course.price / 100;
            let totalVideoLength = 0;
            let totalSeenVideoLength = 0;
            if (course.chapters.length > 0) {
              course.chapters.map((chapter) => {
                if (chapter.videos.length > 0) {
                  chapter.videos.map((vid: any) => {
                    const filteredWatchHistory = vid.video.watchHistory.filter(
                      (wH) =>
                        wH.userId === user.id && wH.videoId === vid.video.id,
                    );

                    vid.video.completionPercent =
                      filteredWatchHistory[0]?.completionPercent || 0;

                    totalVideoLength += 100;
                    totalSeenVideoLength +=
                      filteredWatchHistory[0]?.completionPercent || 0;
                  });
                }
              });
            }
            const completionPercent =
              parseFloat(
                ((totalSeenVideoLength / totalVideoLength) * 100).toFixed(2),
              ) || 0;

            if (completionPercent !== 100) {
              notificationData.push({
                description: `You have only completed ${completionPercent} percentage of your ${course.name} course.`,
                userId: user.id,
              });
            }
          });

          try {
            await this.prisma.notification.createMany({
              data: notificationData,
            });
          } catch (error) {
            throw new Error(error);
          }
        }
      }

      return {
        access_token,
        refresh_token,
        user: result,
      };
    } catch (error) {
      console.error(error);
      throw Error('Invalid login credentials!');
    }
  }

  async refreshToAccessToken(refreshToAccessTokenInput) {
    try {
      const { refreshToken } = refreshToAccessTokenInput;

      const user = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      const access_token = await this.generateAccessToken({
        email: user.email,
        sub: user.sub,
        role: user.role,
      });

      const refresh_token = await this.generateRefreshToken({
        email: user.email,
        sub: user.sub,
        role: user.role,
      });

      if (!access_token) {
        throw new ApolloError(
          'Failed to generate access token',
          'TOKEN_GENERATION_FAILED',
        );
      }

      return { access_token, refresh_token };
    } catch (error) {
      // Detailed logging for debugging purposes
      console.error('Error refreshing access token:', error);

      // Handle specific JWT errors
      if (error.name === 'TokenExpiredError') {
        throw new AuthenticationError('Refresh token has expired');
      }

      if (error.name === 'JsonWebTokenError') {
        throw new AuthenticationError('Invalid refresh token');
      }

      // Custom handling for application-specific errors
      if (error instanceof NotFoundException) {
        throw new ApolloError(error.message, 'RESOURCE_NOT_FOUND');
      }

      // Generic error handling with default message and code
      throw new ApolloError(
        error.message || 'Failed to refresh access token',
        error.code || 'INTERNAL_SERVER_ERROR',
      );
    }
  }

  async signup(signupUserInput: CreateUserInput) {
    try {
      const user = await this.usersService.findOne(signupUserInput.email);

      if (user) {
        throw Error('User already exists');
      }

      const password = await bcrypt.hash(signupUserInput.password, 10);

      const newUser = await this.usersService.create({
        ...signupUserInput,
        password,
      });

      if (!newUser) {
        throw Error('User can not be created. Please try after some time!');
      }
      const subject = 'Confirmation Email!';
      const body = `<p>Please confirm your email.</p> 
        <p>By clicking on this link ${process.env.FRONTEND_BASE_URL}/token?confirmation_token=${newUser.emailConfirmationToken}</p> 
        <p>Thanks</p>
        `;

      const emailSent = await this.emailService.run(
        newUser.email,
        subject,
        body,
      );

      if (!emailSent) {
        throw Error(
          'No Confirmation email is sent. Please try again after some time!',
        );
      }
      return newUser;
    } catch (error) {
      throw new Error(error.message);
    }
  }

  async getpermissions(ctx: any): Promise<any> {
    const { userId } = ctx.req.user;
    const user = await this.usersService.findOneById(userId);
    return this.rebuildPermissions(
      PrivilegesList,
      user?.role?.privileges as number[],
    );
  }

  rebuildPermissions(
    originalPermissions: PrivilegesListType,
    validCapabilities: number[],
  ): any {
    const rebuiltSections = {};
    for (const sectionkey in originalPermissions) {
      const section = originalPermissions[sectionkey];
      const rebuiltCapabilities = {};
      for (const capabilityKey in section.CAPABILITIES) {
        const capabilityValue = section.CAPABILITIES[capabilityKey];
        rebuiltCapabilities[capabilityKey] = validCapabilities.includes(
          capabilityValue,
        )
          ? capabilityValue
          : null;
      }
      rebuiltSections[sectionkey] = {
        ...section,
        CAPABILITIES: rebuiltCapabilities,
      };
    }
    return rebuiltSections;
  }

  async forgotPassword(
    forgotPasswordInput: ForgotPasswordInput,
  ): Promise<ForgotPasswordResponse> {
    const user = await this.usersService.findOne(forgotPasswordInput.email);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const { email, id, name } = user;

    const confirmationToken = await generateToken();
    const subject = 'Forgot Password Request!';
    const body = `<p>Hello ${name}</p>
        <p>We received a request to reset the password for your [Service Name] account. To ensure the security of your account, please click the link below to set a new password:.</p> 
        <p>By clicking on this link ${process.env.FRONTEND_BASE_URL}/forgotpasswordconfirmation?confirmation_token=${confirmationToken}</p> 
        <p>Thanks</p>`;

    const emailSent = await this.emailService.run(email, subject, body);

    if (!emailSent) {
      throw new InternalServerErrorException(
        'Failed to send confirmation email!',
      );
    }

    try {
      await this.usersService.updateUser(id, {
        emailConfirmationToken: confirmationToken,
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to generate confirmation token!',
      );
    }

    return { token: confirmationToken };
  }

  async validateForgotPasswordToken(
    forgotPasswordConfirmationInput: ForgotPasswordConfirmationInput,
  ): Promise<ValidateForgotPasswordResponse> {
    const { confirmationToken, newPassword } = forgotPasswordConfirmationInput;
    const user = await this.usersService.findOneByToken(confirmationToken);
    const { id } = user;

    if (!user) {
      throw new NotFoundException('User not found');
    }
    const password = await bcrypt.hash(newPassword, 10);
    try {
      await this.usersService.updateUser(id, {
        emailConfirmationToken: null,
        password,
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to generate confirmation token!',
      );
    }

    return { message: 'Password has been reset. Try loggin in.' };
  }

  async tokenConfirmation(tokenConfirmationInput: TokenConfirmationInput) {
    try {
      const emailConfirmationToken = tokenConfirmationInput.token;
      const user = await this.usersService.findOneByToken(
        emailConfirmationToken,
      );

      const { password, ...result } = user;

      const access_token = await this.generateAccessToken({
        email: user.email,
        sub: user.id,
        role: user.role,
      });

      const refresh_token = await this.generateRefreshToken({
        email: user.email,
        sub: user.id,
        role: user.role,
      });

      return {
        access_token,
        refresh_token,
        user: user,
      };
    } catch (error) {
      throw error;
    }
  }

  async setPassword(ctx, setPasswordInput: SetPasswordInput) {
    try {
      const passwordInput = setPasswordInput.password;
      const confirmPasswordInput = setPasswordInput.confirmPassword;

      if (passwordInput !== confirmPasswordInput) {
        throw new Error('Password and Confirm Password needs to be same.');
      }

      const password = await bcrypt.hash(passwordInput, 10);

      const loggedInUser = await this.accountService.findOne(ctx);

      const { user } = loggedInUser;

      const createPassword = await this.prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          password,
        },
      });

      if (!createPassword) {
        throw new Error(
          'Could not create the password. Please try after sometime!',
        );
      }

      const access_token = await this.generateAccessToken({
        email: user.email,
        sub: user.id,
        role: user.role,
      });

      const refresh_token = await this.generateRefreshToken({
        email: user.email,
        sub: user.id,
        role: user.role,
      });

      return {
        access_token,
        refresh_token,
        user: user,
      };
    } catch (error) {
      throw error;
    }
  }
}
