import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UserRole } from '@prisma/client';
import { UseGuards } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuardOR } from '../auth/guards/permissions-or.guard';
import { PrivilegesList } from '../privileges/user-privileges';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { CreateCourseInput } from './dto/create-course.input';
import { CourseResponse } from './dto/course-response';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { SearchPaginationArgs } from '../types/inputtypes/search-pagination.input';
import { CourseListResponse, PaginatedCourse } from './dto/courseList-response';
import { SortByFilters } from '../types/inputtypes/sortBy-filters.input';
import { UniqueIdentifierInput } from '../types/inputtypes/unique-id.input';
import { ToggleCourseInput } from './dto/delete-course-input';
import { FilterCourseInputs } from './dto/filter-course.input';
import { UpdateCourseInput } from './dto/update-course.input';
import { Course } from './entities/courses.entity';
import { courseWishlisted } from '../util/extended-types';
import { PaginatedBoughtCourse } from './dto/boughtCourseList-response';

@Resolver()
export class CoursesResolver {
  constructor(private readonly coursesService: CoursesService) {}

  @Mutation(() => CourseResponse)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.CREATE])
  createCourse(
    @Context() ctx,
    @Args('createCourseInput') createCourseInput: CreateCourseInput,
  ) {
    return this.coursesService.createCourse(ctx, createCourseInput);
  }

  @Mutation(() => Course)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.EDIT])
  updateCourse(
    @Context() ctx,
    @Args('updateCourseInput') updateCourseInput: UpdateCourseInput,
  ) {
    const loggedInUserId = ctx.req.user.userId;
    const { id, ...data } = updateCourseInput;

    return this.coursesService.updateCourse(loggedInUserId, id, data);
  }

  @Query(() => PaginatedCourse)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN, UserRole.ENDUSER)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.VIEW])
  listCourses(
    @Context() ctx: any,
    @Args('searchPaginationInputs')
    searchPaginationInputs: SearchPaginationArgs,
    @Args('sortOrderInputs', { nullable: true }) sortOrderInputs: SortByFilters,
    @Args('filterArgs', { nullable: true })
    filterArgs: FilterCourseInputs,
  ) {
    return this.coursesService.listCourses(
      ctx,
      searchPaginationInputs,
      sortOrderInputs,
      filterArgs,
    );
  }

  @Query(() => PaginatedBoughtCourse)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.VIEW])
  listBoughtCourses(
    @Context() ctx: any,
    @Args('searchPaginationInputs')
    searchPaginationInputs: SearchPaginationArgs,
    @Args('sortOrderInputs', { nullable: true }) sortOrderInputs: SortByFilters,
    @Args('filterArgs', { nullable: true })
    filterArgs: FilterCourseInputs,
  ) {
    return this.coursesService.listBoughtCourses(
      ctx,
      searchPaginationInputs,
      sortOrderInputs,
      filterArgs,
    );
  }

  @Query(() => PaginatedCourse)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ENDUSER)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.VIEW])
  listCoursesLibrary(
    @Context() ctx: any,
    @Args('searchPaginationInputs')
    searchPaginationInputs: SearchPaginationArgs,
    @Args('sortOrderInputs', { nullable: true }) sortOrderInputs: SortByFilters,
    @Args('filterArgs', { nullable: true })
    filterArgs: FilterCourseInputs,
  ) {
    return this.coursesService.listCoursesLibrary(
      ctx,
      searchPaginationInputs,
      sortOrderInputs,
      filterArgs,
    );
  }

  @Query(() => CourseListResponse)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN, UserRole.ENDUSER)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.VIEW])
  viewCourse(
    @Context() ctx,
    @Args('viewCourseInput')
    viewCourseInput: UniqueIdentifierInput,
  ) {
    return this.coursesService.viewCourse(ctx, viewCourseInput);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.SUPERADMIN, UserRole.ADMIN)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.DELETE])
  toggleCourseStatus(
    @Context() ctx,
    @Args('uniqueIdentifierInput') uniqueIdentifierInput: UniqueIdentifierInput,
    @Args('toggleCourseInput') toggleCourseInput: ToggleCourseInput,
  ) {
    return this.coursesService.toggleCourseStatus(
      ctx,
      uniqueIdentifierInput,
      toggleCourseInput,
    );
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuardOR)
  @Roles(UserRole.ADMIN)
  @Permissions([PrivilegesList.COURSE_MANAGEMENT.CAPABILITIES.DELETE])
  deleteCourse(
    @Context() ctx,
    @Args('deleteCourseInput') deleteCourseInput: UniqueIdentifierInput,
  ): Promise<boolean> {
    const loggedInUser = ctx.req.user.userId;
    const { id } = deleteCourseInput;
    return this.coursesService.deleteCourse(loggedInUser, id);
  }
}
