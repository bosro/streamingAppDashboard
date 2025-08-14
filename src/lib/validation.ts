import { z } from 'zod';

// Base validation schemas
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Invalid email address')
  .max(254, 'Email is too long');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password is too long')
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain at least one uppercase letter, one lowercase letter, and one number'
  );

export const nameSchema = z
  .string()
  .min(1, 'Name is required')
  .max(100, 'Name is too long')
  .regex(/^[a-zA-Z\s'-]+$/, 'Name contains invalid characters');

export const phoneSchema = z
  .string()
  .regex(
    /^\+?[\d\s\-\(\)]+$/,
    'Invalid phone number format'
  )
  .min(10, 'Phone number must be at least 10 digits')
  .max(20, 'Phone number is too long');

export const urlSchema = z
  .string()
  .url('Invalid URL format')
  .max(2048, 'URL is too long');

export const slugSchema = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Slug can only contain lowercase letters, numbers, and hyphens'
  )
  .min(1, 'Slug is required')
  .max(100, 'Slug is too long');

// Authentication schemas
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Content schemas
export const contentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  description: z.string().max(2000, 'Description is too long').optional(),
  category: z.enum(['VIDEOS', 'SHORTS', 'MINDGASM', 'AUDIOBOOKS'], {
    error: 'Category is required',
  }),
  type: z.enum(['VIDEO', 'AUDIO'], {
    error: 'Content type is required',
  }),
  fileUrl: urlSchema.optional(),
  hlsUrl: urlSchema.optional(),
  thumbnailUrl: urlSchema.optional(),
  duration: z.number().min(0, 'Duration must be positive').optional(),
  isPremium: z.boolean().default(false),
  isAdultContent: z.boolean().default(false),
  tags: z.array(z.string().max(50, 'Tag is too long')).max(10, 'Too many tags'),
  isPublished: z.boolean().default(false),
});

// Product schemas
export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(200, 'Name is too long'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().min(0.01, 'Price must be greater than 0'),
  currency: z.string().length(3, 'Currency must be 3 characters').default('USD'),
  category: z.string().min(1, 'Category is required'),
  images: z.array(urlSchema).max(10, 'Too many images'),
  stockQuantity: z.number().min(0, 'Stock quantity cannot be negative'),
  isDigital: z.boolean().default(false),
  weight: z.number().min(0, 'Weight cannot be negative').optional(),
  dimensions: z.object({
    length: z.number().min(0).optional(),
    width: z.number().min(0).optional(),
    height: z.number().min(0).optional(),
  }).optional(),
  tags: z.array(z.string().max(50)).max(10, 'Too many tags'),
  isActive: z.boolean().default(true),
});

// Order schemas
export const orderItemSchema = z.object({
  productId: z.string().cuid('Invalid product ID'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  customizations: z.record(z.string(), z.string()).optional(), 
});

export const addressSchema = z.object({
  fullName: nameSchema,
  addressLine1: z.string().min(1, 'Address line 1 is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  postalCode: z.string().min(1, 'Postal code is required'),
  country: z.string().min(1, 'Country is required'),
});

export const orderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'At least one item is required'),
  shippingAddress: addressSchema.optional(),
  billingAddress: addressSchema.optional(),
  couponCode: z.string().max(50, 'Coupon code is too long').optional(),
  notes: z.string().max(500, 'Notes are too long').optional(),
});

// User schemas
export const userSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).default('USER'),
  subscriptionTier: z.enum(['FREE', 'STANDARD', 'PREMIUM']).default('FREE'),
  isActive: z.boolean().default(true),
  phone: phoneSchema.optional(),
  avatar: urlSchema.optional(),
});

export const updateUserSchema = userSchema.partial();

// Settings schemas
export const settingSchema = z.object({
  key: z.string().min(1, 'Setting key is required'),
  value: z.union([z.string(), z.number(), z.boolean(), z.record(z.string(), z.any())]),
  description: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  type: z.enum(['string', 'number', 'boolean', 'json']).default('string'),
});

// Message schemas
export const messageSchema = z.object({
  subject: z.string().min(1, 'Subject is required').max(200, 'Subject is too long'),
  message: z.string().min(1, 'Message is required').max(2000, 'Message is too long'),
  type: z.enum(['SUPPORT', 'FEEDBACK', 'BUG_REPORT', 'GENERAL']).default('SUPPORT'),
});

