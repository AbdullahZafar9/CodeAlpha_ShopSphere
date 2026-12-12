import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const categories = [
  {
    slug: "audio",
    name: "Audio",
    description: "Headphones, earbuds and speakers tuned for everyday listening.",
    imageUrl: img("photo-1546435770-a3e426bf472b"),
    position: 1,
  },
  {
    slug: "wearables",
    name: "Wearables",
    description: "Watches, bands and shades that keep up with your day.",
    imageUrl: img("photo-1523275335684-37898b6baf30"),
    position: 2,
  },
  {
    slug: "workspace",
    name: "Workspace",
    description: "Keyboards, lighting and seating for a desk you enjoy.",
    imageUrl: img("photo-1593640495253-23196b27a87f"),
    position: 3,
  },
  {
    slug: "accessories",
    name: "Accessories",
    description: "The small things that make the big things better.",
    imageUrl: img("photo-1553062407-98eeb64c6a62"),
    position: 4,
  },
];

const products = [
  {
    slug: "aura-studio-headphones",
    name: "Aura Studio Headphones",
    category: "audio",
    price: 18_999,
    compareAtPrice: 22_999,
    stock: 12,
    featured: true,
    imageUrl: img("photo-1505740420928-5e560c06d30e"),
    description:
      "Closed-back headphones with memory-foam cups, 40 mm drivers and a 30-hour battery. Tuned slightly warm so long listening sessions stay comfortable.",
  },
  {
    slug: "pulse-wireless-earbuds",
    name: "Pulse Wireless Earbuds",
    category: "audio",
    price: 8_499,
    compareAtPrice: 9_999,
    stock: 24,
    featured: true,
    imageUrl: img("photo-1590658268037-6bf12165a8df"),
    description:
      "Compact true-wireless earbuds with active noise cancelling, touch controls and a pocketable charging case. IPX4 rated for workouts and commutes.",
  },
  {
    slug: "orbit-bluetooth-speaker",
    name: "Orbit Bluetooth Speaker",
    category: "audio",
    price: 6_999,
    compareAtPrice: null,
    stock: 18,
    featured: false,
    imageUrl: img("photo-1608043152269-423dbba4e7e1"),
    description:
      "A palm-sized speaker that punches above its size. 12 hours of playback, USB-C charging and a strap that clips onto a backpack or bike frame.",
  },
  {
    slug: "meridian-smartwatch",
    name: "Meridian Smartwatch",
    category: "wearables",
    price: 24_999,
    compareAtPrice: 29_999,
    stock: 8,
    featured: true,
    imageUrl: img("photo-1523275335684-37898b6baf30"),
    description:
      "A 44 mm AMOLED smartwatch with heart-rate and sleep tracking, GPS and a five-day battery. Swappable straps included in the box.",
  },
  {
    slug: "stride-fitness-band",
    name: "Stride Fitness Band",
    category: "wearables",
    price: 5_499,
    compareAtPrice: null,
    stock: 30,
    featured: false,
    imageUrl: img("photo-1576243345690-4e4b79b63288"),
    description:
      "Lightweight band with step, sleep and workout tracking. Two weeks per charge and a screen that stays readable in direct sunlight.",
  },
  {
    slug: "solstice-sunglasses",
    name: "Solstice Sunglasses",
    category: "wearables",
    price: 3_999,
    compareAtPrice: 5_499,
    stock: 15,
    featured: true,
    imageUrl: img("photo-1511499767150-a48a237f0083"),
    description:
      "Polarised lenses in a hand-polished acetate frame. Light enough to forget you're wearing them, sturdy enough to live in a bag.",
  },
  {
    slug: "tactile-mechanical-keyboard",
    name: "Tactile Mechanical Keyboard",
    category: "workspace",
    price: 12_999,
    compareAtPrice: 14_999,
    stock: 10,
    featured: true,
    imageUrl: img("photo-1587829741301-dc798b83add3"),
    description:
      "A 75% layout with hot-swappable tactile switches, PBT keycaps and both USB-C and Bluetooth. Sounds solid without waking the neighbours.",
  },
  {
    slug: "glide-wireless-mouse",
    name: "Glide Wireless Mouse",
    category: "workspace",
    price: 4_299,
    compareAtPrice: null,
    stock: 22,
    featured: false,
    imageUrl: img("photo-1527864550417-7fd91fc51a46"),
    description:
      "Ergonomic shape, silent clicks and a sensor that tracks cleanly on a desk mat or bare wood. Runs for months on one AA battery.",
  },
  {
    slug: "halo-desk-lamp",
    name: "Halo Desk Lamp",
    category: "workspace",
    price: 7_499,
    compareAtPrice: null,
    stock: 14,
    featured: true,
    imageUrl: img("photo-1507473885765-e6ed057f782c"),
    description:
      "An adjustable LED lamp with warm-to-cool colour temperature and a memory for your favourite brightness. Arm folds flat when you need the desk back.",
  },
  {
    slug: "ergo-mesh-chair",
    name: "Ergo Mesh Chair",
    category: "workspace",
    price: 32_999,
    compareAtPrice: 38_999,
    stock: 4,
    featured: true,
    imageUrl: img("photo-1580480055273-228ff5388ef8"),
    description:
      "Breathable mesh back, adjustable lumbar support and 4D armrests. Built for eight-hour days, simple to assemble in under twenty minutes.",
  },
  {
    slug: "grid-desk-mat",
    name: "Grid Desk Mat",
    category: "workspace",
    price: 2_499,
    compareAtPrice: null,
    stock: 40,
    featured: false,
    imageUrl: img("photo-1531346878377-a5be20888e57"),
    description:
      "A 90 × 40 cm stitched-edge mat with a soft cloth top and non-slip rubber base. Big enough for a keyboard and a full-size mouse.",
  },
  {
    slug: "trek-commuter-backpack",
    name: "Trek Commuter Backpack",
    category: "accessories",
    price: 9_999,
    compareAtPrice: null,
    stock: 16,
    featured: true,
    imageUrl: img("photo-1553062407-98eeb64c6a62"),
    description:
      "A 22 L water-resistant backpack with a padded 16-inch laptop sleeve, quick-access top pocket and luggage pass-through for travel days.",
  },
  {
    slug: "frame-compact-camera",
    name: "Frame Compact Camera",
    category: "accessories",
    price: 54_999,
    compareAtPrice: null,
    stock: 3,
    featured: false,
    imageUrl: img("photo-1516035069371-29a1b244cc32"),
    description:
      "A pocketable camera with a 24 MP sensor, 4K video and a tilting screen. Great for street photography when a phone feels too easy.",
  },
  {
    slug: "daily-ceramic-mug",
    name: "Daily Ceramic Mug",
    category: "accessories",
    price: 1_299,
    compareAtPrice: null,
    stock: 50,
    featured: false,
    imageUrl: img("photo-1514228742587-6b1558fcca3d"),
    description:
      "A 350 ml stoneware mug with a matte glaze and a handle that actually fits. Dishwasher and microwave safe, because mornings are hard enough.",
  },
  {
    slug: "field-notes-notebook",
    name: "Field Notes Notebook",
    category: "accessories",
    price: 1_899,
    compareAtPrice: null,
    stock: 35,
    featured: false,
    imageUrl: img("photo-1531346878377-a5be20888e57"),
    description:
      "A lay-flat notebook with 160 dot-grid pages and a soft-touch cover. Small enough for a jacket pocket, sturdy enough for a backpack.",
  },
];

