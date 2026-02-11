import { z } from 'zod';
import { 
  insertUserSchema, 
  insertEmployeeSchema, 
  insertAttendanceSchema, 
  insertLeaveRequestSchema, 
  insertPerformanceReviewSchema,
  users, employees, attendance, leaveRequests, performanceReviews
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.object({
          status: z.string(),
          data: z.object({
            user: z.object({
              id: z.string(),
              username: z.string(),
              role: z.string(),
            }),
          }),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register',
      input: z.object({ 
        username: z.string().min(3), 
        password: z.string().min(6),
        role: z.enum(['admin', 'hr', 'employee']).default('employee')
      }),
      responses: {
        201: z.object({
          status: z.string(),
          data: z.object({
            user: z.object({
              id: z.string(),
              username: z.string(),
              role: z.string(),
            }),
          }),
        }),
        400: errorSchemas.validation,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me',
      responses: {
        200: z.object({
          status: z.string(),
          data: z.object({
            user: z.object({
              id: z.string(),
              username: z.string(),
              role: z.string(),
            }),
          }),
        }),
        401: errorSchemas.unauthorized,
      },
    },
  },
  employees: {
    list: {
      method: 'GET' as const,
      path: '/api/employees',
      responses: {
        200: z.array(z.any()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/employees/:id',
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/employees',
      input: insertEmployeeSchema,
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/employees/:id',
      input: insertEmployeeSchema.partial(),
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/employees/:id',
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
  },
  attendance: {
    list: {
      method: 'GET' as const,
      path: '/api/attendance',
      input: z.object({ 
        employeeId: z.coerce.number().optional(), 
        date: z.string().optional() 
      }).optional(),
      responses: {
        200: z.array(z.any()),
      },
    },
    checkIn: {
      method: 'POST' as const,
      path: '/api/attendance/check-in',
      input: z.object({ 
        employeeId: z.any(),
        workLocation: z.enum(["office", "remote"]).optional()
      }),
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
      },
    },
    checkOut: {
      method: 'PUT' as const,
      path: '/api/attendance/check-out/:id',
      input: z.object({ employeeId: z.any(), checkOut: z.string().optional() }),
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
        400: errorSchemas.validation,
      },
    },
  },
  presence: {
    summary: {
      method: 'GET' as const,
      path: '/api/presence/summary',
      responses: {
        200: z.any(),
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/presence/status',
      input: z.object({ 
        employeeId: z.any(),
        status: z.enum(["online", "away", "busy", "offline", "meeting"])
      }),
      responses: {
        200: z.any(),
      },
    },
  },
  leaves: {
    list: {
      method: 'GET' as const,
      path: '/api/leaves',
      responses: {
        200: z.array(z.any()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/leaves',
      input: insertLeaveRequestSchema,
      responses: {
        201: z.any(),
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/leaves/:id/status',
      input: z.object({ 
        status: z.enum(['approved', 'rejected']),
        managerComment: z.string().optional()
      }),
      responses: {
        200: z.any(),
      },
    },
  },
  stats: {
    get: {
      method: 'GET' as const,
      path: '/api/stats',
      responses: {
        200: z.object({
          totalEmployees: z.number(),
          presentToday: z.number(),
          pendingLeaves: z.number(),
        }),
      },
    },
  },
  chat: {
    getConversations: {
      method: 'GET' as const,
      path: '/api/chat/conversations',
      responses: {
        200: z.array(z.any()),
      },
    },
    createConversation: {
      method: 'POST' as const,
      path: '/api/chat/conversations',
      input: z.object({
        participantIds: z.array(z.string()),
        type: z.enum(['direct', 'group', 'department']),
        name: z.string().optional(),
        departmentId: z.string().optional(),
      }),
      responses: {
        201: z.any(),
      },
    },
    getMessages: {
      method: 'GET' as const,
      path: '/api/chat/messages/:conversationId',
      responses: {
        200: z.array(z.any()),
      },
    },
    upload: {
      method: 'POST' as const,
      path: '/api/chat/upload',
      responses: {
        200: z.any(),
      },
    },
    getUsers: {
      method: 'GET' as const,
      path: '/api/chat/users',
      responses: {
        200: z.object({
          status: z.string(),
          data: z.object({
            users: z.array(z.any())
          })
        }),
      },
    },
  },
};

export { api };

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
