import { z } from 'zod';

export const createComplaintSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(180),
  description: z.string().trim().min(15, 'Please provide at least 15 characters describing the issue').max(4000),
  categorySlug: z.string().trim().min(2).toLowerCase(),
  subcategorySlug: z.string().trim().toLowerCase().optional().or(z.literal('')),
  infrastructureOwnership: z
    .enum([
      'DEFAULT',
      'MUNICIPAL',
      'PANCHAYAT',
      'PWD_STATE',
      'NHAI',
      'JAL_NIGAM',
      'DISCOM',
      'STATE_DEPT',
      'DEVELOPMENT_AUTHORITY',
      'UNKNOWN'
    ])
    .optional()
    .default('UNKNOWN'),
  incidentDateTime: z.string().optional(),
  location: z.object({
    state: z.string().min(1, 'State is required'),
    district: z.string().min(1, 'District is required'),
    areaType: z.enum(['URBAN', 'RURAL']),
    urbanLocalBody: z.string().optional().nullable(),
    ward: z.string().optional().nullable(),
    locality: z.string().max(150).optional().nullable(),
    subDistrict: z.string().optional().nullable(),
    block: z.string().optional().nullable(),
    gramPanchayat: z.string().optional().nullable(),
    village: z.string().optional().nullable(),
    habitation: z.string().max(150).optional().nullable(),
    address: z.string().trim().min(4, 'Address or street location is required').max(400),
    landmark: z.string().trim().max(200).optional().nullable(),
    pinCode: z
      .string()
      .trim()
      .regex(/^[1-9][0-9]{5}$/, 'PIN code must be a valid 6-digit Indian PIN')
      .optional()
      .or(z.literal('')),
    longitude: z.coerce.number().min(-180).max(180),
    latitude: z.coerce.number().min(-90).max(90),
    locationSource: z.enum(['GPS', 'MAP_PICKER', 'MANUAL']).optional().default('MAP_PICKER'),
    locationVerified: z.coerce.boolean().optional().default(false)
  })
});

export const statusUpdateSchema = z.object({
  status: z.enum(['In Progress', 'Resolved', 'Rejected', 'Under Review']),
  remark: z.string().trim().min(3, 'Remark is required').max(2000),
  officialPriority: z.enum(['UNSET', 'LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional()
});

export const verifyRoutingSchema = z.object({
  departmentId: z.string().min(1, 'departmentId is required'),
  localAuthorityId: z.string().min(1, 'localAuthorityId is required'),
  assignedOfficerId: z.string().optional().nullable(),
  remark: z.string().trim().max(1000).optional()
});

export const feedbackSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().default(''),
  resolvedToSatisfaction: z.coerce.boolean(),
  reopen: z.coerce.boolean().optional().default(false)
});
