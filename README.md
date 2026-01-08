# 🍔 Food Ordering Web App

A modern **Food Ordering Web Application** built using **React + TypeScript + Vite**, styled with **Tailwind CSS** and **shadcn/ui**, and powered by **Supabase** for authentication and backend services.

---

## 🚀 Tech Stack

- ⚛️ **React (TypeScript)**
- ⚡ **Vite**
- 🎨 **Tailwind CSS**
- 🧩 **shadcn/ui**
- 🗄 **Supabase (Auth, Database)**
- 📦 **Bun / npm**
- 🛠 **ESLint**

---

## 📁 Project Structure

src/
├── components/
│ ├── cart/ # Cart related UI
│ ├── food/ # Food & category cards
│ ├── home/ # Home page sections
│ ├── layout/ # Navbar & Footer
│ └── ui/ # shadcn/ui components
│
├── context/ # React Context (Auth, Cart)
├── data/ # Mock / static data
├── hooks/ # Custom React hooks
├── integrations/
│ └── supabase/ # Supabase client & types
├── lib/ # Utility functions
├── pages/ # Application pages
├── types/ # TypeScript types
│
├── App.tsx
├── main.tsx
└── index.css

---

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
