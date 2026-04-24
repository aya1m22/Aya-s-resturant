7-Minute Presentation Video Plan — FeastFlow
============================================

Goal: Show the full project — structure, user flow (with real discount!), and admin power.
Use mock data already seeded in the database. Both servers must be running.

Pre-check (Before starting):
- Backend running: python manage.py runserver  (terminal 1)
- Frontend running: npm run dev               (terminal 2)
- Open browser to: http://localhost:5173

─────────────────────────────────────────────
MINUTE 0:00 – 1:00 │ PROJECT STRUCTURE (60s)
─────────────────────────────────────────────
Open VS Code. Show the two main folders side by side.

Say:  "This is FeastFlow — a premium food delivery platform.
       It has two main parts:
       • The Backend (Django): the brain — handles data, orders, emails.
       • The Frontend (React): the face — what the user sees.
       They communicate using a REST API."

Point to:
  backend/api/models.py  → "This is where the data lives"
  backend/api/views.py   → "This is where the logic lives"
  frontend/src/pages/    → "These are all the pages the user sees"
  frontend/src/context/  → "This manages who is logged in and what's in the cart"

─────────────────────────────────────────────
MINUTE 1:00 – 2:30 │ USER BROWSING (90s)
─────────────────────────────────────────────
Switch to browser. Go to http://localhost:5173

1. Show the homepage (beautiful hero section, featured items)
2. Click "Menu" in the navbar
3. Show the full menu loaded from the database (12 dishes)
4. Click the "Burgers" category filter — only burgers appear
5. Click on "Spicy Aya Burger" to open the detail page
6. Show the product detail page (image, price, reviews section)
7. Increase quantity to 2, click "Add to Bag"

Say: "The user can browse by category or restaurant,
      see full details of each dish, and add to their cart."

─────────────────────────────────────────────
MINUTE 2:30 – 4:30 │ CHECKOUT WITH DISCOUNT (120s)
─────────────────────────────────────────────
1. Click the cart icon in the navbar
2. Show the cart with items and subtotal
3. Click "Proceed to Checkout"

HIGHLIGHT THE CHECKOUT PAGE:
4. Show the "Delivery Address" section (fill it in if not pre-filled)
   Street: "123 Main Street", Phone: "70123456"
5. Show the "Available Discounts" section — point to BURGER50 and WELCOME10
6. Click "Apply" next to BURGER50
7. Point to the Order Summary sidebar:
   - Show original subtotal (e.g. $27.00)
   - Show Discount -50% line in green
   - Show new Grand Total
8. Click "Confirm Order"
9. An alert pops up: "Order placed! Email sent to aya345mansour@gmail.com"
10. Navigate to Profile page — show the order in order history

Say: "The user sees all available discounts right on the checkout page.
      One click to apply. The system calculates everything automatically.
      And the order is saved to the database immediately."

─────────────────────────────────────────────
MINUTE 4:30 – 6:00 │ ADMIN DASHBOARD (90s)
─────────────────────────────────────────────
Navigate to http://localhost:5173/admin (already logged in as admin)

TAB 1 — Add Dish:
1. Show the form with fields (Name, Price, Category, Restaurant, Image)
2. Select "Burgers" category, "Burger Branch" restaurant
3. Type a name like "Aya BBQ Special" and price "15.99"
4. Click "Add Dish" — show success message

TAB 2 — All Dishes:
5. Click "All Dishes" tab
6. Show the full list of all 12+ products with Edit/Delete buttons
7. Click "Edit" on one dish, change the price, click "Save Changes"

Say: "As admin, I have full control over every dish in every branch —
      I can add, edit, or remove anything in seconds."

─────────────────────────────────────────────
MINUTE 6:00 – 7:00 │ DISCOUNT MANAGEMENT + WRAP UP (60s)
─────────────────────────────────────────────
TAB 3 — Discount Codes:
1. Click "Discount Codes (2)" tab
2. Show BURGER50 (50% off) and WELCOME10 (10% off) listed
3. Show it says "Used 1/999 times" after our test order
4. Fill in the "Create New" form: Code = "SUMMER25", Type = Percent, Value = 25
5. Click "Create Code" — show it appears in the list immediately

Say: "Admins can create, activate, deactivate, and track every promo code.
      Users see these codes automatically on the checkout page."

Final words (10 seconds):
"FeastFlow is a complete, production-ready food delivery platform
 built with Django REST Framework and React.
 It handles auth, orders, discounts, emails, and admin management.
 Thank you!"

─────────────────────────────────────────────
QUICK REFERENCE — Credentials & Codes
─────────────────────────────────────────────
Admin Login:
  Email:    aya345mansour@gmail.com
  Password: 12qw34er56ty

Discount Codes:
  BURGER50  → 50% off entire order
  WELCOME10 → 10% off entire order

URLs:
  Frontend:     http://localhost:5173
  Django Admin: http://localhost:8000/admin
  API Docs:     http://localhost:8000/api/

─────────────────────────────────────────────
VERIFIED TEST RESULTS (April 24, 2026)
─────────────────────────────────────────────
✅ Homepage loads with full content
✅ Menu page shows all 12 dishes (pagination bug fixed)
✅ Category filter works (Burgers filter verified)
✅ Product detail page loads correctly
✅ Add to cart works
✅ Checkout page shows Available Discounts section
✅ BURGER50 applies correctly (50% = $12.75 off $25.50 order)
✅ Grand total recalculates in real-time
✅ Order confirmed and saved to database (Order #5)
✅ Admin dashboard has 3 tabs (Add / All Dishes / Discount Codes)
✅ Discount Codes tab shows BURGER50 & WELCOME10
✅ Usage counter updated (Used 1/999) after test order
✅ New discount codes can be created from admin panel
