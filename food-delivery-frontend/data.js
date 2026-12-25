(() => {
  const now = Date.now();
  const ago = (hours) => new Date(now - hours * 60 * 60 * 1000).toISOString();

  window.CAMPUSBITE_SEED = {
    sessionUserId: null,
    nextOrderId: 105,
    nextUserId: 10,
    users: [
      { id: 1, firstName: 'Amina', lastName: 'Admin', email: 'admin@campusbite.test', phone: '5550000001', password: 'admin123', role: 'admin', isActive: true },
      { id: 2, firstName: 'Maya', lastName: 'Tesfaye', email: 'maya@student.test', phone: '5550000002', password: 'student123', role: 'student', studentId: 'STU-20418', profileImageUrl: '', isActive: true },
      { id: 3, firstName: 'Daniel', lastName: 'Bekele', email: 'vendor@campusbite.test', phone: '5550000003', password: 'vendor123', role: 'vendor', vendorId: 1, isActive: true },
      { id: 4, firstName: 'Liya', lastName: 'Abebe', email: 'rider@campusbite.test', phone: '5550000004', password: 'rider123', role: 'rider', riderId: 1, isActive: true },
      { id: 5, firstName: 'Samson', lastName: 'Kebede', email: 'vendor2@campusbite.test', phone: '5550000005', password: 'vendor123', role: 'vendor', vendorId: 2, isActive: true },
      { id: 6, firstName: 'Noah', lastName: 'Mekonnen', email: 'rider2@campusbite.test', phone: '5550000006', password: 'rider123', role: 'rider', riderId: 2, isActive: true },
      { id: 7, firstName: 'Sara', lastName: 'Tadesse', email: 'sara@student.test', phone: '5550000007', password: 'student123', role: 'student', studentId: 'STU-20311', isActive: true }
    ],
    vendors: [
      { id: 1, userId: 3, businessName: 'Addis Kitchen', businessAddress: 'Main Campus, Student Center', phone: '5552001001', description: 'Fresh Ethiopian favorites, cooked to order.', logoUrl: 'public/addinas.png', isOpen: true, commissionRate: 0.15, deliveryRadius: 5, averagePrepTime: 20, minimumOrder: 0, rating: 4.8, reviewCount: 96, totalOrders: 182, totalRevenue: 42600, totalEarnings: 36210, currentBalance: 3180 },
      { id: 2, userId: 5, businessName: 'Ahadu Café', businessAddress: 'North Campus, Library Walk', phone: '5552001002', description: 'Coffee, brunch and campus comfort food.', logoUrl: 'public/ahadu.png', isOpen: true, commissionRate: 0.15, deliveryRadius: 4, averagePrepTime: 15, minimumOrder: 50, rating: 4.6, reviewCount: 71, totalOrders: 143, totalRevenue: 31400, totalEarnings: 26690, currentBalance: 2240 },
      { id: 3, userId: null, businessName: 'Crispy Corner', businessAddress: 'East Gate, Campus Avenue', phone: '5552001003', description: 'Crispy chicken and quick bites.', logoUrl: 'public/crispy.png', isOpen: false, commissionRate: 0.15, deliveryRadius: 5, averagePrepTime: 18, minimumOrder: 0, rating: 4.4, reviewCount: 48, totalOrders: 89, totalRevenue: 18900, totalEarnings: 16065, currentBalance: 960 },
      { id: 4, userId: null, businessName: 'J-Brands Deli', businessAddress: 'West Campus, Arts Building', phone: '5552001004', description: 'Sandwiches, bowls and something sweet.', logoUrl: 'public/jbrand.png', isOpen: true, commissionRate: 0.15, deliveryRadius: 4, averagePrepTime: 16, minimumOrder: 0, rating: 4.5, reviewCount: 39, totalOrders: 72, totalRevenue: 15100, totalEarnings: 12835, currentBalance: 775 },
      { id: 5, userId: null, businessName: 'Shaffe Grill', businessAddress: 'South Campus, Sports Hall', phone: '5552001005', description: 'Grill plates and late-afternoon favorites.', logoUrl: 'public/shaffe.png', isOpen: true, commissionRate: 0.15, deliveryRadius: 5, averagePrepTime: 22, minimumOrder: 0, rating: 4.7, reviewCount: 63, totalOrders: 118, totalRevenue: 26700, totalEarnings: 22695, currentBalance: 1870 }
    ],
    riders: [
      { id: 1, userId: 4, vehicleNumber: 'CB-104', vehicleType: 'Bicycle', isAvailable: false, currentLatitude: 9.03, currentLongitude: 38.74, totalDeliveries: 84, totalEarnings: 6720, currentBalance: 520, rating: 4.9, reviewCount: 44 },
      { id: 2, userId: 6, vehicleNumber: 'CB-208', vehicleType: 'Scooter', isAvailable: true, currentLatitude: 9.035, currentLongitude: 38.746, totalDeliveries: 57, totalEarnings: 4560, currentBalance: 390, rating: 4.7, reviewCount: 31 }
    ],
    menuItems: [
      { id: 1, vendorId: 1, name: 'Doro Wat Plate', description: 'Slow-cooked chicken stew, egg and injera.', category: 'Local favorites', price: 185, discountPrice: null, imageUrl: '', isAvailable: true, preparationTime: 25, calories: 620, isVegetarian: false, isSpicy: true },
      { id: 2, vendorId: 1, name: 'Veggie Firfir', description: 'Injera pieces tossed with spiced vegetables.', category: 'Local favorites', price: 125, discountPrice: 110, imageUrl: '', isAvailable: true, preparationTime: 18, calories: 430, isVegetarian: true, isSpicy: true },
      { id: 3, vendorId: 1, name: 'Shiro & Injera', description: 'Creamy chickpea stew with fresh injera.', category: 'Local favorites', price: 145, discountPrice: null, isAvailable: true, preparationTime: 20, calories: 470, isVegetarian: true, isSpicy: false },
      { id: 4, vendorId: 1, name: 'Fresh Mango Juice', description: 'Blended to order, no added sugar.', category: 'Drinks', price: 65, discountPrice: null, imageUrl: '', isAvailable: true, preparationTime: 5, calories: 150, isVegetarian: true, isSpicy: false },
      { id: 5, vendorId: 2, name: 'Campus Brunch Bowl', description: 'Eggs, greens, roasted potatoes and toast.', category: 'Brunch', price: 175, discountPrice: null, imageUrl: '', isAvailable: true, preparationTime: 16, calories: 540, isVegetarian: false, isSpicy: false },
      { id: 6, vendorId: 2, name: 'Avocado Toast', description: 'Sourdough, smashed avocado and lemon.', category: 'Brunch', price: 130, discountPrice: null, imageUrl: '', isAvailable: true, preparationTime: 12, calories: 390, isVegetarian: true, isSpicy: false },
      { id: 7, vendorId: 2, name: 'Iced Latte', description: 'Espresso and chilled milk over ice.', category: 'Drinks', price: 85, discountPrice: null, imageUrl: '', isAvailable: true, preparationTime: 5, calories: 180, isVegetarian: true, isSpicy: false },
      { id: 8, vendorId: 3, name: 'Crispy Chicken Wrap', description: 'Chicken, crunchy slaw and house sauce.', category: 'Quick bites', price: 155, discountPrice: null, imageUrl: '', isAvailable: true, preparationTime: 16, calories: 590, isVegetarian: false, isSpicy: false },
      { id: 9, vendorId: 4, name: 'Garden Grain Bowl', description: 'Seasonal vegetables, grains and tahini.', category: 'Bowls', price: 165, discountPrice: null, imageUrl: '', isAvailable: true, preparationTime: 15, calories: 480, isVegetarian: true, isSpicy: false },
      { id: 10, vendorId: 5, name: 'Shaffe Mixed Grill', description: 'Grilled chicken, rice and house salad.', category: 'Grill', price: 220, discountPrice: null, imageUrl: '', isAvailable: true, preparationTime: 24, calories: 710, isVegetarian: false, isSpicy: true }
    ],
    orders: [
      { id: 101, orderNumber: 'CB-2026-0101', studentId: 2, vendorId: 1, riderId: null, status: 'pending', subtotal: 295, deliveryFee: 25, serviceFee: 14.75, totalAmount: 334.75, commissionAmount: 44.25, vendorEarnings: 250.75, riderEarnings: 20, deliveryAddress: 'Residence Hall A, room 214', deliveryBlock: 'A', deliveryDorm: '214', customerPhone: '5550000002', customerIdNumber: 'STU-20418', specialInstructions: 'Please call when you arrive.', paymentMethod: 'cash', paymentStatus: 'pending', createdAt: ago(1), items: [{ menuItemId: 1, name: 'Doro Wat Plate', quantity: 1, unitPrice: 185, subtotal: 185 }, { menuItemId: 2, name: 'Veggie Firfir', quantity: 1, unitPrice: 110, subtotal: 110 }], timeline: [{ status: 'pending', at: ago(1), note: 'Order placed' }], review: null },
      { id: 102, orderNumber: 'CB-2026-0102', studentId: 7, vendorId: 1, riderId: null, status: 'ready', subtotal: 250, deliveryFee: 25, serviceFee: 12.5, totalAmount: 287.5, commissionAmount: 37.5, vendorEarnings: 212.5, riderEarnings: 20, deliveryAddress: 'Residence Hall C, room 108', deliveryBlock: 'C', deliveryDorm: '108', customerPhone: '5550000007', customerIdNumber: 'STU-20311', paymentMethod: 'wallet', paymentStatus: 'pending', createdAt: ago(0.5), items: [{ menuItemId: 3, name: 'Shiro & Injera', quantity: 1, unitPrice: 145, subtotal: 145 }, { menuItemId: 4, name: 'Fresh Mango Juice', quantity: 1, unitPrice: 65, subtotal: 65 }, { menuItemId: 2, name: 'Veggie Firfir', quantity: 1, unitPrice: 40, subtotal: 40 }], timeline: [{ status: 'pending', at: ago(0.5), note: 'Order placed' }, { status: 'confirmed', at: ago(0.4), note: 'Vendor confirmed' }, { status: 'preparing', at: ago(0.3), note: 'Kitchen started preparing' }, { status: 'ready', at: ago(0.1), note: 'Order ready for pickup' }], review: null },
      { id: 103, orderNumber: 'CB-2026-0103', studentId: 2, vendorId: 2, riderId: 1, status: 'delivered', subtotal: 260, deliveryFee: 25, serviceFee: 13, totalAmount: 298, commissionAmount: 39, vendorEarnings: 221, riderEarnings: 20, deliveryAddress: 'Library Residence, room 311', deliveryBlock: 'L', deliveryDorm: '311', customerPhone: '5550000002', customerIdNumber: 'STU-20418', specialInstructions: '', paymentMethod: 'cash', paymentStatus: 'pending', createdAt: ago(72), items: [{ menuItemId: 5, name: 'Campus Brunch Bowl', quantity: 1, unitPrice: 175, subtotal: 175 }, { menuItemId: 7, name: 'Iced Latte', quantity: 1, unitPrice: 85, subtotal: 85 }], timeline: [{ status: 'pending', at: ago(72), note: 'Order placed' }, { status: 'confirmed', at: ago(71.8), note: 'Vendor confirmed' }, { status: 'preparing', at: ago(71.5), note: 'Kitchen started preparing' }, { status: 'ready', at: ago(71), note: 'Order ready for pickup' }, { status: 'picked_up', at: ago(70.8), note: 'Rider picked up order' }, { status: 'delivered', at: ago(70.3), note: 'Order delivered' }], review: null },
      { id: 104, orderNumber: 'CB-2026-0104', studentId: 7, vendorId: 2, riderId: 2, status: 'picked_up', subtotal: 260, deliveryFee: 25, serviceFee: 13, totalAmount: 298, commissionAmount: 39, vendorEarnings: 221, riderEarnings: 20, deliveryAddress: 'Residence Hall B, room 402', deliveryBlock: 'B', deliveryDorm: '402', customerPhone: '5550000007', customerIdNumber: 'STU-20311', specialInstructions: '', paymentMethod: 'card', paymentStatus: 'pending', createdAt: ago(0.2), items: [{ menuItemId: 6, name: 'Avocado Toast', quantity: 2, unitPrice: 130, subtotal: 260 }], timeline: [{ status: 'pending', at: ago(0.2), note: 'Order placed' }, { status: 'confirmed', at: ago(0.18), note: 'Vendor confirmed' }, { status: 'preparing', at: ago(0.15), note: 'Kitchen started preparing' }, { status: 'ready', at: ago(0.1), note: 'Order ready for pickup' }, { status: 'picked_up', at: ago(0.05), note: 'Rider picked up order' }], review: null }
    ],
    addresses: [
      { id: 1, userId: 2, addressLine1: 'Residence Hall A', addressLine2: 'Room 214', city: 'Campus', state: 'Main Campus', postalCode: '', country: '', latitude: 9.03, longitude: 38.74, isDefault: true, addressType: 'dorm' }
    ],
    notifications: [
      { id: 1, userId: 3, title: 'New order received', message: 'Order CB-2026-0101 is waiting for your confirmation.', type: 'new_order', referenceId: '101', isRead: false, createdAt: ago(1) },
      { id: 2, userId: 2, title: 'Order delivered', message: 'Your order CB-2026-0103 was delivered.', type: 'order_update', referenceId: '103', isRead: false, createdAt: ago(70) },
      { id: 3, userId: 1, title: 'Daily operations', message: 'Your campus marketplace is ready for today.', type: 'system', referenceId: '', isRead: true, createdAt: ago(20) }
    ],
    cart: { vendorId: null, items: [] },
    reviews: []
  };
})();
