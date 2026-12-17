import { z } from "zod";

export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSafeAssetOrHttpUrl(value: string): boolean {
  if (value.startsWith("/")) {
    return !value.startsWith("//");
  }
  return isSafeHttpUrl(value);
}

export const safeHttpUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required")
  .max(2048)
  .refine(isSafeHttpUrl, "Must be a valid http:// or https:// URL");

export const safeAssetUrlSchema = z
  .string()
  .trim()
  .min(1, "Image URL is required")
  .max(2048)
  .refine(isSafeAssetOrHttpUrl, "Must be a relative path (/...) or valid http(s) URL");

const NAME_REGEX = /^[A-Za-z][A-Za-z\s'.-]*$/;
const COUNTRY_CODE_REGEX = /^\+\d{1,4}$/;

export function normalizeMobileNumber(countryCode: string, rawNumber: string): string | null {
  const digits = rawNumber.replace(/[\s\-().]/g, "").replace(/^\+/, "");
  if (!digits) return null;
  const code = COUNTRY_CODE_REGEX.test(countryCode.trim()) ? countryCode.trim() : "+91";
  return `${code}${digits}`;
}

export function isValidMobileNumber(countryCode: string, rawNumber: string): boolean {
  const digits = rawNumber.replace(/[\s\-().]/g, "");
  if (!digits) return true;
  if (!/^\d+$/.test(digits)) return false;
  if (countryCode.trim() === "+91") {
    return /^[6-9]\d{9}$/.test(digits);
  }
  return digits.length >= 7 && digits.length <= 15;
}

function isNotFutureDate(value: string): boolean {
  if (!value.trim()) return true;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return false;
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return parsed.getTime() <= today.getTime();
}

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters")
      .max(60, "First name must be 60 characters or less")
      .regex(NAME_REGEX, "First name may only contain letters, spaces, hyphens, or apostrophes"),
    countryCode: z
      .string()
      .trim()
      .regex(COUNTRY_CODE_REGEX, "Invalid country code")
      .default("+91"),
    mobileNumber: z.string().trim().max(20).optional().default(""),
    email: z.string().trim().email("Valid email address is required").toLowerCase(),
    dateOfBirth: z
      .string()
      .trim()
      .optional()
      .default("")
      .refine(isNotFutureDate, "Date of birth cannot be in the future"),
    gender: z
      .enum(["", "MALE", "FEMALE", "NON_BINARY", "PREFER_NOT_TO_SAY"])
      .optional()
      .default(""),
    address: z.string().trim().max(300, "Address must be 300 characters or less").optional().default(""),
    city: z.string().trim().max(80, "City must be 80 characters or less").optional().default(""),
    state: z.string().trim().max(80, "State must be 80 characters or less").optional().default(""),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include a letter")
      .regex(/[0-9]/, "Password must include a number"),
    confirmPassword: z.string().min(1, "Please confirm your password").max(128),
    acceptTerms: z
      .boolean()
      .refine((v) => v === true, "You must accept the Terms and Conditions and Privacy Policy"),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }
    if (data.mobileNumber && !isValidMobileNumber(data.countryCode, data.mobileNumber)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["mobileNumber"],
        message:
          data.countryCode === "+91"
            ? "Enter a valid 10-digit Indian mobile number"
            : "Enter a valid 7 to 15 digit mobile number",
      });
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email address is required").toLowerCase(),
  password: z.string().min(1, "Password is required").max(128),
  rememberMe: z.boolean().optional().default(true),
});

export const updateProfileSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters")
      .max(60)
      .regex(NAME_REGEX, "First name may only contain letters, spaces, hyphens, or apostrophes")
      .optional(),
    name: z.string().trim().min(2).max(80).optional(),
    countryCode: z.string().trim().regex(COUNTRY_CODE_REGEX).optional().default("+91"),
    mobileNumber: z.string().trim().max(20).nullable().optional(),
    dateOfBirth: z
      .string()
      .trim()
      .nullable()
      .optional()
      .refine((v) => !v || isNotFutureDate(v), "Date of birth cannot be in the future"),
    gender: z
      .enum(["", "MALE", "FEMALE", "NON_BINARY", "PREFER_NOT_TO_SAY"])
      .nullable()
      .optional(),
    address: z.string().trim().max(300).nullable().optional(),
    city: z.string().trim().max(80).nullable().optional(),
    state: z.string().trim().max(80).nullable().optional(),
    preferredTheme: z.enum(["dark", "light"]).optional(),
    currentPassword: z.string().min(1).optional(),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include a letter")
      .regex(/[0-9]/, "Password must include a number")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.mobileNumber && !isValidMobileNumber(data.countryCode, data.mobileNumber)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["mobileNumber"],
        message:
          data.countryCode === "+91"
            ? "Enter a valid 10-digit Indian mobile number"
            : "Enter a valid 7 to 15 digit mobile number",
      });
    }
  });

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Password is required to confirm account deletion").max(128),
});

