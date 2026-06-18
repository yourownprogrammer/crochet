const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const dbFile = path.join(__dirname, '../dev.db');
const adapter = new PrismaBetterSqlite3({ url: `file:${dbFile}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting database seed...');

  // Ensure assets folders exist
  const publicDir = path.join(__dirname, '../public');
  const assetsDir = path.join(publicDir, 'assets');
  const uploadsDir = path.join(publicDir, 'uploads');

  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir);
  if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

  // Generate elegant SVG placeholders for each product category & item to ensure visual excellence
  createSvgPlaceholder(path.join(assetsDir, 'logo.svg'), 'Loom & Petal', 'Boutique Crochet');
  createSvgPlaceholder(path.join(assetsDir, 'cat-bags.svg'), 'Crochet Bags', 'Premium Totes & Clutches');
  createSvgPlaceholder(path.join(assetsDir, 'cat-baby.svg'), 'Baby Wear', 'Hypoallergenic Bonnet & Booties');
  createSvgPlaceholder(path.join(assetsDir, 'cat-plushies.svg'), 'Amigurumi', 'Adorable Velvet Snugglers');
  createSvgPlaceholder(path.join(assetsDir, 'cat-keychains.svg'), 'Keychains', 'Artisanal Charms & Accents');
  createSvgPlaceholder(path.join(assetsDir, 'cat-cardigans.svg'), 'Wearables', 'Cozy Oversized Cardigans');
  createSvgPlaceholder(path.join(assetsDir, 'cat-decor.svg'), 'Home Decor', 'Textured Pillows & Blankets');
  createSvgPlaceholder(path.join(assetsDir, 'cat-gifts.svg'), 'Custom Gifts', 'Bespoke Love-Knot Keepsakes');

  // Product specific SVGs
  createSvgPlaceholder(path.join(assetsDir, 'prod-tote.svg'), 'Shell Tote Bag', '100% Organic Cotton Cord');
  createSvgPlaceholder(path.join(assetsDir, 'prod-hobo.svg'), 'Slouchy Hobo Bag', 'Artisanal Joined Daisy Motifs');
  createSvgPlaceholder(path.join(assetsDir, 'prod-baby-set.svg'), 'Heirloom Baby Set', 'Cardigan, Bonnet & Booties');
  createSvgPlaceholder(path.join(assetsDir, 'prod-romper.svg'), 'Ruffle Romper', 'Breathable Mercerized Cotton');
  createSvgPlaceholder(path.join(assetsDir, 'prod-fawn.svg'), 'Seraphina Fawn', 'Chunky Velvet Plushie');
  createSvgPlaceholder(path.join(assetsDir, 'prod-penguin.svg'), 'Oliver Penguin', 'Chubby Amigurumi Classic');
  createSvgPlaceholder(path.join(assetsDir, 'prod-tulip.svg'), 'Tulip Car Charm', 'Hanging Rearview Ornament');
  createSvgPlaceholder(path.join(assetsDir, 'prod-cardigan.svg'), 'Chunky Cardigan', 'Waffle Stitch drop-shoulder');
  createSvgPlaceholder(path.join(assetsDir, 'prod-pillow.svg'), 'Meadow Pillow', 'Floral Relief Relief Motif');
  createSvgPlaceholder(path.join(assetsDir, 'prod-blanket.svg'), 'Love-Knots Blanket', 'Luxury Bamboo Heirloom');

  // Clear existing data in correct sequence to prevent foreign key errors
  console.log('🧹 Clearing old records...');
  await prisma.activityLog.deleteMany({});
  await prisma.setting.deleteMany({});
  await prisma.banner.deleteMany({});
  await prisma.contactMessage.deleteMany({});
  await prisma.galleryImage.deleteMany({});
  await prisma.coupon.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.customOrderRequest.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.cart.deleteMany({});
  await prisma.productImage.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  // 1. Create Users
  console.log('👤 Seeding users...');
  const adminPasswordHash = await bcrypt.hash('adminsecurepass', 10);
  const customerPasswordHash = await bcrypt.hash('customersecurepass', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Loom & Petal Admin',
      email: 'admin@loomandpetal.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'Abish Kumar',
      email: 'customer@loomandpetal.com',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
    },
  });

  // 2. Create Categories
  console.log('📂 Seeding categories...');
  const catBags = await prisma.category.create({
    data: {
      name: 'Crochet Bags',
      slug: 'crochet-bags',
      description: 'Elegant, sturdy, and hand-woven shoulder bags, totes, and purses crafted for high-end boutique aesthetics.',
      image: '/assets/cat-bags.svg',
    },
  });

  const catBaby = await prisma.category.create({
    data: {
      name: 'Baby Crochet Clothes',
      slug: 'baby-crochet-clothes',
      description: 'Ultra-soft, organic, and hypoallergenic knitwear tailored with love for infants and toddlers.',
      image: '/assets/cat-baby.svg',
    },
  });

  const catPlushies = await prisma.category.create({
    data: {
      name: 'Amigurumi & Plushies',
      slug: 'amigurumi-plushies',
      description: 'Chubby velvet plush animals stuffed with hypoallergenic filling. Perfect cuddling companions for all ages.',
      image: '/assets/cat-plushies.svg',
    },
  });

  const catKeychains = await prisma.category.create({
    data: {
      name: 'Keychains & Charms',
      slug: 'keychains',
      description: 'Charming floral rearview ornaments, bag accents, and miniature handmade accessories.',
      image: '/assets/cat-keychains.svg',
    },
  });

  const catCardigans = await prisma.category.create({
    data: {
      name: 'Cardigans & Wearables',
      slug: 'cardigans-wearables',
      description: 'Oversized waffle-knit and balloon-sleeved cardigans designed for premium everyday comfort and style.',
      image: '/assets/cat-cardigans.svg',
    },
  });

  const catDecor = await prisma.category.create({
    data: {
      name: 'Home Decor',
      slug: 'home-decor',
      description: 'Warm and textural throw blankets, cozy relief pillows, and table accents made to elevate your living space.',
      image: '/assets/cat-decor.svg',
    },
  });

  const catGifts = await prisma.category.create({
    data: {
      name: 'Custom Handmade Gifts',
      slug: 'custom-handmade-gifts',
      description: 'Intricately knit personalized blankets and baby tokens designed as lifelong heirlooms.',
      image: '/assets/cat-gifts.svg',
    },
  });

  // 3. Create Products
  console.log('🛍️ Seeding products...');
  
  const productsData = [
    {
      categoryId: catBags.id,
      name: 'Classic Shell Tote Bag',
      slug: 'classic-shell-tote-bag',
      description: 'A luxurious, spacious shoulder bag hand-crocheted using a gorgeous textured shell stitch. Designed with sturdy, comfortable shoulder straps and an elegant organic linen lining inside.',
      price: 7500, // $75.00
      discountPrice: 6800, // $68.00
      mainImage: '/assets/prod-tote.svg',
      stockStatus: 'IN_STOCK',
      makingStatus: 'MADE_TO_ORDER',
      colors: JSON.stringify(['Natural Cream', 'Earthy Sand', 'Sage Green']),
      sizes: JSON.stringify(['Medium', 'Large']),
      material: '100% Organic Cotton Cord',
      makingTime: '3-5 days',
      deliveryTime: '3-5 business days',
      careInstructions: 'Hand wash gently in lukewarm water with mild organic soap. Lay flat on a clean towel to dry. Do not wring, bleach, or tumble dry.',
      isFeatured: true,
    },
    {
      categoryId: catBags.id,
      name: 'Daisy Slouchy Hobo Bag',
      slug: 'daisy-slouchy-hobo-bag',
      description: 'Boho-chic meets boutique luxury. This slouchy hobo bag features beautiful hand-joined crochet daisy motifs. It is fully lined with soft muslin and has a secure hidden magnetic clasp.',
      price: 8900, // $89.00
      mainImage: '/assets/prod-hobo.svg',
      stockStatus: 'IN_STOCK',
      makingStatus: 'READY_STOCK',
      colors: JSON.stringify(['Vintage Cream', 'Blush Rose', 'Soft Sage']),
      sizes: JSON.stringify(['One Size']),
      material: 'Premium Soft Cotton Blend',
      makingTime: 'Ready to ship',
      deliveryTime: '2-4 business days',
      careInstructions: 'Spot clean only with a damp cloth and mild soap. Air dry in the shade.',
      isFeatured: true,
    },
    {
      categoryId: catBaby.id,
      name: 'Heritage Heirloom Baby Set',
      slug: 'heritage-heirloom-baby-set',
      description: 'A beautiful hand-knitted baby set comprising a soft cardigan, matching booties, and a cozy bonnet. Crafted from ultra-soft, breathable bamboo yarn that is gentle on sensitive newborn skin.',
      price: 6500, // $65.00
      mainImage: '/assets/prod-baby-set.svg',
      stockStatus: 'IN_STOCK',
      makingStatus: 'MADE_TO_ORDER',
      colors: JSON.stringify(['Oatmeal', 'Soft Cream', 'Pastel Pink']),
      sizes: JSON.stringify(['0-3 Months', '3-6 Months', '6-12 Months']),
      material: 'Hypoallergenic 100% Bamboo Yarn',
      makingTime: '5-7 days',
      deliveryTime: '3-5 business days',
      careInstructions: 'Machine wash in delicate or wool cycle inside a mesh laundry bag. Reshape while wet and dry flat.',
      isFeatured: true,
    },
    {
      categoryId: catBaby.id,
      name: 'Peachy Keen Ruffle Romper',
      slug: 'peachy-keen-ruffle-romper',
      description: 'An adorable baby romper featuring charming ruffle details along the straps and leg openings. Includes secure, polished wooden buttons at the back for easy dressing and quick changes.',
      price: 4200, // $42.00
      discountPrice: 3800, // $38.00
      mainImage: '/assets/prod-romper.svg',
      stockStatus: 'IN_STOCK',
      makingStatus: 'MADE_TO_ORDER',
      colors: JSON.stringify(['Peach Cream', 'Muted Lavender']),
      sizes: JSON.stringify(['3-6 Months', '6-12 Months']),
      material: 'Soft Mercerized Cotton',
      makingTime: '4-6 days',
      deliveryTime: '3-5 business days',
      careInstructions: 'Hand wash cold, reshape, and lay flat to dry to maintain ruffle structure.',
      isFeatured: false,
    },
    {
      categoryId: catPlushies.id,
      name: 'Seraphina the Soft Fawn',
      slug: 'seraphina-soft-fawn',
      description: 'Meet Seraphina, the sweetest handmade fawn plushie. Crocheted with velvety-soft chenille yarn and stuffed with premium hypoallergenic fiberfill, she is the perfect comforting companion.',
      price: 4800, // $48.00
      mainImage: '/assets/prod-fawn.svg',
      stockStatus: 'IN_STOCK',
      makingStatus: 'READY_STOCK',
      colors: JSON.stringify(['Fawn Brown', 'Pastel Rose']),
      sizes: JSON.stringify(['10 inches tall']),
      material: 'Ultra-Plush Chenille Yarn',
      makingTime: 'Ready to ship',
      deliveryTime: '2-3 business days',
      careInstructions: 'Spot clean gently with cold water. Avoid rubbing. Do not submerge or machine wash to safeguard safety eyes.',
      isFeatured: true,
    },
    {
      categoryId: catPlushies.id,
      name: 'Oliver the Chubby Penguin',
      slug: 'oliver-chubby-penguin',
      description: 'A round, squishy, and adorable chubby penguin plushie. Features cute little safety eyes, felt beak, and hand-embroidered blushing pink cheeks. Perfect for baby nurseries or desk buddies.',
      price: 3500, // $35.00
      mainImage: '/assets/prod-penguin.svg',
      stockStatus: 'IN_STOCK',
      makingStatus: 'READY_STOCK',
      colors: JSON.stringify(['Charcoal & Cream', 'Mint Green']),
      sizes: JSON.stringify(['6 inches tall']),
      material: 'Soft Cotton Acrylic Blend',
      makingTime: 'Ready to ship',
      deliveryTime: '2-3 business days',
      careInstructions: 'Hand wash in cold water, squeeze out water gently without wringing, and dry flat.',
      isFeatured: false,
    },
    {
      categoryId: catKeychains.id,
      name: 'Boutique Tulip Car Charm',
      slug: 'boutique-tulip-car-charm',
      description: 'An elegant hanging charm for your car rearview mirror, closet, or purse. Features three beautifully crocheted tulips suspended from a soft sage green vine with adjustable tie-on straps.',
      price: 2200, // $22.00
      mainImage: '/assets/prod-tulip.svg',
      stockStatus: 'IN_STOCK',
      makingStatus: 'READY_STOCK',
      colors: JSON.stringify(['Soft Pink', 'Sunshine Yellow', 'Lavender Fields']),
      sizes: JSON.stringify(['One Size']),
      material: 'Premium Milk Cotton Yarn',
      makingTime: 'Ready to ship',
      deliveryTime: '2-3 business days',
      careInstructions: 'Spot clean or dust gently. Do not machine wash.',
      isFeatured: false,
    },
    {
      categoryId: catCardigans.id,
      name: 'Chunky Waffle Knit Cardigan',
      slug: 'chunky-waffle-knit-cardigan',
      description: 'A luxurious chunky cardigan hand-crocheted in a beautiful, heavy-weight waffle stitch. Features drop shoulders, relaxed balloon sleeves, and ribbed cuffs for a cozy, oversized boutique look.',
      price: 14500, // $145.00
      discountPrice: 13000, // $130.00
      mainImage: '/assets/prod-cardigan.svg',
      stockStatus: 'IN_STOCK',
      makingStatus: 'MADE_TO_ORDER',
      colors: JSON.stringify(['Hazelnut Brown', 'Cream Linen', 'Forest Sage']),
      sizes: JSON.stringify(['S/M', 'L/XL']),
      material: 'Chunky Premium Acrylic & Wool Blend',
      makingTime: '10-14 days',
      deliveryTime: '3-5 business days',
      careInstructions: 'Hand wash in cold water with wool detergent or dry clean. Lay flat to dry on a mesh rack. Never hang a wet crochet garment, fold to store.',
      isFeatured: true,
    },
    {
      categoryId: catDecor.id,
      name: 'Cozy Meadow Throw Pillow',
      slug: 'cozy-meadow-throw-pillow',
      description: 'Elevate your living space with this beautiful, highly textured crochet throw pillow cover. Features detailed floral relief motifs on the front panel and secure, organic wooden button closures at the back.',
      price: 5800, // $58.00
      mainImage: '/assets/prod-pillow.svg',
      stockStatus: 'IN_STOCK',
      makingStatus: 'MADE_TO_ORDER',
      colors: JSON.stringify(['Linen & Sage', 'Linen & Rose']),
      sizes: JSON.stringify(['16x16 inches']),
      material: 'Natural Cotton & Wool Blend',
      makingTime: '5-7 days',
      deliveryTime: '3-5 business days',
      careInstructions: 'Remove pillow insert. Hand wash cover in cold water with gentle detergent. Dry flat.',
      isFeatured: false,
    },
    {
      categoryId: catGifts.id,
      name: 'Bespoke Love-Knots Blanket',
      slug: 'bespoke-love-knots-blanket',
      description: 'The ultimate custom heirloom gift. This blanket features a highly intricate love-knot lace pattern. Extremely soft, premium, and durable. Perfect for baby showers, weddings, or as a timeless family keepsake.',
      price: 18000, // $180.00
      mainImage: '/assets/prod-blanket.svg',
      stockStatus: 'IN_STOCK',
      makingStatus: 'MADE_TO_ORDER',
      colors: JSON.stringify(['Neutral Creams', 'Pastel Meadow Mix']),
      sizes: JSON.stringify(['Baby Blanket (30x40")', 'Throw Blanket (50x60")']),
      material: 'Luxury Bamboo Cotton Yarn',
      makingTime: '14-21 days',
      deliveryTime: '4-7 business days',
      careInstructions: 'Hand wash cold or machine wash inside a large laundry bag on delicate cold cycle. Lay flat to dry.',
      isFeatured: true,
    },
  ];

  for (const product of productsData) {
    const createdProduct = await prisma.product.create({
      data: product,
    });

    // Create extra gallery image slots for multi-image gallery
    await prisma.productImage.create({
      data: {
        productId: createdProduct.id,
        url: createdProduct.mainImage,
        sortOrder: 1,
      },
    });
  }

  const seededProducts = await prisma.product.findMany();
  console.log(`✅ Seeded ${seededProducts.length} premium products.`);

  // 4. Create Coupons
  console.log('🏷️ Seeding coupons...');
  await prisma.coupon.create({
    data: {
      code: 'LOOM10',
      discountType: 'PERCENTAGE',
      value: 10, // 10% discount
      expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 180 days
      maxUses: 100,
    },
  });

  await prisma.coupon.create({
    data: {
      code: 'WELCOME500',
      discountType: 'FIXED_AMOUNT',
      value: 500, // $5.00 in cents
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
      maxUses: 500,
    },
  });

  // 5. Create Reviews
  console.log('⭐ Seeding reviews...');
  const bag = seededProducts.find((p) => p.slug === 'classic-shell-tote-bag');
  if (bag) {
    await prisma.review.create({
      data: {
        productId: bag.id,
        userId: customer.id,
        rating: 5,
        comment: 'This bag is absolutely gorgeous! The tension in the shell stitching is perfect, and the lining feels incredibly high quality. I get compliments every time I wear it.',
      },
    });
  }

  const baby = seededProducts.find((p) => p.slug === 'heritage-heirloom-baby-set');
  if (baby) {
    await prisma.review.create({
      data: {
        productId: baby.id,
        userId: customer.id,
        rating: 5,
        comment: 'The softest baby set I have ever felt. The bamboo yarn is extremely silky and light, and the oatmeal color is a beautiful neutral shade. Will buy again as gifts!',
      },
    });
  }

  // 6. Create Gallery Images
  console.log('🖼️ Seeding gallery...');
  await prisma.galleryImage.create({
    data: { title: 'Daisy Slouchy Hobo Bag Details', imageUrl: '/assets/prod-hobo.svg' },
  });
  await prisma.galleryImage.create({
    data: { title: 'Crafting process with organic cotton cord', imageUrl: '/assets/prod-tote.svg' },
  });
  await prisma.galleryImage.create({
    data: { title: 'Soft fawn amigurumi sitting in a nursery', imageUrl: '/assets/prod-fawn.svg' },
  });
  await prisma.galleryImage.create({
    data: { title: 'Waffle cardigan stitching up close', imageUrl: '/assets/prod-cardigan.svg' },
  });

  // 7. Create Homepage Banners
  console.log('🚩 Seeding banners...');
  await prisma.banner.create({
    data: {
      title: 'Handmade Crochet Pieces Made With Care',
      subtitle: 'Soft, unique, and carefully crafted crochet products for gifts, style, babies, and everyday comfort.',
      imageUrl: '/assets/logo.svg',
      linkUrl: '/shop',
      sortOrder: 1,
    },
  });

  // 8. Create Default settings
  console.log('⚙️ Seeding settings...');
  await prisma.setting.create({
    data: { key: 'site_name', value: 'Loom & Petal' },
  });
  await prisma.setting.create({
    data: { key: 'whatsapp_number', value: '+1234567890' },
  });
  await prisma.setting.create({
    data: { key: 'shipping_flat_rate', value: '500' }, // $5.00
  });

  console.log('🎉 Database seeding complete!');
}

// Helper to write styled SVG files so the page looks beautiful without external image downloads
function createSvgPlaceholder(filePath, title, subtitle) {
  const content = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
    <rect width="800" height="600" fill="#FAF7F2"/>
    <rect x="20" y="20" width="760" height="560" rx="16" fill="none" stroke="#D9B99B" stroke-width="2" stroke-dasharray="8 6"/>
    <!-- Decorative crochet grid background -->
    <path d="M 0 100 L 800 100 M 0 200 L 800 200 M 0 300 L 800 300 M 0 400 L 800 400 M 0 500 L 800 500 M 100 0 L 100 600 M 200 0 L 200 600 M 300 0 L 300 600 M 400 0 L 400 600 M 500 0 L 500 600 M 600 0 L 600 600 M 700 0 L 700 600" stroke="#F4EFE6" stroke-width="1"/>
    <!-- Soft circular badge in background -->
    <circle cx="400" cy="280" r="140" fill="#FFFDF9" filter="drop-shadow(0 4px 12px rgba(46,42,39,0.03))"/>
    <circle cx="400" cy="280" r="139" fill="none" stroke="#C97C8A" stroke-width="1" stroke-dasharray="4 4"/>
    
    <!-- Stylized crochet yarn/hook decoration -->
    <path d="M 330 260 C 330 230, 360 210, 400 210 C 440 210, 470 230, 470 260 C 470 290, 420 310, 400 340 C 390 320, 330 290, 330 260 Z" fill="none" stroke="#8B5E3C" stroke-width="3" stroke-linecap="round"/>
    <path d="M 360 260 C 360 250, 380 240, 400 240 C 420 240, 440 250, 440 260" fill="none" stroke="#C97C8A" stroke-width="2"/>
    <circle cx="400" cy="340" r="6" fill="#8B5E3C"/>
    
    <!-- Title Text -->
    <text x="400" y="470" font-family="'Cormorant Garamond', 'Playfair Display', Georgia, serif" font-size="34" font-weight="600" fill="#2E2A27" text-anchor="middle">${title}</text>
    <!-- Subtitle Text -->
    <text x="400" y="510" font-family="'Plus Jakarta Sans', Inter, sans-serif" font-size="16" fill="#8B5E3C" letter-spacing="1.5" text-anchor="middle">${subtitle.toUpperCase()}</text>
    
    <!-- Small brand corner stamps -->
    <text x="50" y="60" font-family="Georgia, serif" font-size="12" font-style="italic" fill="#D9B99B">Loom &amp; Petal</text>
    <text x="750" y="60" font-family="Georgia, serif" font-size="12" font-style="italic" fill="#D9B99B" text-anchor="end">Handmade</text>
  </svg>`;
  
  fs.writeFileSync(filePath, content, 'utf8');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
