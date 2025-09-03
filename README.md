# 🛒 E-commerce API

This project is a full-featured backend RESTful API built with Express for an online store.
It is built for handling relations such as customers, products, categories, subcategories, orders, and payments. It includes admin permissions.

## 🚀 Features

- User authentication & profile management
- Product CRUD with categories & subcategories
- Shopping cart system
- Orders and checkout
- Payment gateway integration (Paystack)
- Admin panel endpoints
- Secure authentication with JWT

## 🛠 Tech Stack

- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **JWT** for authentication
- **Multer / Cloudinary** for product images
- **Paystack** (demo integration for payments)
- **crypto** for password OTP hashing
- **Postman** for API testing
- **Resend** for sending emails

## 📂 Project Structure

ecommerce-api/
│ ├── config/ # Neccessary configurations
│ ├── controllers/ # Business logic
│ ├── models/ # User, Product, Order, etc.
│ ├── routes/ # Express routes
│ ├── middlewares/ # Auth
│ ├── utils/ # Payment, file upload
│── .env
│── server.js
│── package.json
│── README.md

## 🛠 Installation

1. Clone repository

```bash
git clone https://github.com/DamiAjele/E-commerce-API-.git
```

2. Enter the project directory

```bash
cd E-commerce
```

## Running the Application

1. Start Server

```bash
npm run start
```

2. Access API Documentation
   👉 [View Postman Documentation](https://documenter.getpostman.com/view/41313813/2sB3HjMLrq)

## 🔑 Authentication

1. For Customers

- `POST /api/customers/register`
- `POST /api/customers/login`

2. For Admin

- `POST /api/admin/register`
- `POST /api/admin/login`

## Error Handling

The API includes proper error handling for:

- Non-existent Customers, products, categories, subcategories and orders
- Invalid customer and product IDs
- Malformed requests

## Author

Damilola Ajele