export const storeCategoryEnum = z.enum([
  "GENERAL",
  "FASHION",
  "ELECTRONICS",
  "BEAUTY",
  "SPECIALTY",
]);

export const availabilityEnum = z.enum([
  "IN_STOCK",
  "LIMITED_STOCK",
  "OUT_OF_STOCK",
  "PREORDER",
  "UNKNOWN",
]);

export const dataSourceEnum = z.enum([
  "DEMO",
  "ADMIN_MANAGED",
  "AFFILIATE_API",
  "AUTHORIZED_FEED",
]);

export const storeInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  category: storeCategoryEnum,
  description: z.string().trim().min(10).max(500),
  logoUrl: safeAssetUrlSchema,
  websiteUrl: safeHttpUrlSchema,
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Accent color must be a 6-digit hex color")
    .default("#3B82F6"),
  affiliateSupported: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().trim().min(5).max(300),
  iconName: z.string().trim().min(2).max(40).default("Package"),
  imageUrl: safeAssetUrlSchema,
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default("#3B82F6"),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const productInputSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(180)
    .regex(/^[a-z0-9-]+$/),
  brand: z.string().trim().min(1).max(80),
  description: z.string().trim().min(10).max(3000),
  specifications: z.record(z.string(), z.string()).default({}),
  categoryId: z.string().min(1),
  baseImageUrl: safeAssetUrlSchema,
  additionalImages: z
    .array(
      z.object({
        url: safeAssetUrlSchema,
        altText: z.string().trim().min(1).max(160),
      })
    )
    .max(8)
    .optional(),
  popularityScore: z.coerce.number().int().min(0).max(100000).default(50),
  averageRating: z.coerce.number().min(0).max(5).nullable().optional(),
  reviewCount: z.coerce.number().int().min(0).nullable().optional(),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isVisible: z.boolean().default(true),
  isDemoData: z.boolean().default(true),
});

export const listingInputSchema = z.object({
  productId: z.string().min(1),
  storeId: z.string().min(1),
  externalUrl: safeHttpUrlSchema,
  currentPrice: z.coerce.number().positive("Price must be positive").max(10000000),
  originalPrice: z.coerce.number().positive().max(10000000).nullable().optional(),
  discountPercent: z.coerce.number().int().min(0).max(99).nullable().optional(),
  currency: z.string().trim().min(3).max(3).default("INR"),
  availability: availabilityEnum.default("IN_STOCK"),
  rating: z.coerce.number().min(0).max(5).nullable().optional(),
  reviewCount: z.coerce.number().int().min(0).nullable().optional(),
  dataSource: dataSourceEnum.default("ADMIN_MANAGED"),
  isActive: z.boolean().default(true),
});

export const feedImportItemSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(180)
    .regex(/^[a-z0-9-]+$/),
  brand: z.string().trim().min(1).max(80),
  description: z.string().trim().min(10).max(3000),
  categorySlug: z.string().trim().min(2).max(80),
  baseImageUrl: safeAssetUrlSchema,
  specifications: z.record(z.string(), z.string()).default({}),
  storeSlug: z.string().trim().min(2).max(80),
  externalUrl: safeHttpUrlSchema,
  currentPrice: z.coerce.number().positive().max(10000000),
  originalPrice: z.coerce.number().positive().max(10000000).nullable().optional(),
  availability: availabilityEnum.default("IN_STOCK"),
  rating: z.coerce.number().min(0).max(5).nullable().optional(),
  reviewCount: z.coerce.number().int().min(0).nullable().optional(),
  dataSource: dataSourceEnum.default("AUTHORIZED_FEED"),
  isDemoData: z.boolean().default(false),
});

export const feedImportBatchSchema = z.object({
  sourceName: z.string().trim().min(2).max(100),
  items: z.array(feedImportItemSchema).min(1).max(100),
});

export const wishlistToggleSchema = z.object({
  productId: z.string().min(1),
});

export const outboundClickSchema = z.object({
  productId: z.string().min(1),
  storeId: z.string().min(1),
  listingId: z.string().optional(),
});
