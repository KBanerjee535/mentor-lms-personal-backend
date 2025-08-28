import * as bcrypt from 'bcrypt';
import { PrismaClient, UserRole } from '@prisma/client';
const prisma = new PrismaClient();

async function createUserAndUserRole() {
  try {
    console.log('================= Creating Users and Role =================');
    //CREATE UserRoles
    const roles = await prisma.role.createMany({
      data: [
        {
          name: 'Superadmin',
          description: 'Admin of the whole application',
          userType: UserRole.SUPERADMIN,
          privileges: [
            101, 102, 111, 112, 113, 114, 121, 122, 123, 124, 131, 134, 141,
            142, 143, 144, 161, 191, 192, 193, 194,
          ],
        },
        {
          name: 'Admin',
          description: 'Entity that employs individuals',
          userType: UserRole.ADMIN,
          privileges: [
            101, 102, 131, 132, 133, 134, 141, 161, 162, 163, 164, 191, 192,
            193, 194,
          ],
        },
        {
          name: 'End User',
          description: 'Usertype of jobseekers',
          userType: UserRole.ENDUSER,
          privileges: [101, 102, 131, 141, 161, 151, 152, 153, 154, 171, 172],
        },
      ],
      skipDuplicates: true,
    });

    const superAdminRole = await prisma.role.findFirst({
      where: {
        userType: UserRole.SUPERADMIN,
      },
    });

    const adminRole = await prisma.role.findFirst({
      where: {
        userType: UserRole.ADMIN,
      },
    });

    const endUserRole = await prisma.role.findFirst({
      where: {
        userType: UserRole.ENDUSER,
      },
    });

    const password = await bcrypt.hash('Itobuz#1234', 10);

    //Create SUPERADMIN user
    const superAdmin = await prisma.user.create({
      data: {
        email: 'palash@itobuz.com',
        name: 'Palash Chanda',
        password: password,
        roleId: superAdminRole.id,
      },
      include: {
        role: true,
      },
    });

    //Create ADMIN user
    const admin = await prisma.user.create({
      data: {
        email: 'sudeep@itobuz.com',
        name: 'Admin Creator',
        password: password,
        roleId: adminRole.id,
      },
      include: {
        role: true,
      },
    });

    const endUser = await prisma.user.create({
      data: {
        email: 'rishikesh@itobuz.com',
        name: 'Rishikesh',
        password: password,
        roleId: endUserRole.id,
      },
      include: {
        role: true,
      },
    });

    console.log('UserType:: SUPERADMIN', superAdmin);
    console.log('UserType:: ADMIN', admin);
    console.log('UserType:: END USER', endUser);

    console.log(
      '============ Users and Roles created successfully ============',
    );
  } catch (error) {
    console.error(error.message);
  }
}

createUserAndUserRole();
prisma.$disconnect();
