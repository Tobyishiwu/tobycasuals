import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'tobycasuals.settings')
django.setup()

from django.contrib.auth.models import User
from api.models import Category, Product, Order, OrderItem

print('🌱 Seeding TobyCasuals...')

# Admin
admin, _ = User.objects.get_or_create(username='admin', defaults={'email': 'admin@tobycasuals.com', 'first_name': 'Tobias', 'last_name': 'Ishiwu', 'is_staff': True, 'is_superuser': True})
admin.set_password('admin123')
admin.save()
print('✅ Admin: admin / admin123')

# Customer
customer, _ = User.objects.get_or_create(username='john', defaults={'email': 'john@example.com', 'first_name': 'John', 'last_name': 'Doe'})
customer.set_password('customer123')
customer.save()
print('✅ Customer: john / customer123')

# Categories
cats = {}
for name, slug in [('Suits', 'suits'), ('Shirts', 'shirts'), ('Trousers', 'trousers'), ('Shoes', 'shoes'), ('Accessories', 'accessories'), ('Streetwear', 'streetwear')]:
    cat, _ = Category.objects.get_or_create(slug=slug, defaults={'name': name})
    cats[slug] = cat
print(f'✅ {len(cats)} categories created')

# Products
products_data = [
    # Suits
    ('Classic Black Tuxedo', 'A timeless black tuxedo with silk lapels. Perfect for formal events and black-tie occasions.', 85000, 120000, 'suits', 'https://images.unsplash.com/photo-1594938298603-c8148c4b4e70?w=600', 'S,M,L,XL,XXL', True, True),
    ('Navy Blue Business Suit', 'Premium wool-blend navy suit. Tailored fit for the modern professional.', 65000, None, 'suits', 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600', 'S,M,L,XL', True, False),
    ('Charcoal Grey Suit', 'Versatile charcoal suit that transitions from office to evening effortlessly.', 72000, 95000, 'suits', 'https://images.unsplash.com/photo-1553484771-371a605b060b?w=600', 'M,L,XL,XXL', False, False),

    # Shirts
    ('White Oxford Dress Shirt', 'Crisp white cotton Oxford shirt. A wardrobe essential for every gentleman.', 12000, None, 'shirts', 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600', 'S,M,L,XL,XXL', True, False),
    ('Black Slim Fit Shirt', 'Sleek black slim-fit shirt for a sharp, modern look.', 15000, 20000, 'shirts', 'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600', 'S,M,L,XL', False, True),
    ('Luxury Silk Blend Shirt', 'Premium silk-blend shirt with a subtle sheen. Elevate any outfit.', 28000, None, 'shirts', 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=600', 'M,L,XL', True, True),

    # Trousers
    ('Black Slim Chinos', 'Sharp black chinos with a modern slim fit. Pairs with everything.', 18000, 25000, 'trousers', 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600', '28,30,32,34,36', True, False),
    ('Navy Dress Trousers', 'Classic navy dress trousers with a clean cut and premium fabric.', 22000, None, 'trousers', 'https://images.unsplash.com/photo-1584865288642-42078afe6942?w=600', '30,32,34,36,38', False, False),

    # Shoes
    ('Black Oxford Shoes', 'Classic black leather Oxford shoes. Handcrafted with premium leather.', 45000, 60000, 'shoes', 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600', '40,41,42,43,44,45', True, False),
    ('White Luxury Sneakers', 'Premium white leather sneakers for smart-casual outfits.', 38000, None, 'shoes', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', '40,41,42,43,44', True, True),
    ('Brown Derby Shoes', 'Rich brown derby shoes with blake stitch construction.', 42000, 55000, 'shoes', 'https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=600', '40,41,42,43,44,45', False, False),

    # Accessories
    ('Gold Cufflinks Set', 'Elegant gold-plated cufflinks. The perfect finishing touch.', 8500, None, 'accessories', 'https://images.unsplash.com/photo-1553481187-be93c21490a9?w=600', 'ONE', True, True),
    ('Leather Belt — Black', 'Full-grain leather belt with brushed silver buckle.', 12000, 18000, 'accessories', 'https://images.unsplash.com/photo-1624222247344-550fb60fe8ff?w=600', 'ONE', False, False),
    ('Silk Pocket Square', 'Hand-rolled silk pocket square in classic patterns.', 5500, None, 'accessories', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', 'ONE', False, True),

    # Streetwear
    ('Black Bomber Jacket', 'Premium black bomber jacket with gold zipper details.', 35000, 45000, 'streetwear', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600', 'S,M,L,XL,XXL', True, True),
    ('Luxury Hoodie — Charcoal', 'Heavyweight cotton hoodie with embroidered TC logo.', 22000, None, 'streetwear', 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600', 'S,M,L,XL,XXL', True, False),
]

for name, desc, price, orig_price, cat_slug, img, sizes, featured, is_new in products_data:
    Product.objects.get_or_create(name=name, defaults={
        'description': desc, 'price': price, 'original_price': orig_price,
        'category': cats[cat_slug], 'image_url': img, 'sizes': sizes,
        'is_featured': featured, 'is_new': is_new, 'stock': 15
    })

print(f'✅ {len(products_data)} products created')
print('\n🎉 TobyCasuals seeded!')
print('   Admin: admin / admin123')
print('   Customer: john / customer123')
