import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateCategoryInput } from './dto/update-category.input';
import GenericException from '../errors/GenericException';
import NotFoundException from '../errors/NotFoundException';
import { UniqueIdentifierInput } from '../types/inputtypes/unique-id.input';

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async createCategory(name: string) {
    try {
      const createCategoryInput = await this.getSlugByCategoryName(name);
      return await this.prisma.category.create({
        data: createCategoryInput,
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to create the category');
    }
  }

  async updateCategory(
    uniqueIdentifierInput,
    updateCategoryInput: UpdateCategoryInput,
  ) {
    try {
      const availableCategory = await this.prisma.category.findFirst({
        where: {
          id: uniqueIdentifierInput.id,
          name: updateCategoryInput.name,
        },
      });

      if (availableCategory) {
        return availableCategory;
      }

      const updateCategoryData = await this.getSlugByCategoryName(
        updateCategoryInput.name,
      );

      return await this.prisma.category.update({
        where: {
          id: uniqueIdentifierInput.id,
        },
        data: updateCategoryData,
      });
    } catch (error) {
      throw new GenericException({
        ...error,
        customMessage: 'Failed to update category',
      });
    }
  }

  async deleteCategory(uniqueIdentifierInput: UniqueIdentifierInput) {
    try {
      return await this.prisma.category.delete({
        where: {
          id: uniqueIdentifierInput.id,
        },
      });
    } catch (error) {
      throw new GenericException({
        ...error,
        customMessage: 'Failed to delete category',
      });
    }
  }

  async viewCategory(uniqueIdentifierInput: UniqueIdentifierInput) {
    try {
      const categoryDetail = await this.prisma.category.findFirst({
        where: {
          id: uniqueIdentifierInput.id,
        },
      });
      if (!categoryDetail) {
        throw new NotFoundException('Category not found');
      }
      return categoryDetail;
    } catch (error) {
      throw new GenericException({
        ...error,
        customMessage: 'Failed to fetch category',
      });
    }
  }

  async listCategory(ctx, searchPaginationInputs) {
    let { search, skip, limit: take } = searchPaginationInputs;
    let pagination = {};
    if (take) pagination = { skip, take };
    try {
      const categoriesLength = await this.prisma.category.findMany({
        where: {
          OR: [
            {
              name: {
                contains: search,
                mode: 'insensitive',
              },
            },
            {
              slug: {
                contains: search,
                mode: 'insensitive',
              },
            },
          ],
        },
        orderBy: { slug: 'asc' },
      });

      const categories = await this.prisma.category.findMany({
        where: {
          OR: [
            {
              name: {
                contains: search,
                mode: 'insensitive',
              },
            },
            {
              slug: {
                contains: search,
                mode: 'insensitive',
              },
            },
          ],
        },
        orderBy: {
          slug: 'asc',
        },
        ...pagination,
      });

      return { categories, total: categoriesLength.length };
    } catch (error) {
      throw new GenericException({
        ...error,
        customMessage: 'Failed to fetch category',
      });
    }
  }

  async getSlugByCategoryName(
    name: string,
  ): Promise<{ name: string; slug: string }> {
    const categorySlugCount = await this.prisma.category.findMany({
      where: {
        name: {
          equals: name.trim(),
          mode: 'insensitive',
        },
      },
      orderBy: {
        slug: 'desc',
      },
    });

    let slug = name.trim().replace(/ /g, '-').toLowerCase();

    if (categorySlugCount.length) {
      const length = categorySlugCount[0].slug.split('-').length;
      const slugIndex =
        parseInt(categorySlugCount[0].slug.split('-')[length - 1]) + 1;
      slug = slug + '-' + slugIndex;
    } else {
      slug = slug + '-1';
    }
    return { name: name.trim(), slug };
  }
}
