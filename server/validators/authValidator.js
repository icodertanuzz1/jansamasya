import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  phone: z.string().trim().min(10).max(15).optional().or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  preferredLanguage: z.enum(['en', 'hi']).optional().default('en')
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required')
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(20).optional(),
  preferredLanguage: z.enum(['en', 'hi']).optional(),
  savedLocation: z
    .object({
      state: z.string().optional().nullable(),
      district: z.string().optional().nullable(),
      areaType: z.enum(['URBAN', 'RURAL']).optional().nullable(),
      urbanLocalBody: z.string().optional().nullable(),
      ward: z.string().optional().nullable(),
      subDistrict: z.string().optional().nullable(),
      block: z.string().optional().nullable(),
      gramPanchayat: z.string().optional().nullable(),
      village: z.string().optional().nullable(),
      pinCode: z.string().max(10).optional().nullable()
    })
    .optional()
});