const reviews = [
  { product: "aura-studio-headphones", user: "demo", rating: 5, title: "Comfortable for full days", body: "Wore them through a 6-hour editing session and forgot they were on. Bass is present without being muddy." },
  { product: "aura-studio-headphones", user: "sara", rating: 4, title: "Great sound, snug fit", body: "Sound is excellent for the price. Clamping force took a couple of days to relax." },
  { product: "pulse-wireless-earbuds", user: "sara", rating: 5, title: "Perfect commute pair", body: "ANC handles the bus well and the case disappears in a jeans pocket." },
  { product: "meridian-smartwatch", user: "bilal", rating: 4, title: "Battery actually lasts", body: "Five days with notifications on. The sleep tracking is a little optimistic, but everything else is solid." },
  { product: "tactile-mechanical-keyboard", user: "demo", rating: 5, title: "Exactly the typing feel I wanted", body: "Swapped in the included switches in ten minutes. Bluetooth switching between my laptop and desktop just works." },
  { product: "solstice-sunglasses", user: "sara", rating: 4, title: "Light and sturdy", body: "Polarised lenses are genuinely good at cutting glare. Wish the case was a bit smaller." },
  { product: "trek-commuter-backpack", user: "bilal", rating: 5, title: "Fits my whole week", body: "Laptop, gym kit and lunch with room left over. The top pocket is perfect for keys and cards." },
  { product: "halo-desk-lamp", user: "demo", rating: 4, title: "Warm light, tidy cable", body: "The warm setting is lovely at night. The base is heavier than it looks, which is good." },
];

