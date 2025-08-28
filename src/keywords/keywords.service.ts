import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import NotFoundException from '../errors/NotFoundException';
import GenericException from '../errors/GenericException';
import { UniqueIdentifierInput } from '../types/inputtypes/unique-id.input';
import { ApolloError } from 'apollo-server-express';

@Injectable()
export class KeywordsService {
  constructor(private readonly prisma: PrismaService) {}

  async createKeyword(ctx, keywordInput) {
    try {
      const newKeyword = await this.prisma.keyword.create({
        data: {
          keyword: keywordInput.keyword,
        },
      });

      return {
        id: newKeyword.id,
      };
    } catch (error) {
      throw new InternalServerErrorException('Keyword could not be created');
    }
  }

  async listKeywords(ctx, searchPaginationInputs) {
    const { skip, limit: take, search = '' } = searchPaginationInputs;
    let pagination = {};
    if (take) pagination = { skip, take };
    try {
      const keywordsLength = await this.prisma.keyword.findMany({
        where: {
          OR: [
            {
              keyword: {
                contains: search,
                mode: 'insensitive',
              },
            },
          ],
        },
        orderBy: {
          keyword: 'asc',
        },
      });

      const keywords = await this.prisma.keyword.findMany({
        where: {
          OR: [
            {
              keyword: {
                contains: search,
                mode: 'insensitive',
              },
            },
          ],
        },
        orderBy: {
          keyword: 'asc',
        },
        ...pagination,
      });

      return { keywords, total: keywordsLength.length };
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch the keywords');
    }
  }

  async viewKeyword(ctx, keywordInput: UniqueIdentifierInput) {
    try {
      const keyword = await this.prisma.keyword.findFirst({
        where: {
          id: keywordInput.id,
        },
      });

      if (!keyword) {
        throw new NotFoundException('Keyword could not be found');
      }
      return keyword;
    } catch (error) {
      throw new GenericException({
        ...error,
        customMessage: 'Failed to fetch keywords',
      });
    }
  }

  async updateKeyword(
    ctx,
    keywordIdentifierInput,
    keywordUpdateInput,
  ): Promise<boolean> {
    const { id } = keywordIdentifierInput;
    const { keyword } = keywordUpdateInput;
    let foundKeyword = await this.viewKeyword(ctx, { id });
    try {
      const updatedKeyword = await this.prisma.keyword.update({
        where: {
          id: foundKeyword.id,
        },
        data: {
          keyword,
        },
      });

      return !!updatedKeyword;
    } catch (error) {
      throw new GenericException({
        ...error,
        customMessage: 'Failed to update keyword',
      });
    }
  }

  async deleteKeyword(loggedInUser, keywordIdentifierInput): Promise<boolean> {
    try {
      const { id } = keywordIdentifierInput;

      const keyword = await this.prisma.keyword.findFirst({
        where: {
          id,
        },
        include: {
          users: true,
        },
      });

      if (!keyword) {
        throw new ApolloError('Keyword could not be found', 'NOT_FOUND');
      }

      const deleteKeyword = await this.prisma.keyword.delete({
        where: {
          id,
        },
      });

      if (!deleteKeyword) {
        throw new ApolloError(
          'Failed to delete Keyword. Please try after sometime!',
          'INTERNAL_SERVER_ERROR',
        );
      }

      return true;
    } catch (error) {
      console.log('Error=', error);

      throw new ApolloError(error.message, error.extensions.code);
    }
  }
}