// Notification schemas
export const notificationSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title is too long'),
  body: z.string().min(1, 'Body is required').max(500, 'Body is too long'),
  data: z.record(z.string(), z.string()).optional(), // Specify both key and value types
  imageUrl: urlSchema.optional(),
  targetUsers: z.array(z.string().cuid()).optional(),
});

// File upload schemas
export const fileUploadSchema = z.object({
  file: z.any().refine((file) => file instanceof File, 'File is required'),
  folder: z.string().default('uploads'),
});

// Search and filter schemas
export const paginationSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
});

export const searchSchema = z.object({
  q: z.string().max(200, 'Search query is too long').optional(),
  ...paginationSchema.shape,
});

export const contentFiltersSchema = searchSchema.extend({
  category: z.enum(['VIDEOS', 'SHORTS', 'MINDGASM', 'AUDIOBOOKS']).optional(),
  type: z.enum(['VIDEO', 'AUDIO']).optional(),
  isPremium: z.boolean().optional(),
  isAdultContent: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const productFiltersSchema = searchSchema.extend({
  category: z.string().optional(),
  inStock: z.boolean().optional(),
  isDigital: z.boolean().optional(),
  isActive: z.boolean().optional(),
  priceMin: z.number().min(0).optional(),
  priceMax: z.number().min(0).optional(),
});

export const orderFiltersSchema = searchSchema.extend({
  status: z.enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED']).optional(),
  userId: z.string().cuid().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
});

export const userFiltersSchema = searchSchema.extend({
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional(),
  subscriptionTier: z.enum(['FREE', 'STANDARD', 'PREMIUM']).optional(),
  isActive: z.boolean().optional(),
  isEmailVerified: z.boolean().optional(),
});

// Validation helper functions
export function validatePassword(password: string): {
  isValid: boolean;
  score: number;
  feedback: string[];
} {
  const feedback: string[] = [];
  let score = 0;

  // Length check
  if (password.length >= 8) score += 1;
  else feedback.push('Use at least 8 characters');

  if (password.length >= 12) score += 1;
  else feedback.push('Consider using 12+ characters for better security');

  // Character variety
  if (/[a-z]/.test(password)) score += 1;
  else feedback.push('Include lowercase letters');

  if (/[A-Z]/.test(password)) score += 1;
  else feedback.push('Include uppercase letters');

  if (/\d/.test(password)) score += 1;
  else feedback.push('Include numbers');

  if (/[^a-zA-Z\d]/.test(password)) score += 1;
  else feedback.push('Include special characters');

  // Common patterns check
  if (!/(.)\1{2,}/.test(password)) score += 1;
  else feedback.push('Avoid repeated characters');

  const commonPasswords = ['password', '123456', 'qwerty', 'admin'];
  if (!commonPasswords.some(common => password.toLowerCase().includes(common))) {
    score += 1;
  } else {
    feedback.push('Avoid common passwords');
  }

  return {
    isValid: score >= 5,
    score: Math.min(score, 8),
    feedback,
  };
}

export function validateEmail(email: string): boolean {
  return emailSchema.safeParse(email).success;
}

export function validateUrl(url: string): boolean {
  return urlSchema.safeParse(url).success;
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
}

export function validateFileType(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.includes(file.type);
}

export function validateFileSize(file: File, maxSizeInBytes: number): boolean {
  return file.size <= maxSizeInBytes;
}

// Export all schemas for use in forms
export const validationSchemas = {
  login: loginSchema,
  register: registerSchema,
  forgotPassword: forgotPasswordSchema,
  resetPassword: resetPasswordSchema,
  changePassword: changePasswordSchema,
  content: contentSchema,
  product: productSchema,
  order: orderSchema,
  user: userSchema,
  updateUser: updateUserSchema,
  setting: settingSchema,
  message: messageSchema,
  notification: notificationSchema,
  fileUpload: fileUploadSchema,
  contentFilters: contentFiltersSchema,
  productFilters: productFiltersSchema,
  orderFilters: orderFiltersSchema,
  userFilters: userFiltersSchema,
};

export type ValidationSchemas = typeof validationSchemas;