import {
  Controller,
  Get,
  Query,
  Param,
  Res,
  Header,
  UseGuards,
  Req,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { StreamService } from './stream.service';

import { Headers } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Response, Request } from 'express';
import { Context } from '@nestjs/graphql';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('stream')
export class StreamController {
  constructor(private readonly streamService: StreamService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ENDUSER)
  async streamVideo(
    @Query('id') id: string,
    @Res() res: Response,
    @Req() request: Request,
  ) {
    const user = request.user;
    const video = await this.streamService.findVideoPath(user, id);

    res.status(HttpStatus.OK).json({
      videoUrl: `${process.env.BACKEND_BASE_URL}/uploads/${video.playlist}`,
    });
  }
}
