# 🛍️ TobyCasuals

A dark luxury e-commerce store for premium men's fashion. Built full-stack with Django, Express.js and React.

![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)

---

## 🎯 What is TobyCasuals?

TobyCasuals is a premium men's fashion e-commerce platform with a full shopping experience — from browsing products to placing orders. Admins manage the entire store from a dedicated dashboard.

```
React (Frontend)  →  Express.js (Gateway)  →  Django (API)  →  Database
```

---

## ✨ Features

| Feature | Details |
|--------|---------|
| 🏠 Hero Landing Page | Featured products and new arrivals showcase |
| 🛍️ Product Catalog | Browse, search and filter by category |
| 🔍 Product Detail | Size selector, quantity control, discount badges |
| 🛒 Shopping Cart | Add, remove, update quantities, live total |
| 📦 Checkout | Delivery address, phone number, order placement |
| 📋 Order History | Track all orders with status updates |
| 👑 Admin Dashboard | Manage products, categories and orders |
| 🔐 JWT Auth | Secure register and login |
| 📱 Mobile Responsive | Works on all screen sizes |

---

## 👥 Two Roles

**🛒 Customer**
- Browse and search the full product collection
- Filter by category (Suits, Shirts, Trousers, Shoes, Accessories, Streetwear)
- View product details, select size and quantity
- Add to cart and place orders
- Track order history and status

**👑 Admin**
- View store stats (products, orders, revenue, customers)
- Add, edit and delete products
- Manage all orders and update status
- Full visibility into the store

---

## 🚀 Getting Started

### Prerequisites
```bash
python --version   # 3.9+
node --version     # 16+
```

### 1. Backend (Django)
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux
pip install -r requirements.txt
django-admin startproject tobycasuals .
python manage.py makemigrations api
python manage.py migrate
python seed.py
python manage.py runserver 8000
```

### 2. Gateway (Express)
```bash
cd gateway
npm install
node index.js
```

### 3. Frontend (React)
```bash
cd frontend
npm install
npm start
```

Open `http://localhost:3000`

---

## 🔑 Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Customer | john | customer123 |

---

## 📦 Product Categories

- 👔 **Suits** — Classic tuxedos, business suits, formal wear
- 👕 **Shirts** — Oxford shirts, slim fit, silk blend
- 👖 **Trousers** — Chinos, dress trousers
- 👞 **Shoes** — Oxford shoes, sneakers, derby shoes
- ⌚ **Accessories** — Cufflinks, belts, pocket squares
- 🧥 **Streetwear** — Bomber jackets, hoodies

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register/` | Create account |
| `POST` | `/api/auth/login/` | Login and get JWT |
| `GET` | `/api/products/` | List all products |
| `GET` | `/api/products/featured/` | Featured products |
| `GET` | `/api/products/new_arrivals/` | New arrivals |
| `GET` | `/api/categories/` | All categories |
| `POST` | `/api/orders/` | Place an order |
| `GET` | `/api/orders/` | My orders |
| `PATCH` | `/api/orders/:id/update_status/` | Update order status |
| `GET` | `/api/stats/` | Admin store stats |

---

## 📁 Project Structure

```
tobycasuals/
├── backend/                  # Django REST API
│   ├── api/
│   │   ├── models.py         # Product, Category, Order, OrderItem, Review
│   │   ├── serializers.py    # DRF serializers
│   │   ├── views.py          # ViewSets + Stats
│   │   └── urls.py           # API routing
│   ├── seed.py               # 16 products across 6 categories
│   └── requirements.txt
│
├── gateway/                  # Express.js API Gateway
│   └── index.js              # CORS, rate limiting, proxy, logging
│
└── frontend/                 # React Application
    └── src/
        ├── App.js            # All pages — Home, Shop, Product, Cart, Orders, Admin
        ├── api/index.js      # API service layer
        └── context/
            └── AuthContext.js
```

---

## 👨‍💻 Author

**Tobias Ishiwu** — Full Stack Developer
GitHub: [@Tobyishiwu](https://github.com/Tobyishiwu)
LinkedIn: [linkedin.com/in/tobias-ishiwu](https://linkedin.com/in/tobias-ishiwu)

---

*Built as a full-stack demonstration of Django (Python), Express.js and React (JavaScript) for e-commerce.*
