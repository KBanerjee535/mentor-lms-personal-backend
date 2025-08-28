export enum UserCapabilities {
  VIEW = 'VIEW',
  EDIT = 'EDIT',
  CREATE = 'CREATE',
  EXECUTE = 'EXECUTE',
  DELETE = 'DELETE',
  DETAILS = 'DETAILS',
}

export enum UserPermissionNames {
  PROFILE = 'PROFILE',
  USER_MANAGEMENT = 'USER_MANAGEMENT',
  USER_PERMISSION = 'USER_PERMISSION',
  COURSE_MANAGEMENT = 'COURSE_MANAGEMENT',
  CATEGORY_MANAGEMENT = 'CATEGORY_MANAGEMENT',
  WISHLIST = 'WISHLIST',
  KEYWORD_MANAGEMENT = 'KEYWORD_MANAGEMENT',
  WATCH_HISTORY_MANAGEMENT = 'WATCH_HISTORY_MANAGEMENT',
  FILE_MANAGEMENT = 'FILE_MANAGEMENT',
  PURCHASE = 'PURCHASE',
}

export type PrivilegesListType = {
  [key in UserPermissionNames]: {
    LABEL: string;
    ORDER: number;
    CAPABILITIES: Partial<{
      [key2 in UserCapabilities]: number;
    }>;
  };
};

const PrivilegesList: PrivilegesListType = {
  PROFILE: {
    LABEL: 'Profile',
    ORDER: 1,
    CAPABILITIES: {
      VIEW: 101,
      EDIT: 102,
    },
  },
  USER_MANAGEMENT: {
    LABEL: 'User Management',
    ORDER: 2,
    CAPABILITIES: {
      VIEW: 111,
      CREATE: 112,
      EDIT: 113,
      DELETE: 114,
    },
  },
  USER_PERMISSION: {
    LABEL: 'User Permissions',
    ORDER: 3,
    CAPABILITIES: {
      VIEW: 121,
      CREATE: 122,
      EDIT: 123,
      DELETE: 124,
    },
  },
  COURSE_MANAGEMENT: {
    LABEL: 'Course Permissions',
    ORDER: 4,
    CAPABILITIES: {
      VIEW: 131,
      CREATE: 132,
      EDIT: 133,
      DELETE: 134,
    },
  },
  CATEGORY_MANAGEMENT: {
    LABEL: 'Category Permission',
    ORDER: 5,
    CAPABILITIES: {
      VIEW: 141,
      CREATE: 142,
      EDIT: 143,
      DELETE: 144,
    },
  },
  WISHLIST: {
    LABEL: 'Wishlist',
    ORDER: 6,
    CAPABILITIES: {
      VIEW: 151,
      CREATE: 152,
      EDIT: 153,
      DELETE: 154,
    },
  },
  KEYWORD_MANAGEMENT: {
    LABEL: 'Keyword Management',
    ORDER: 7,
    CAPABILITIES: {
      VIEW: 161,
      CREATE: 162,
      EDIT: 163,
      DELETE: 164,
    },
  },
  WATCH_HISTORY_MANAGEMENT: {
    LABEL: 'Watch History Management',
    ORDER: 8,
    CAPABILITIES: {
      VIEW: 171,
      EDIT: 172,
    },
  },
  FILE_MANAGEMENT: {
    LABEL: 'File Permissions',
    ORDER: 9,
    CAPABILITIES: {
      VIEW: 181,
      CREATE: 182,
      EDIT: 183,
      DELETE: 184,
    },
  },
  PURCHASE: {
    LABEL: 'Purchase Permissions',
    ORDER: 10,
    CAPABILITIES: {
      VIEW: 191,
      CREATE: 192,
      EDIT: 193,
      DELETE: 194,
    },
  },
};

export { PrivilegesList };
