const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const Appointment = require('../models/Appointment');
const Newsletter = require('../models/Newsletter');
const SiteContent = require('../models/SiteContent');

const seedDatabase = async ({ clearExisting = true } = {}) => {
  if (clearExisting) {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Coupon.deleteMany({}),
      Order.deleteMany({}),
      Appointment.deleteMany({}),
      Newsletter.deleteMany({}),
      SiteContent.deleteMany({}),
    ]);
  }

  // 1. Seed Users (Admin + Demo Customers)
  const adminUser = await User.create({
    name: 'Elena Varma',
    email: 'admin@maison.com',
    password: 'Password123!',
    phone: '+91 98200 11223',
    role: 'admin',
    addresses: [
      {
        label: 'Flagship Atelier',
        fullName: 'Elena Varma',
        phone: '+91 98200 11223',
        street: '14 Heritage Courtyard, Kala Ghoda',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
        country: 'India',
        isDefault: true,
      },
    ],
  });

  const customerUser = await User.create({
    name: 'Ananya Deshmukh',
    email: 'client@maison.com',
    password: 'Password123!',
    phone: '+91 98199 44556',
    role: 'customer',
    addresses: [
      {
        label: 'Residence',
        fullName: 'Ananya Deshmukh',
        phone: '+91 98199 44556',
        street: '28 Carmichael Road, Malabar Hill',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400026',
        country: 'India',
        isDefault: true,
      },
    ],
  });

  const secondCustomer = await User.create({
    name: 'Vikramaditya Singhania',
    email: 'vikram@maison.com',
    password: 'Password123!',
    phone: '+91 98111 77889',
    role: 'customer',
    addresses: [
      {
        label: 'Residence',
        fullName: 'Vikramaditya Singhania',
        phone: '+91 98111 77889',
        street: '12 Amrita Shergill Marg',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110003',
        country: 'India',
        isDefault: true,
      },
    ],
  });

  // 2. Seed All 7 Required Categories
  const categoryPayload = [
    {
      name: "Women's Wear",
      slug: 'womens-wear',
      description: 'Architectural tailoring, draped silk separates, and fluid day-to-evening silhouettes.',
      image: '/images/womens-collection.jpg',
      displayOrder: 1,
    },
    {
      name: "Men's Wear",
      slug: 'mens-wear',
      description: 'Unstructured double-breasted suiting, raw linen coats, and minimalist evening attire.',
      image: '/images/mens-collection.jpg',
      displayOrder: 2,
    },
    {
      name: 'Bridal Collection',
      slug: 'bridal-collection',
      description: 'Heirloom bridal couture crafted in ivory silk organza, pearl zardozi, and French lace.',
      image: '/images/bridal-atelier.jpg',
      displayOrder: 3,
    },
    {
      name: 'Ethnic Wear',
      slug: 'ethnic-wear',
      description: 'Hand-loomed Benarasi tissue sarees, sculpted anarkalis, and tonal ivory bandhgalas.',
      image: '/images/ethnic-couture.jpg',
      displayOrder: 4,
    },
    {
      name: 'Western Wear',
      slug: 'western-wear',
      description: 'Bias-cut satin evening dresses, wool trench coats, and modern minimalist tailoring.',
      image: '/images/western-tailoring.jpg',
      displayOrder: 5,
    },
    {
      name: 'Accessories',
      slug: 'accessories',
      description: 'Full-grain Italian calfskin bags, sculptural brass jewelry, and hand-rolled silk scarves.',
      image: '/images/accessories-leather.jpg',
      displayOrder: 6,
    },
    {
      name: 'Custom Designs',
      slug: 'custom-designs',
      description: 'Made-to-measure couture commissions conceived individually with Creative Director Elena Varma.',
      image: '/images/bespoke-tailoring.jpg',
      displayOrder: 7,
    },
  ];

  const categories = await Category.insertMany(categoryPayload);
  const catMap = {};
  categories.forEach((c) => {
    catMap[c.slug] = c._id;
  });

  // 3. Seed Luxury Products (14 editorial pieces across all 7 categories)
  const products = await Product.insertMany([
    {
      name: 'Celine Draped Silk Trench',
      slug: 'celine-draped-silk-trench',
      sku: 'MSN-WW-001',
      shortDescription: 'Fluid ivory mulberry silk trench with storm flap and horn buttons.',
      description:
        'Cut from heavyweight 30-momme mulberry silk twill, the Celine Trench captures effortless movement through an elongated storm flap, dropped raglan sleeves, and a detachable tonal waist sash.',
      fabricCare: '100% Mulberry Silk Twill. Specialist dry clean only.',
      price: 68500,
      compareAtPrice: 76000,
      category: catMap['womens-wear'],
      images: ['/images/hero-editorial.jpg', '/images/product-ivory-coat-alt.jpg'],
      sizes: ['XS', 'S', 'M', 'L'],
      colors: [
        { name: 'Warm Ivory', hex: '#EFE9DF' },
        { name: 'Sandstone', hex: '#DED2C1' },
      ],
      stock: 9,
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      tags: ['silk', 'trench', 'outerwear', 'editorial'],
    },
    {
      name: 'Atelier Double-Breasted Wool Blazer',
      slug: 'atelier-double-breasted-wool-blazer',
      sku: 'MSN-WW-002',
      shortDescription: 'Structured camel virgin wool blazer with hand-pick stitched lapels.',
      description:
        'Tailored over 18 hours in our Mumbai atelier, this double-breasted silhouette pairs virgin merino wool with a breathable cupro lining for crisp shoulder definition and refined drape.',
      fabricCare: '100% Virgin Merino Wool, Cupro lining. Dry clean only.',
      price: 54000,
      category: catMap['womens-wear'],
      images: ['/images/womens-collection.jpg', '/images/product-ivory-coat-alt.jpg'],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Camel Taupe', hex: '#A89A88' },
        { name: 'Espresso', hex: '#292722' },
      ],
      stock: 14,
      isFeatured: true,
      isBestSeller: true,
      tags: ['blazer', 'tailoring', 'wool'],
    },
    {
      name: 'Aurelia Ivory Silk Organza Bridal Gown',
      slug: 'aurelia-ivory-silk-organza-bridal-gown',
      sku: 'MSN-BR-001',
      shortDescription: 'Hand-pleated silk organza couture bridal gown with subtle pearl work.',
      description:
        'Designed for the modern bride seeking architectural grace. Layers of pure silk organza cascade from a hand-draped corset bodice, finished with micro-seed pearls along the neckline.',
      fabricCare: 'Pure Silk Organza & French Tulle. Atelier preservation recommended.',
      price: 245000,
      category: catMap['bridal-collection'],
      images: ['/images/bridal-atelier.jpg', '/images/lookbook-silk.jpg'],
      sizes: ['XS', 'S', 'M', 'L', 'Custom'],
      colors: [
        { name: 'Champagne Ivory', hex: '#F9F6EF' },
        { name: 'Alabaster', hex: '#FFFFFF' },
      ],
      stock: 4,
      isFeatured: true,
      isNewArrival: true,
      isCustomAvailable: true,
      tags: ['bridal', 'couture', 'gown', 'organza'],
    },
    {
      name: 'Solstice Pearl-Veil Couture Ensemble',
      slug: 'solstice-pearl-veil-couture-ensemble',
      sku: 'MSN-BR-002',
      shortDescription: 'Sculpted ivory silk bridal column gown paired with cathedral tulle veil.',
      description:
        'An understated bridal silhouette featuring an asymmetric draped neckline, concealed silk-covered buttons along the spine, and a whisper-light three-meter cathedral veil.',
      fabricCare: '100% Silk Crepe & Silk Tulle. Specialist couture clean.',
      price: 198000,
      category: catMap['bridal-collection'],
      images: ['/images/lookbook-silk.jpg', '/images/bridal-atelier.jpg'],
      sizes: ['XS', 'S', 'M', 'Custom'],
      colors: [{ name: 'Pearl Ivory', hex: '#F9F6EF' }],
      stock: 3,
      isFeatured: false,
      isNewArrival: true,
      isCustomAvailable: true,
      tags: ['bridal', 'veil', 'minimalist'],
    },
    {
      name: 'Verrier Taupe Linen-Silk Suit',
      slug: 'verrier-taupe-linen-silk-suit',
      sku: 'MSN-MW-001',
      shortDescription: 'Unstructured two-piece Italian linen-silk suit in warm taupe.',
      description:
        'Breathable Belgian flax woven with raw tussar silk creates a relaxed yet razor-sharp silhouette. Features peak lapels, horn buttons, and pleated single-break trousers.',
      fabricCare: '65% Belgian Linen, 35% Raw Silk. Dry clean only.',
      price: 78000,
      category: catMap['mens-wear'],
      images: ['/images/mens-collection.jpg', '/images/product-mens-jacket-alt.jpg'],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Warm Taupe', hex: '#A89A88' },
        { name: 'Umber', hex: '#765B48' },
      ],
      stock: 11,
      isFeatured: true,
      isBestSeller: true,
      tags: ['menswear', 'suit', 'linen'],
    },
    {
      name: 'Noir Cashmere Atelier Overcoat',
      slug: 'noir-cashmere-atelier-overcoat',
      sku: 'MSN-MW-002',
      shortDescription: 'Full-length double-faced cashmere wool coat in deep espresso.',
      description:
        'Hand-finished seams and an enveloping drape elevate this winter overcoat into an enduring wardrobe cornerstone. Designed to layer effortlessly over evening suiting or knitwear.',
      fabricCare: '90% Virgin Wool, 10% Cashmere. Dry clean only.',
      price: 92000,
      compareAtPrice: 105000,
      category: catMap['mens-wear'],
      images: ['/images/product-mens-jacket-alt.jpg', '/images/mens-collection.jpg'],
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Espresso Dark', hex: '#292722' },
        { name: 'Camel', hex: '#A89A88' },
      ],
      stock: 6,
      isNewArrival: true,
      tags: ['coat', 'cashmere', 'menswear'],
    },
    {
      name: 'Zari Champagne Handloom Saree',
      slug: 'zari-champagne-handloom-saree',
      sku: 'MSN-ET-001',
      shortDescription: 'Hand-woven Benarasi katan silk tissue saree with antique gold border.',
      description:
        'Woven over six weeks by master artisans in Varanasi, this luminous champagne-gold tissue saree catches ambient light with quiet opulence. Includes an unstitched raw silk blouse piece.',
      fabricCare: 'Pure Katan Silk & Tested Zari. Dry clean & wrap in muslin.',
      price: 84000,
      category: catMap['ethnic-wear'],
      images: ['/images/ethnic-couture.jpg', '/images/lookbook-silk.jpg'],
      sizes: ['Free Size'],
      colors: [
        { name: 'Champagne Gold', hex: '#DED2C1' },
        { name: 'Antique Bronze', hex: '#765B48' },
      ],
      stock: 7,
      isFeatured: true,
      isBestSeller: true,
      tags: ['saree', 'handloom', 'ethnic', 'festive'],
    },
    {
      name: 'Suhana Ivory Chanderi Anarkali',
      slug: 'suhana-ivory-chanderi-anarkali',
      sku: 'MSN-ET-002',
      shortDescription: 'Twelve-kali ivory Chanderi silk anarkali with tonal resham embroidery.',
      description:
        'Delicate tonal resham and gota detailing frame the bodice of this weightless Chanderi silk ensemble, accompanied by tailored churidar trousers and an organza dupatta.',
      fabricCare: 'Chanderi Silk & Pure Organza. Dry clean only.',
      price: 62000,
      category: catMap['ethnic-wear'],
      images: ['/images/lookbook-silk.jpg', '/images/ethnic-couture.jpg'],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: [{ name: 'Chalk Ivory', hex: '#EFE9DF' }],
      stock: 10,
      isNewArrival: true,
      tags: ['anarkali', 'ethnic', 'ivory'],
    },
    {
      name: 'Lumiere Espresso Bias-Cut Slip Dress',
      slug: 'lumiere-espresso-bias-cut-slip-dress',
      sku: 'MSN-WT-001',
      shortDescription: 'Heavyweight silk charmeuse evening gown cut on the true 45-degree bias.',
      description:
        'Liquid-like silk charmeuse skims the silhouette with minimal seams, a sculpted cowl neckline, and delicately crossed rouleau straps at the open back.',
      fabricCare: '100% Heavyweight Silk Charmeuse. Dry clean only.',
      price: 46500,
      category: catMap['western-wear'],
      images: ['/images/western-tailoring.jpg', '/images/womens-collection.jpg'],
      sizes: ['XS', 'S', 'M', 'L'],
      colors: [
        { name: 'Roasted Espresso', hex: '#292722' },
        { name: 'Warm Sand', hex: '#DED2C1' },
      ],
      stock: 12,
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: true,
      tags: ['dress', 'evening', 'satin', 'western'],
    },
    {
      name: 'Margaux Ivory Cashmere Midi Coat',
      slug: 'margaux-ivory-cashmere-midi-coat',
      sku: 'MSN-WT-002',
      shortDescription: 'Belted double-faced cashmere coat with wide architectural collar.',
      description:
        'An effortless silhouette crafted from brushed double-faced cashmere-wool. Designed to move gracefully from crisp morning galleries to evening dinners.',
      fabricCare: '85% Wool, 15% Cashmere. Specialist dry clean.',
      price: 74000,
      category: catMap['western-wear'],
      images: ['/images/product-ivory-coat-alt.jpg', '/images/hero-editorial.jpg'],
      sizes: ['XS', 'S', 'M', 'L'],
      colors: [{ name: 'Alabaster Beige', hex: '#EFE9DF' }],
      stock: 8,
      isBestSeller: true,
      tags: ['coat', 'cashmere', 'western'],
    },
    {
      name: 'Palais Structured Calfskin Tote',
      slug: 'palais-structured-calfskin-tote',
      sku: 'MSN-AC-001',
      shortDescription: 'Vegetable-tanned beige calfskin architectural top-handle bag.',
      description:
        'Hand-stitched in small batches with brushed antique brass hardware, suede-lined interior compartments, and a detachable crossbody strap.',
      fabricCare: 'Full-Grain Italian Calfskin. Store in provided cotton dust bag.',
      price: 38500,
      category: catMap['accessories'],
      images: ['/images/accessories-leather.jpg'],
      sizes: ['One Size'],
      colors: [
        { name: 'Travertine Beige', hex: '#DED2C1' },
        { name: 'Saddle Brown', hex: '#765B48' },
      ],
      stock: 15,
      isFeatured: true,
      isBestSeller: true,
      tags: ['bag', 'leather', 'accessories'],
    },
    {
      name: 'Atelier Hand-Rolled Silk Carré',
      slug: 'atelier-hand-rolled-silk-carre',
      sku: 'MSN-AC-002',
      shortDescription: '90cm twill silk square scarf featuring archival architectural linework.',
      description:
        'Printed in Como on lustrous silk twill and hand-rolled at the edges, this limited-edition scarf anchors neutral tailoring with subtle graphic warmth.',
      fabricCare: '100% Mulberry Silk Twill. Dry clean only.',
      price: 14500,
      category: catMap['accessories'],
      images: ['/images/accessories-leather.jpg'],
      sizes: ['One Size'],
      colors: [{ name: 'Cream & Umber', hex: '#EFE9DF' }],
      stock: 22,
      isNewArrival: true,
      tags: ['scarf', 'silk', 'accessories'],
    },
    {
      name: 'Bespoke Couture Drape Commission',
      slug: 'bespoke-couture-drape-commission',
      sku: 'MSN-CD-001',
      shortDescription: 'Private made-to-measure couture gown or ceremonial ensemble deposit.',
      description:
        'Initiate a bespoke garment crafted exclusively to your measurements, posture, and occasion. Includes three private atelier fittings, fabric sourcing from our archive, and hand-finishing.',
      fabricCare: 'Tailored to selected couture textile.',
      price: 150000,
      category: catMap['custom-designs'],
      images: ['/images/bespoke-tailoring.jpg', '/images/bridal-atelier.jpg'],
      sizes: ['Custom'],
      colors: [
        { name: 'Atelier Ivory', hex: '#F9F6EF' },
        { name: 'Custom Shade', hex: '#765B48' },
      ],
      stock: 5,
      isFeatured: true,
      isCustomAvailable: true,
      tags: ['bespoke', 'custom', 'couture'],
    },
  ]);

  // 4. Seed Coupons
  const futureDate = new Date();
  futureDate.setFullYear(futureDate.getFullYear() + 1);

  await Coupon.insertMany([
    {
      code: 'MAISON10',
      description: '10% Welcome Atelier Privilege on orders above ₹20,000',
      discountType: 'percentage',
      discountValue: 10,
      minOrderAmount: 20000,
      maxDiscount: 15000,
      usageLimit: 200,
      expiresAt: futureDate,
      isActive: true,
    },
    {
      code: 'ATELIER5000',
      description: '₹5,000 off bridal and bespoke couture orders above ₹50,000',
      discountType: 'fixed',
      discountValue: 5000,
      minOrderAmount: 50000,
      usageLimit: 100,
      expiresAt: futureDate,
      isActive: true,
    },
  ]);

  // 5. Seed Sample Orders for Admin Analytics & Customer Order History
  const firstProd = products[0];
  const secondProd = products[4];
  const bridalProd = products[2];

  await Order.insertMany([
    {
      orderNumber: 'MSN-2026-104218',
      user: customerUser._id,
      items: [
        {
          product: firstProd._id,
          name: firstProd.name,
          image: firstProd.images[0],
          price: firstProd.price,
          size: 'S',
          color: 'Warm Ivory',
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: 'Ananya Deshmukh',
        email: 'client@maison.com',
        phone: '+91 98199 44556',
        street: '28 Carmichael Road, Malabar Hill',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400026',
        country: 'India',
      },
      paymentMethod: 'razorpay',
      paymentStatus: 'paid',
      razorpayOrderId: 'order_seed_001',
      razorpayPaymentId: 'pay_seed_001',
      subtotal: 68500,
      discount: 6850,
      shippingFee: 0,
      total: 61650,
      couponCode: 'MAISON10',
      orderStatus: 'delivered',
      notes: 'Gift wrap in linen garment bag.',
    },
    {
      orderNumber: 'MSN-2026-104590',
      user: secondCustomer._id,
      items: [
        {
          product: secondProd._id,
          name: secondProd.name,
          image: secondProd.images[0],
          price: secondProd.price,
          size: 'L',
          color: 'Warm Taupe',
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: 'Vikramaditya Singhania',
        email: 'vikram@maison.com',
        phone: '+91 98111 77889',
        street: '12 Amrita Shergill Marg',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110003',
        country: 'India',
      },
      paymentMethod: 'razorpay',
      paymentStatus: 'paid',
      razorpayOrderId: 'order_seed_002',
      razorpayPaymentId: 'pay_seed_002',
      subtotal: 78000,
      discount: 0,
      shippingFee: 0,
      total: 78000,
      orderStatus: 'tailoring',
      notes: 'Hem trouser length to 41 inches.',
    },
    {
      orderNumber: 'MSN-2026-104812',
      user: customerUser._id,
      items: [
        {
          product: bridalProd._id,
          name: bridalProd.name,
          image: bridalProd.images[0],
          price: bridalProd.price,
          size: 'Custom',
          color: 'Champagne Ivory',
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: 'Ananya Deshmukh',
        email: 'client@maison.com',
        phone: '+91 98199 44556',
        street: '28 Carmichael Road, Malabar Hill',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400026',
        country: 'India',
      },
      paymentMethod: 'razorpay',
      paymentStatus: 'paid',
      razorpayOrderId: 'order_seed_003',
      razorpayPaymentId: 'pay_seed_003',
      subtotal: 245000,
      discount: 5000,
      shippingFee: 0,
      total: 240000,
      couponCode: 'ATELIER5000',
      orderStatus: 'confirmed',
      notes: 'Bridal fitting scheduled for next week.',
    },
  ]);

  // 6. Seed Sample Appointments
  await Appointment.insertMany([
    {
      appointmentNumber: 'APT-40219',
      user: customerUser._id,
      customerName: 'Ananya Deshmukh',
      customerEmail: 'client@maison.com',
      customerPhone: '+91 98199 44556',
      date: '2027-01-14',
      timeSlot: '02:30 PM',
      serviceType: 'Bridal Couture Consultation',
      budgetRange: '₹1,50,000 – ₹3,50,000',
      requirements: 'Looking for an ivory silk organza reception gown with subtle pearl shoulder drapery and cathedral veil.',
      inspirationImages: ['/images/bridal-atelier.jpg'],
      status: 'approved',
      adminNotes: 'Assigned senior bridal draper & Elena for 2:30 PM private salon.',
    },
    {
      appointmentNumber: 'APT-40284',
      user: secondCustomer._id,
      customerName: 'Vikramaditya Singhania',
      customerEmail: 'vikram@maison.com',
      customerPhone: '+91 98111 77889',
      date: '2027-01-18',
      timeSlot: '04:00 PM',
      serviceType: 'Bespoke Tailoring',
      budgetRange: '₹75,000 – ₹1,50,000',
      requirements: 'Custom double-breasted raw silk bandhgala and matching linen trousers for a winter wedding.',
      inspirationImages: ['/images/mens-collection.jpg'],
      status: 'pending',
    },
  ]);

  // 7. Seed Newsletter Subscribers
  await Newsletter.insertMany([
    { email: 'client@maison.com', name: 'Ananya Deshmukh', source: 'home_editorial' },
    { email: 'vogue.editor@atelier-press.com', name: 'Meera Kapoor', source: 'footer' },
    { email: 'vikram@maison.com', name: 'Vikramaditya Singhania', source: 'footer' },
  ]);

  // 8. Seed Site Content CMS
  await SiteContent.create({ key: 'maison_cms' });

  return {
    adminEmail: adminUser.email,
    customerEmail: customerUser.email,
    categoriesCount: categories.length,
    productsCount: products.length,
  };
};

module.exports = seedDatabase;
