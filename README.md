# NestJS Authentication and Role Based Access Control with GraphQL example

[![License](https://img.shields.io/github/license/saluki/nestjs-template.svg)](https://github.com/pgm-arthtemm/nestjs-auth-rbac-starter/blob/main/LICENSE)

Quick starter template for a [NestJS](https://nestjs.com/) **GraphQL** API with **user authentication** and **role based access control**.  
This template uses:

- GraphQL
- Prisma
- Postgres
- Apollo Server
- Passport-JWT

## Setup

Start by cloning the repository into your local workstation:

```sh
git clone https://github.com/pgm-arthtemm/nestjs-auth-rbac-starter.git my-project
```

This project is made with yarn. So use `yarn add`, not anything else.

```sh
cd ./my-project
yarn install
```

Create two `.env` files in the root of the project:

- `.env.development`
- `.env.production`

In the `.env.development` file, put the environment variables used in **development**.  
The `.env.production` file will contain all the environment variables for **production**.

To make connection with the database, fill in the right environment variables in the app.module.ts.

## Usage

When the database is connected, you can start up the server by running `yarn start:dev`.
A GraphQL schema will be generated. This will contain a Users table and all the dto's for user authentication.

To register a user:

- Go to the [GraphQL Playground](http://localhost:4000/graphql)
- Run the signup mutation using `email`, `password` and `username` variables

Running this mutation will create a new entry in the Users table **if the email is not already registered**.
The default Role will be set as USER. you can change this by creating a new role in the `roles` table and changing the default role in the `create` method of the `users.service.ts` file.

```js
const defaultRole = await this.prisma.role.findFirst({
  select: {
    id: true,
  },
});
```

To login a user:

- Go to the [GraphQL Playground](http://localhost:4000/graphql)
- Run the login mutation using `email` and `password` variables

Running this mutation will check the credentials of the user, if the credentials are correct, the mutation will return a JWT.
This token contains the user information, including the user role.

## Jwt Guards

To protect an API route, you can use a **JwtGuard**. This guard checks if the user has a valid JWT. You can apply this guard to the **UseGuard decorator** to queries and mutations inside a resolver.
In this example the findAll users query inside the `users.resolver.ts` file is protected using this guard.

```js
  @Query(() => [User], { name: 'users' })
  @UseGuards(JwtAuthGuard)
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }
```

To send an authenticated request in the GraphQL playground, you can use the JWT that was returned after loggin in.
Add this to the HTTP Headers.  
**Remove the "<>"**.

```json
{
  "Authorization": "Bearer <your token>"
}
```

## Role Guards

To protect an API route from a specific user Role, you can use a **Roles** guard. This guard checks if the user has the correct roles to access the specified route.
In this example the findAll users query inside the `users.resolver.ts` file is protected using this guard.  
Only a user with the OWNER role can access this endpoint.

```js
  @Query(() => [User], { name: 'users' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.OWNER)
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }
```

## Permissions Guards

To protect an API route from a specific user Permission, you can use a **PermissionsAND** or **PermissionsOR** guard. These guards check if the user has the correct privilege to access the specified resolver.

```js
  @Query(() => User, { name: 'account' })
  @UseGuards(JwtAuthGuard, PermissionsGuardOR)
  @Permissions([PrivilegesList.PROFILE.CAPABILITIES.VIEW])
  findOne(@Context() ctx: any): Promise<User> {
    return this.accountService.findOne();
  }
```

## E2E Tests:

You need to have `dotenv` installed globally. Create a separate database for testing and update in the **.env.test** accordingly.
Run `dotenv -e .env.test -- npx prisma migrate dev` and `dotenv -e .env.test -- npx prisma db seed` to create the tables and populate the test database. Run migrations using `yarn run test:e2e`.

## Seed

Sequence in which seed should be executed :::

Seed commands

1. userAndRole npm run seed:user
2. video npm run seed:video
3. keyword npm run seed:keyword
4. category npm run seed:category
5. course npm run seed:course
6. chapter npm run seed:chapter
7. wishlist npm run seed:wishlist

## Stripe

This is the payment gateway used to purchase a course. In the **env** file we need to set **STRIPE_SECRET_KEY, STRIPE_PUBLISH_KEY, ENDPOINT_SECRET, TRANSACTION_CURRENCY** to use those in the authentication purposes.

Mainly two resolvers are used here. `stripePayment` and `purchaseHistoryList`

## Account

The account module contains resolver to `find, resetPassword, update` a user.

## Auth

This module contains resolver for `login, signup, getPermissions, forgotPassword,validateForgotPassword, tokenConfirmation, refreshToAccessToken,setPassword`.

- **SignUp** Signup is open for only Endusers.
- **getpermissions** This resolver will list the privilages the logged in user has.
- **forgotPassword** This resolver will initiate an email to the user, with a token.
- **validateForgotPassword** This resolver will validate the token that is sent in the email to the user, by `forgotPassword` resolver. That is further required to set a new password.
- **tokenConfirmation** This resolver will confirm the token that is sent in the email of the user for their account confirmation.
- **refreshToAccessToken** This resolver will take the refesh token as the input and provide a new access token.
- **setPassword** This resolver is used to set a new password.

## Category

This module handles all the category of the courses. It has resolvers `createCategory, updateCategory, viewCategory, listCategories, deleteCategory`

## Chapters

This module contains the chapters those are present in the courses. It contains resolvers `createChapter, listChapters, viewChapter, updateChapter, deleteChapter`

## Courses

This module contains all the operations realted to courses. The resolvers present here is `createCourse, updateCourse, listCourses, listBoughtCourses, listCoursesLibrary, viewCourse, toggleCourseStatus, deleteCourse`

- **listCourses** All Courses are listed based on different user roles. And there is priority for end users selected keywords.
- **listBoughtCourses** This is only accessed by superAdmin and Admin users. This list all the courses that are bought by endUsers.
- **listCoursesLibrary** This is only accessed by endUsers. This list all the courses that are bought by the loggedIn endUser.
- **toggleCourseStatus** This is only accessed by superAdmin and Admin users. This makes the courses activat or deactivate.

## Email

This module contains the main code for the email that is incorportaed in other modules. The email feature here used is done with, aws ses service. To use this we need to configure the AWS. In the **env** we need to put values of `AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY`.

## Enums

This module contains the custom made enums such as `Role, SortOrder`, that is used in different modules.

## Errors

This module contains some custom made exceptions handlers like `GenericException, HttpException, NotFoundException`.

## Keywords

This module contains the keywords that is linked to courses and users both. Keywords are used to give prioritized course listing to the users.

It contains resolvers like `createKeyword, listKeywords, viewKeyword, updateKeyword, deleteKeyword`.

## Notifications

This is the module that is used for notificaiton purposes. Notifications are send to the end users if a new course is added, that has common keywords with the end user. And also notification will be send for the completion percentage for the bought courses.

It has resolvers for `listNotifications, toggleNotifications`.

## Privilages

It contains the data of privlages list.

## Stream

This module streams the videos. It takes the video id, to be streamed as an input.

## Upload

This module contains the listing of videos and uploading of files section. It contains resolvers for `listVideos, allVideos, uploadFiles, listFiles, File, deleteFile`.

- **listVideos** This resolver can be accessed by the Admin and EndUser both. This takes `chapterId` as an input. And provides videos related to that chapter.
- **allVideos** This resolver is accessed by Admin user only. This provides all the videos that the admin uploaded.
- **uploadFiles** This resolver is accessed by SuperAdmin and Admin users. The files are kept in `Public->Uploads` folder.

## Users

This module contains resolvers related to users. Like `findAll, findOne, inviteAdmin, deactivateUser`

- **findAll** Accessed by super admin only.
- **findOne** Accessed by super admin only.
- **inviteAdmin** Accessed by super admin only. As the name implies the default role is `ADMIN`. Email is sent to the invited user.
- **deactivateUser** Accessed by super admin only. Users deactivated can't login into the application further.

## Util

This module contains `extended-types, helper, guards` those are used in all over the application.

## WatchHistory

This module is for updating watch history of every video that is been watched by logged in users. The update or insert happens based on the `loggedIn userId, videoId, courseId, chapterId`.

## WishList

This module is used to, mark a course wishlisted. And list the wishlisted courses. This contains resolvers `toggleWishlist, wishList`.
