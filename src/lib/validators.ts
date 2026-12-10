import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});

export const addToCartSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(10).default(1),
});

export const updateCartSchema = z.object({
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(10),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(80).optional().or(z.literal("")),
  body: z.string().trim().min(4, "Tell us a little more").max(1200),
});

export const checkoutSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter the recipient's name").max(80),
    phone: z.string().trim().min(7, "Enter a phone number").max(24),
    line1: z.string().trim().min(4, "Enter a street address").max(120),
    line2: z.string().trim().max(120).optional().or(z.literal("")),
    city: z.string().trim().min(2, "Enter a city").max(60),
    state: z.string().trim().min(2, "Enter a province or state").max(60),
    postalCode: z.string().trim().min(3, "Enter a postal code").max(12),
    country: z.string().trim().min(2).max(60).default("Pakistan"),
    notes: z.string().trim().max(500).optional().or(z.literal("")),
    paymentMethod: z.enum(["card", "cod"]),
    cardNumber: z.string().trim().optional().or(z.literal("")),
    cardExpiry: z.string().trim().optional().or(z.literal("")),
    cardCvc: z.string().trim().optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod !== "card") return;

    const digits = (data.cardNumber ?? "").replace(/\s+/g, "");
    if (!/^\d{13,19}$/.test(digits)) {
      ctx.addIssue({ code: "custom", path: ["cardNumber"], message: "Enter a valid card number" });
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(data.cardExpiry ?? "")) {
      ctx.addIssue({ code: "custom", path: ["cardExpiry"], message: "Use MM/YY" });
    }
    if (!/^\d{3,4}$/.test(data.cardCvc ?? "")) {
      ctx.addIssue({ code: "custom", path: ["cardCvc"], message: "Enter the 3–4 digit code" });
    }
  });

export const productSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(120),
  slug: z
    .string()
    .trim()
    .max(60)
    .optional()
    .or(z.literal("")),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(4000),
  price: z.coerce.number().int().min(1, "Price must be at least Rs 1").max(10_000_000),
  compareAtPrice: z
    .union([z.coerce.number().int().min(0), z.literal("")])
    .optional()
    .transform((value) => (value === "" || value === undefined ? null : value)),
  categoryId: z.string().min(1, "Choose a category"),
  imageUrl: z.url("Enter a valid image URL"),
  stock: z.coerce.number().int().min(0).max(100_000),
  featured: z.boolean().default(false),
});

export const orderStatusSchema = z.object({
  status: z.enum(["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"]),
});

export type ProductInput = z.infer<typeof productSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
