# Proof POS - Intelligent Point-of-Sale System

Proof POS is a modern, feature-rich Point-of-Sale (POS) application designed specifically for liquor stores. Built with a powerful and scalable tech stack, it provides role-based access for Admins and Cashiers, streamlined checkout processes, robust inventory management, and AI-powered business insights.

## ✨ Key Features

### Role-Based Access Control
- **Admin Role:** Full access to all system features, including user management, inventory control, and comprehensive sales reporting.
- **Cashier Role:** Focused access to the sales and checkout interface for processing customer transactions efficiently.

### 🛒 Cashier Interface
- **Barcode-Driven Checkout:** Quickly add items to the cart by scanning barcodes for a fast and error-free checkout experience.
- **Manual Product Search:** Easily search for products by name if a barcode is unavailable.
- **Age Verification:** Built-in prompts to ensure cashiers verify the customer's age for sales of restricted items like alcohol.
- **Flexible Payments:** Supports multiple payment methods, including Cash, Card, and Mpesa, with automatic change calculation for cash payments.
- **Receipt Printing:** Generate and print detailed sales receipts, complete with cashier name and a unique transaction ID.

### 📦 Inventory Management
- **Centralized Product Catalog:** Add, view, and edit product details, including name, price, category, batch number, and expiry date.
- **Barcode Scanning:** Use a barcode scanner to quickly find existing products or add new ones to the inventory.
- **Low Stock Alerts:** Products automatically get flagged when their quantity falls below a predefined threshold.
- **AI-Powered Assistance:**
  - **Intelligent Variance Check:** An AI tool to help managers identify and investigate significant discrepancies between expected and actual stock counts.
  - **Reorder Suggestions:** Get AI-driven recommendations on which products to restock based on current levels.

### 📊 Admin Reporting & Analytics
- **Sales Dashboard:** At-a-glance view of key metrics like Total Sales, Transactions, Tax Collected, and Discounts.
- **Customizable Date Ranges:** Filter sales data by daily, weekly, monthly, or any custom period.
- **Powerful Search:** Instantly search through all transactions by Sale ID, cashier name, or product name.
- **Data Visualization:** Interactive charts show top-selling items and highlight products that are running low on stock.
- **Printable Daily Summary:** Generate a clean, printable end-of-day report summarizing all financial activity.

## 🚀 Technology Stack

- **Framework:** [Next.js](https://nextjs.org/) (with App Router)
- **UI Library:** [React](https://reactjs.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Components:** [ShadCN UI](https://ui.shadcn.com/)
- **AI/Generative:** [Firebase Genkit](https://firebase.google.com/docs/genkit)
- **Forms:** [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)
- **Charts:** [Recharts](https://recharts.org/)

## 🏁 Getting Started

This application is designed to run within Firebase Studio. The development environment is pre-configured.

1.  **Start the development server:**
    The application will automatically start when you launch this project in Firebase Studio. The primary script used is:
    ```bash
    npm run dev
    ```

2.  **Login to the Application:**
    - Navigate to the running application's URL. You will be directed to the login page.
    - Use one of the pre-configured mock users to sign in:
      - **Admin:**
        - **Username:** `admin`
        - **Password:** `password`
      - **Cashier:**
        - **Username:** `cashier1`
        - **Password:** `password`

3.  **Explore the Features:**
    - As an **Admin**, you can navigate between the User Management, Inventory, and Reports tabs.
    - As a **Cashier**, you will be taken directly to the sales interface.
