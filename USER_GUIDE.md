# 🍱 FeastFlow: Your Database Guide

Welcome! This guide explains what the database is and how to keep it "healthy" in a way that's very easy to understand.

## 👶 For a 5-Year-Old: What is a Database?

Imagine your website is a big **Toy Box**.
- The **Toys** are the pizzas, burgers, and users.
- The **Toy Box** is the **Database**.

If you don't have the Toy Box, all your toys will get lost, and when you open the "website game," there will be nothing to play with!

### How to put the Toy Box in your laptop:
1. Open the "Black Box" (Command Prompt/Terminal) on your laptop.
2. Type this magic spell: `python manage.py migrate`
3. This spell builds the Toy Box and organizes all the toys inside so they are ready for you.

---

## 🛠️ Frequently Asked Questions

### 1. Do I need the database on my laptop?
**Yes!** The database (`db.sqlite3`) is where the project remembers:
- Who you are (Login).
- What you put in your cart.
- What dishes are available.
- Every order you've ever made.

### 2. How do I make sure everything is working?
Just run these steps in order:
1. **Activate the Venv**: Use the command `..\venv\Scripts\activate`.
2. **Migrate**: Run `python manage.py migrate` to prepare the folders.
3. **Seed**: Run `python manage.py seed_data`. This is like putting fresh toys in the box for the first time!

### 3. What if I want to see what's inside?
You can log in to the **Admin Dashboard** at `http://localhost:8000/admin` using your email and password. It's like a secret window into the Toy Box!

---

## 🚀 How to Run the Project (Quick Start)

1. **Start the Backend**:
   - Go to `backend` folder.
   - Run: `..\venv\Scripts\python.exe manage.py runserver`

2. **Start the Frontend**:
   - Go to `frontend` folder.
   - Run: `npm run dev`

3. **Open your Browser**:
   - Go to: `http://localhost:5173`

**Everything is fixed and ready for your presentation! Good luck! 🍕🚀**