async function main() {
  console.log("Clearing demo data…");
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.address.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("demo12345", 12);
  const adminHash = await bcrypt.hash("admin12345", 12);

  console.log("Creating users…");
  const [demo, sara, bilal] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Demo Shopper",
        email: "demo@shopsphere.app",
        passwordHash,
        avatarColor: "#6366f1",
      },
    }),
    prisma.user.create({
      data: {
        name: "Sara Khan",
        email: "sara@shopsphere.app",
        passwordHash,
        avatarColor: "#ec4899",
      },
    }),
    prisma.user.create({
      data: {
        name: "Bilal Ahmed",
        email: "bilal@shopsphere.app",
        passwordHash,
        avatarColor: "#14b8a6",
      },
    }),
  ]);

  await prisma.user.create({
    data: {
      name: "Store Admin",
      email: "admin@shopsphere.app",
      passwordHash: adminHash,
      role: "ADMIN",
      avatarColor: "#0f172a",
    },
  });

  console.log("Creating catalogue…");
  for (const category of categories) {
    await prisma.category.create({
      data: {
        ...category,
        products: {
          create: products
            .filter((product) => product.category === category.slug)
            .map((product) => ({
              slug: product.slug,
              name: product.name,
              description: product.description,
              price: product.price,
              compareAtPrice: product.compareAtPrice,
              imageUrl: product.imageUrl,
              stock: product.stock,
              featured: product.featured,
            })),
        },
      },
    });
  }

  const bySlug = new Map(
    (await prisma.product.findMany({ select: { id: true, slug: true } })).map((product) => [
      product.slug,
      product.id,
    ]),
  );
  const users = { demo, sara, bilal } as const;

  console.log("Creating reviews…");
  for (const review of reviews) {
    const productId = bySlug.get(review.product);
    const userId = users[review.user as keyof typeof users].id;
    if (!productId) continue;
    await prisma.review.create({
      data: {
        productId,
        userId,
        rating: review.rating,
        title: review.title,
        body: review.body,
      },
    });
  }

  const line = (slug: string, quantity: number) => {
    const product = products.find((item) => item.slug === slug);
    if (!product) throw new Error(`Unknown seed product ${slug}`);
    return {
      productId: bySlug.get(slug)!,
      name: product.name,
      slug,
      imageUrl: product.imageUrl,
      unitPrice: product.price,
      quantity,
    };
  };

  console.log("Creating orders…");
  const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

  const delivered = await prisma.order.create({
    data: {
      number: "SS-7A21C4",
      userId: demo.id,
      status: "DELIVERED",
      subtotal: 20_298,
      shipping: 0,
      total: 20_298,
      paymentMethod: "card",
      paymentLast4: "4242",
      shipName: "Demo Shopper",
      shipPhone: "0300 1234567",
      shipLine1: "House 12, Street 4",
      shipLine2: "Gulberg III",
      shipCity: "Lahore",
      shipState: "Punjab",
      shipPostalCode: "54000",
      shipCountry: "Pakistan",
      createdAt: daysAgo(24),
      items: { create: [line("aura-studio-headphones", 1), line("daily-ceramic-mug", 1)] },
    },
  });

  await prisma.order.create({
    data: {
      number: "SS-3F90BD",
      userId: demo.id,
      status: "PAID",
      subtotal: 12_999,
      shipping: 250,
      total: 13_249,
      paymentMethod: "card",
      paymentLast4: "1881",
      shipName: "Demo Shopper",
      shipPhone: "0300 1234567",
      shipLine1: "House 12, Street 4",
      shipLine2: "Gulberg III",
      shipCity: "Lahore",
      shipState: "Punjab",
      shipPostalCode: "54000",
      shipCountry: "Pakistan",
      createdAt: daysAgo(2),
      items: { create: [line("tactile-mechanical-keyboard", 1)] },
    },
  });

  await prisma.order.create({
    data: {
      number: "SS-5C18E2",
      userId: sara.id,
      status: "PENDING",
      subtotal: 8_499,
      shipping: 250,
      total: 8_749,
      paymentMethod: "cod",
      shipName: "Sara Khan",
      shipPhone: "0321 7654321",
      shipLine1: "Flat 3B, Sea View Apartments",
      shipCity: "Karachi",
      shipState: "Sindh",
      shipPostalCode: "75600",
      shipCountry: "Pakistan",
      createdAt: daysAgo(1),
      items: { create: [line("pulse-wireless-earbuds", 1)] },
    },
  });

  await prisma.order.create({
    data: {
      number: "SS-9D44A6",
      userId: bilal.id,
      status: "SHIPPED",
      subtotal: 24_999,
      shipping: 0,
      total: 24_999,
      paymentMethod: "card",
      paymentLast4: "7712",
      shipName: "Bilal Ahmed",
      shipPhone: "0333 1122334",
      shipLine1: "Office 7, Blue Area",
      shipCity: "Islamabad",
      shipState: "Islamabad Capital Territory",
      shipPostalCode: "44000",
      shipCountry: "Pakistan",
      createdAt: daysAgo(4),
      items: { create: [line("meridian-smartwatch", 1)] },
    },
  });

  await prisma.address.create({
    data: {
      userId: demo.id,
      label: "Home",
      fullName: "Demo Shopper",
      phone: "0300 1234567",
      line1: "House 12, Street 4",
      line2: "Gulberg III",
      city: "Lahore",
      state: "Punjab",
      postalCode: "54000",
      isDefault: true,
    },
  });

  // Two lines already in the cart so the checkout flow can be demoed immediately.
  await prisma.cartItem.createMany({
    data: [
      { userId: demo.id, productId: bySlug.get("aura-studio-headphones")!, quantity: 1 },
      { userId: demo.id, productId: bySlug.get("tactile-mechanical-keyboard")!, quantity: 1 },
    ],
  });

  console.log(`Seeded ${products.length} products, ${reviews.length} reviews and 4 orders.`);
  console.log("  Shopper: demo@shopsphere.app / demo12345");
  console.log("  Admin:   admin@shopsphere.app / admin12345");
  console.log("  Order", delivered.number, "for the order-history page");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
