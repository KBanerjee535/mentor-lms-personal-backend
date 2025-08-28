import {
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateCourseInput } from './dto/create-course.input';
import { PrismaService } from '../prisma/prisma.service';
import { GraphQLError } from 'graphql';
import { SearchPaginationArgs } from '../types/inputtypes/search-pagination.input';
import { SortByFilters } from '../types/inputtypes/sortBy-filters.input';
import { viewCourseInputArgs } from './dto/view-course.input';
import { AccountService } from '../account/account.service';
import { FilterCourseInputs } from './dto/filter-course.input';
import { Course as PrismaCourse, Prisma, UserRole } from '@prisma/client';
import { ToggleCourseInput } from './dto/delete-course-input';
import GenericException from '../errors/GenericException';
import { UniqueIdentifierInput } from '../types/inputtypes/unique-id.input';
import { ApolloError } from 'apollo-server-express';
import { courseWishlisted } from '../util/extended-types';
import { createWriteStream } from 'fs';
import { join } from 'path';
import { Course } from './entities/courses.entity';

@Injectable()
export class CoursesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountService: AccountService,
  ) {}

  // This is the function that returns the Custom Where Clause. STARTS.
  async generatingWhereClause({ ...whereArgs }) {
    const {
      loggedinUserId = null,
      loggedinUserRole = null,
      searchPaginationInputs = null,
      sortOrderInputs = null,
      filterArgs = null,
    } = whereArgs;

    try {
      let sortBy = [];
      if (sortOrderInputs) {
        sortBy = Object.keys(sortOrderInputs).map((key) => {
          return {
            [key]: sortOrderInputs[key],
          };
        });
      }

      let { search, skip, limit: take } = searchPaginationInputs;
      let pagination = {};

      const searchQuery = [];

      if (search) {
        searchQuery.push(
          {
            name: {
              contains: search,
              mode: 'insensitive',
            },
          },
          {
            description: {
              contains: search,
              mode: 'insensitive',
            },
          },
        );
      }

      if (take) pagination = { skip, take };

      let whereClause: Prisma.CourseWhereInput = {};

      if (loggedinUserRole && loggedinUserRole === UserRole.ADMIN) {
        whereClause = {
          ...whereClause,
          creatorId: loggedinUserId,
        };
      }

      let keywordArr = [];
      if (loggedinUserRole && loggedinUserRole === UserRole.ENDUSER) {
        let userKeywords = await this.prisma.user.findFirst({
          where: {
            id: loggedinUserId,
            deactivated: false,
          },
          include: {
            keywords: true,
          },
        });

        if (userKeywords?.keywords?.length) {
          keywordArr = userKeywords?.keywords;
        }

        whereClause = {
          ...whereClause,
          courseStatus: true,
        };
      }

      if (filterArgs) {
        const { fromDate, toDate } = filterArgs;
        if (filterArgs.categories && filterArgs.categories.length > 0) {
          const categoryIds = filterArgs.categories.map((id) => id);
          whereClause = {
            ...whereClause,
            categories: {
              some: {
                id: {
                  in: categoryIds,
                },
              },
            },
          };
        }
        if (filterArgs.keywords && filterArgs.keywords.length > 0) {
          const keywordIds = filterArgs.keywords.map((id) => id);
          whereClause = {
            ...whereClause,
            keywords: {
              some: {
                id: {
                  in: keywordIds,
                },
              },
            },
          };
        }

        if (fromDate && toDate) {
          searchQuery.push({
            createdAt: {
              gte: new Date(fromDate),
              lte: new Date(toDate),
            },
          });
        }

        if (fromDate && !toDate) {
          searchQuery.push({
            createdAt: {
              gte: new Date(fromDate),
            },
          });
        }

        if (!fromDate && toDate) {
          searchQuery.push({
            createdAt: {
              lte: new Date(toDate),
            },
          });
        }
      }
      if (searchQuery.length > 0) {
        whereClause = { OR: searchQuery };
      }

      return { whereClause, sortBy, pagination, keywordArr };
    } catch (error) {
      console.log('Error:', error);
      throw new GraphQLError(
        'Internal Server Error. Please try after sometime!',
      );
    }
  }
  // This is the function that returns the Custom Where Clause. ENDS.

  async createCourse(ctx, createCourseInput: CreateCourseInput) {
    const { thumbnail } = createCourseInput;

    const { keywords, categories, difficulty, description, name, price } =
      createCourseInput;

    let foundKeywords;
    try {
      foundKeywords = await this.prisma.keyword.findMany({
        where: {
          id: {
            in: keywords,
          },
        },
      });
    } catch (e) {
      throw new InternalServerErrorException('Failed to fetch keywords');
    }
    let foundCategories;
    try {
      foundCategories = await this.prisma.category.findMany({
        where: {
          id: {
            in: categories,
          },
        },
      });
    } catch (e) {
      throw new InternalServerErrorException('Failed to fetch categories');
    }

    let foundKeywordsObjArr = [];
    let foundKeywordsArr = [];
    for (let kw of foundKeywords) {
      foundKeywordsArr.push(kw.id);
      foundKeywordsObjArr.push({
        id: kw.id,
      });
    }

    let foundCategoriesArr = [];
    for (let category of foundCategories) {
      foundCategoriesArr.push({
        id: category.id,
      });
    }

    let data = {
      name: name,
      description: description,
      difficulty: difficulty,
      creatorId: ctx.req.user.userId,
      price: price * 100,
      keywords: {
        connect: foundKeywordsObjArr,
      },
      categories: {
        connect: foundCategoriesArr,
      },
      thumbnail,
    };

    try {
      const newCourse = await this.prisma.course.create({
        data,
      });

      const usersWithSelectedKeywords = await this.prisma.user.findMany({
        where: {
          deactivated: false,
          keywords: {
            some: {
              id: {
                in: foundKeywordsArr,
              },
            },
          },
        },
      });

      const notiData = usersWithSelectedKeywords.map((uWSK) => {
        return {
          description: `${name} course is added.`,
          userId: uWSK.id,
        };
      });

      await this.prisma.notification.createMany({
        data: notiData,
      });

      return { id: newCourse.id };
    } catch (error) {
      throw new NotAcceptableException("Course couldn't be created", {
        cause: new Error(),
        description: error,
      });
    }
  }

  async listCourses(
    ctx,
    searchPaginationInputs: SearchPaginationArgs,
    sortOrderInputs: SortByFilters,
    filterArgs: FilterCourseInputs,
  ) {
    const loggedinUserId = ctx.req?.user?.userId;
    const loggedinUserRole = ctx.req?.user?.role?.userType;

    const whereClauseValue = await this.generatingWhereClause({
      loggedinUserId,
      loggedinUserRole,
      searchPaginationInputs,
      sortOrderInputs,
      filterArgs,
    });

    let { whereClause, sortBy, pagination, keywordArr } = whereClauseValue;

    try {
      let purchasedCourses;
      if (loggedinUserRole === UserRole.ENDUSER) {
        purchasedCourses = await this.prisma.purchases.findMany({
          where: {
            userId: loggedinUserId,
          },
          select: {
            courseId: true,
          },
        });

        const purchasedCoursesArr = purchasedCourses.map((purchasedCourse) => {
          return purchasedCourse.courseId;
        });

        whereClause = {
          ...whereClause,
          id: {
            notIn: purchasedCoursesArr, // Exclude the list of course IDs
          },
        };
      }

      const coursesLenght = await this.prisma.course.findMany({
        where: whereClause,
        orderBy: { updatedAt: 'desc', ...sortBy },
      });

      const courses = await this.prisma.course.findMany({
        where: whereClause,
        include: {
          categories: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          wishlistedBy: {
            select: {
              userId: true,
            },
          },
          creator: true,
          keywords: true,
          chapters: {
            include: {
              videos: {
                include: {
                  video: true,
                },
              },
            },
          },
          upload: true,
        },
        orderBy: { updatedAt: 'desc', ...sortBy },
        ...pagination,
      });

      courses.map((course: any, i) => {
        course.wishListed = false;
        course.price = course.price / 100;

        if (course.chapters.length > 0) {
          course.chapters.map((chap) => {
            let vidArr;
            if (chap.videos.length > 0) {
              vidArr = chap.videos.map((vid) => {
                return vid.video;
              });
            }

            chap.videos = vidArr;
          });
        }

        if (course?.wishlistedBy?.length > 0) {
          course.wishlistedBy.map((wl) => {
            if (wl.userId === loggedinUserId) {
              course.wishListed = true;
            }
          });
        }

        course.thumbnail = {
          id: course?.upload?.id || null,
          file: course?.upload?.file || null,
          createdAt: course?.upload?.createdAt || null,
          updatedAt: course?.upload?.updatedAt || null,
          fileUrl: course?.upload?.file
            ? `${process.env.BACKEND_BASE_URL}/uploads/${course?.upload?.file}`
            : null,
        };
      });

      let prioritizedCourses = courses; // Initialize with the original order

      if (keywordArr.length > 0) {
        const keywordSet = new Set(keywordArr.map((k) => k.keyword));

        // Prioritize the courses based on keywords
        prioritizedCourses = courses.sort((a, b) => {
          const aPriority = a.keywords.some((keyword) =>
            keywordSet.has(keyword.keyword),
          )
            ? 1
            : 0;
          const bPriority = b.keywords.some((keyword) =>
            keywordSet.has(keyword.keyword),
          )
            ? 1
            : 0;

          return bPriority - aPriority; // Higher priority items first
        });
      }

      return { courses: prioritizedCourses, total: coursesLenght.length };
    } catch (error) {
      console.log('ERROR=', error);

      throw new GraphQLError('No Course found');
    }
  }

  async listCoursesLibrary(
    ctx,
    searchPaginationInputs: SearchPaginationArgs,
    sortOrderInputs: SortByFilters,
    filterArgs: FilterCourseInputs,
  ) {
    try {
      const loggedinUserId = ctx.req?.user?.userId;

      const whereClauseValue = await this.generatingWhereClause({
        loggedinUserId,
        searchPaginationInputs,
        sortOrderInputs,
        filterArgs,
      });

      let { whereClause, sortBy, pagination } = whereClauseValue;

      whereClause = {
        ...whereClause,
        purchases: {
          some: {
            userId: loggedinUserId,
          },
        },
      };

      const coursesLength = await this.prisma.course.findMany({
        where: whereClause,
      });

      const courses = await this.prisma.course.findMany({
        where: whereClause,
        include: {
          categories: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          creator: true,
          keywords: true,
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
          upload: true,
        },
        orderBy: { updatedAt: 'desc', ...sortBy },
        ...pagination,
      });

      courses.map((course: any) => {
        course.price = course.price / 100;
        let totalVideoLength = 0;
        let totalSeenVideoLength = 0;
        if (course.chapters.length > 0) {
          course.chapters.map((chapter) => {
            let vidArr;
            if (chapter.videos.length > 0) {
              vidArr = chapter.videos.map((vid: any) => {
                const filteredWatchHistory = vid.video.watchHistory.filter(
                  (wH) =>
                    wH.userId === loggedinUserId && wH.videoId === vid.video.id,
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
        course.completionPercent =
          (totalSeenVideoLength / totalVideoLength) * 100 || 0;

        course.thumbnail = {
          id: course?.upload?.id || null,
          file: course?.upload?.file || null,
          createdAt: course?.upload?.createdAt || null,
          updatedAt: course?.upload?.updatedAt || null,
          fileUrl: course?.upload?.file
            ? `${process.env.BACKEND_BASE_URL}/uploads/${course?.upload?.file}`
            : null,
        };
      });

      return { courses, total: coursesLength.length };
    } catch (error) {
      console.log('Error:', error);

      throw new GraphQLError('No Course found');
    }
  }

  async listBoughtCourses(
    ctx,
    searchPaginationInputs: SearchPaginationArgs,
    sortOrderInputs: SortByFilters,
    filterArgs: FilterCourseInputs,
  ) {
    try {
      const loggedinUserId = ctx.req?.user?.userId;
      const loggedinUserRole = ctx.req?.user?.role?.userType;

      const whereClauseValue = await this.generatingWhereClause({
        loggedinUserId,
        loggedinUserRole,
        searchPaginationInputs,
        sortOrderInputs,
        filterArgs,
      });

      let { whereClause, sortBy, pagination } = whereClauseValue;

      whereClause = {
        ...whereClause,
        purchases: {
          some: {},
        },
      };

      const boughtCoursesLength = await this.prisma.course.findMany({
        where: whereClause,
      });

      const boughtCourses = await this.prisma.course.findMany({
        where: whereClause,
        include: {
          categories: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          creator: true,
          keywords: true,
          purchases: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                },
              },
            },
          },
          upload: true,
        },
        orderBy: { updatedAt: 'desc', ...sortBy },
        ...pagination,
      });

      boughtCourses.map((bc: any) => {
        bc.price = bc.price / 100;
        const purchasingUser = bc.purchases.map((pr) => {
          return pr.user;
        });

        bc.users = purchasingUser;
        bc.thumbnail = {
          id: bc?.upload?.id || null,
          file: bc?.upload?.file || null,
          createdAt: bc?.upload?.createdAt || null,
          updatedAt: bc?.upload?.updatedAt || null,
          fileUrl: bc?.upload?.file
            ? `${process.env.BACKEND_BASE_URL}/uploads/${bc?.upload?.file}`
            : null,
        };
      });

      return { boughtCourses, total: boughtCoursesLength.length };
    } catch (error) {
      console.log('Error:', error);

      throw new GraphQLError('No Course found');
    }
  }

  async viewCourse(ctx, viewCourseInput: viewCourseInputArgs) {
    const loggedinUserId = ctx.req?.user?.userId;
    const { id } = viewCourseInput;

    try {
      // Fetch course with all necessary relations
      const course: courseWishlisted = await this.prisma.course.findUnique({
        where: { id },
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
          wishlistedBy: {
            select: {
              userId: true,
            },
          },
          categories: true,
          keywords: true,
          upload: true,
        },
      });

      course.wishListed = false;
      course.price = course.price / 100;

      if (course?.wishlistedBy?.length > 0) {
        course.wishlistedBy.map((wl) => {
          if (wl.userId === loggedinUserId) {
            course.wishListed = true;
          }
        });
      }

      // Check if course exists
      if (!course) {
        throw new NotFoundException('No course found with this ID!');
      }

      let totalVideoLength = 0;
      let totalSeenVideoLength = 0;
      if (course.chapters.length > 0) {
        course.chapters.map((chap) => {
          let vidArr;
          if (chap.videos.length > 0) {
            vidArr = chap.videos.map((vid: any) => {
              const filteredWatchHistory = vid.video.watchHistory.filter(
                (wH) =>
                  wH.userId === loggedinUserId && wH.videoId === vid.video.id,
              );

              vid.video.completionPercent =
                filteredWatchHistory[0]?.completionPercent || 0;

              totalVideoLength += 100;
              totalSeenVideoLength +=
                filteredWatchHistory[0]?.completionPercent || 0;

              return vid.video;
            });
          }

          chap.videos = vidArr;
        });
      }

      course.completionPercent =
        (totalSeenVideoLength / totalVideoLength) * 100 || 0;

      const newCourse: any = course;

      newCourse.thumbnail = {
        id: course?.upload?.id || null,
        file: course?.upload?.file || null,
        createdAt: course?.upload?.createdAt || null,
        updatedAt: course?.upload?.updatedAt || null,
        fileUrl: course?.upload?.file
          ? `${process.env.BACKEND_BASE_URL}/uploads/${course?.upload?.file}`
          : null,
      };

      return newCourse;
    } catch (error) {
      // Log the error for debugging purposes
      console.error('Error fetching course:', error);

      // Throw an ApolloError with proper error code and message
      if (error instanceof NotFoundException) {
        throw new ApolloError(error.message, 'COURSE_NOT_FOUND');
      }
      throw new ApolloError(
        error.message || 'Failed to fetch the course',
        error.code || 'INTERNAL_SERVER_ERROR',
      );
    }
  }

  async toggleCourseStatus(
    ctx,
    uniqueIdentifierInput: UniqueIdentifierInput,
    toggleCourseInput: ToggleCourseInput,
  ) {
    const { id } = uniqueIdentifierInput;
    try {
      if (ctx.req.user.role.userType === UserRole.ADMIN) {
        const courseDetails = await this.prisma.course.findFirst({
          where: {
            id,
            creatorId: ctx.req.user.userId,
          },
        });

        if (!courseDetails) {
          throw new UnauthorizedException(
            'You are not authorized to delete this course',
          );
        }
      }
      const updatedCourseDetail = await this.prisma.course.update({
        where: {
          id,
        },
        data: toggleCourseInput,
      });

      return updatedCourseDetail.courseStatus;
    } catch (error) {
      throw new GenericException({
        ...error,
        customMessage: "Can't deactivate the course",
      });
    }
  }

  async updateCourse(loggedInUserId, id: string, data) {
    try {
      const coursePresent = await this.prisma.course.findFirst({
        where: {
          id,
        },
        include: { keywords: true, categories: true },
      });

      if (!coursePresent)
        throw new ApolloError('No course present with this ID.', 'NOT_FOUND');

      const { creatorId } = coursePresent;

      if (creatorId !== loggedInUserId) {
        throw new ApolloError(
          'You are not the creator of this course.',
          'FORBIDDEN',
        );
      }

      if (data.price) {
        data.price = data.price * 100;
      }

      if (data?.keywords?.length > 0) {
        let existingKeywordsArr = [];
        const keywordArr = data.keywords;

        let foundKeywordsArr = [];
        for (let kw of keywordArr) {
          const keywordFound = await this.prisma.keyword.findFirst({
            where: { id: kw },
          });

          if (!keywordFound)
            throw new ApolloError(
              'No keyword present with this ID.',
              'NOT_FOUND',
            );

          foundKeywordsArr.push({
            id: kw,
          });
        }

        if (coursePresent.keywords.length > 0) {
          coursePresent.keywords.forEach((eK) => {
            existingKeywordsArr.push({
              id: eK.id,
            });
          });
        }

        if (existingKeywordsArr.length > 0) {
          data.keywords = {
            disconnect: existingKeywordsArr,
            connect: foundKeywordsArr,
          };
        } else {
          data.keywords = {
            connect: foundKeywordsArr,
          };
        }
      }

      if (data?.categories?.length > 0) {
        let existingCategoriesArr = [];
        const categoriesArr = data.categories;

        let foundCategoriesArr = [];
        for (let cat of categoriesArr) {
          const keywordFound = await this.prisma.category.findFirst({
            where: { id: cat },
          });

          if (!keywordFound)
            throw new ApolloError(
              'No category present with this ID.',
              'NOT_FOUND',
            );

          foundCategoriesArr.push({
            id: cat,
          });
        }

        if (coursePresent.categories.length > 0) {
          coursePresent.categories.forEach((eC) => {
            existingCategoriesArr.push({
              id: eC.id,
            });
          });
        }

        if (existingCategoriesArr.length > 0) {
          data.categories = {
            disconnect: existingCategoriesArr,
            connect: foundCategoriesArr,
          };
        } else {
          data.categories = {
            connect: foundCategoriesArr,
          };
        }
      }

      const updateCourse: any = await this.prisma.course.update({
        where: {
          id,
        },
        data,
        include: {
          upload: true,
        },
      });

      if (!updateCourse)
        throw new ApolloError(
          'Failed to update Course. Please try after sometime!',
          'INTERNAL_SERVER_ERROR',
        );

      updateCourse.thumbnail = {
        id: updateCourse?.upload?.id || null,
        file: updateCourse?.upload?.file || null,
        createdAt: updateCourse?.upload?.createdAt || null,
        updatedAt: updateCourse?.upload?.updatedAt || null,
        fileUrl: updateCourse?.upload?.file
          ? `${process.env.BACKEND_BASE_URL}/uploads/${updateCourse?.upload?.file}`
          : null,
      };

      return updateCourse;
    } catch (error) {
      console.log(error);

      throw new ApolloError(error.message, error.extensions.code);
    }
  }

  async deleteCourse(loggedInUserId, id) {
    try {
      const coursePresent = await this.prisma.course.findFirst({
        where: {
          id,
        },
      });

      if (!coursePresent)
        throw new ApolloError('No course present with this ID.', 'NOT_FOUND');

      const { creatorId } = coursePresent;

      if (creatorId !== loggedInUserId) {
        throw new ApolloError(
          'You are not the creator of this course.',
          'FORBIDDEN',
        );
      }

      const purchasePresent = await this.prisma.purchases.findFirst({
        where: {
          courseId: id,
        },
      });

      if (purchasePresent)
        throw new ApolloError('This course is already purchased.', 'FORBIDDEN');

      const deleteCourse = await this.prisma.course.delete({
        where: {
          id,
        },
      });

      if (!deleteCourse)
        throw new ApolloError(
          'Failed to delete Course. Please try after sometime!',
          'INTERNAL_SERVER_ERROR',
        );

      return true;
    } catch (error) {
      console.log('Error=', error);

      throw new ApolloError(error.message, error.extensions.code);
    }
  }
}
