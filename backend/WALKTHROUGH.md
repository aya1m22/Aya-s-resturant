Project Walkthrough — FeastFlow
===============================

Overview
--------
FeastFlow is a premium food delivery platform built with:
- **Backend**: Django REST Framework (Python).
- **Frontend**: React + Vite (Modern, premium dark theme).
- **Database**: SQLite (Self-contained 'db.sqlite3' file).

Project Structure
-----------------
### 1. Backend (`/backend`)
- `api/models.py`: The data structure (Users, Products, Orders, Bundles).
- `api/views.py`: The logic behind the API endpoints.
- `api/serializers.py`: How data is converted for the frontend.
- `api/management/commands/seed_data.py`: Pre-fills the database with high-quality content.
- `api/signals.py`: Automatic email triggers (console-based by default).

### 2. Frontend (`/frontend`)
- `src/pages/`: All the main views (Home, Menu, Admin, Checkout, etc.).
- `src/context/`: Global states like Auth (Login status) and Cart (Items selected).
- `src/api/`: Communication layer with the backend.

Key Features & Updates
----------------------
1. **User Authentication**: Secure Login/Register with JWT tokens.
2. **Product Browsing**: Filter by category (Pizza, Burger, etc.) or Restaurant branches.
3. **Shopping Cart**: Real-time updates and persistence.
4. **Checkout System**:
   - **Guest Check**: Shows a clear message if you're not logged in.
   - **Order Confirmation**: Displays a message confirming an email has been sent.
5. **Admin Dashboard**: Custom UI to add new dishes and manage stock.
6. **Pallets (Optional Feature)**: Allows grouping products into specialized bundles.

How to Run the Project
----------------------
### 1. Start Backend
```bash
cd backend
..\venv\Scripts\python.exe manage.py runserver
```

### 2. Start Frontend
```bash
cd frontend
npm run dev
```

### 3. Seed Database (Optional)
```bash
cd backend
..\venv\Scripts\python.exe manage.py seed_data
```

Presentation Plan (7 Minutes)
----------------------------
Please refer to [VIDEO_PLAN.md](file:///c:/Users/Aya/OneDrive/Desktop/projectt/backend/VIDEO_PLAN.md) for the detailed minute-by-minute script for your walkthrough.

Database Guide
--------------
For a simple guide on how to manage your database, see [USER_GUIDE.md](file:///c:/Users/Aya/OneDrive/Desktop/projectt/USER_GUIDE.md).
