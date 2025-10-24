# 📚 DevLadder – Learning Management System

A **fully functional, secure, and modern Learning Management System (DevLadder)** built with **Next.js 15**, providing a smooth experience for both **Admins** and **Users**.
It combines powerful features like **course management**, **drag & drop course structuring**, **secure file storage with Tigris & AWS S3 pre-signed URLs**, **rich text editing**, **payment integration with Stripe**, and **enterprise-level authentication & security**.

---

## 🚀 Features

### 👨‍💼 Admin Features

- **Course Management (CRUD):** Create, update, delete, and publish courses.
- **Advanced Course Structure:** Organize courses into **chapters & lessons** with smooth **drag-and-drop ordering** (`@dnd-kit`).
- **Rich Text Editing:** Powered by **Tiptap editor** for professional descriptions.
- **File Uploads & Media Handling:**

  - Drag & drop uploads (`react-dropzone`).
  - **Secure pre-signed URL** methodology for upload, preview, and deletion.
  - Integrated with **Tigris Cloud Storage** + **AWS SDK**.

- **Analytics Dashboard:**

  - Track **total users, enrollments, and courses**.
  - Graphs & charts powered by **Recharts**.

- **Security:**

  - **Arcjet** for bot detection, anti-abuse checks, and security shielding.
  - Strict middleware protections & server-only patterns.

### 👩‍🎓 User Features

- **Authentication & Authorization:**

  - Secure login with **BetterAuth**.
  - **OAuth login with Email & GitHub**.
  - **One-time OTP** via Resend Sandbox.

- **Course Enrollment & Payments:**

  - Browse courses with previews.
  - Smooth enrollment & **Stripe-powered payments** with Arcjet validation.

- **Learning Dashboard:**

  - Track progress across enrolled courses.
  - **Video playback** with progress saving.
  - Beautiful **light/dark mode** support.

- **Landing Page:** Attractive homepage showcasing courses.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/)
- **Frontend:** [React 19](https://react.dev/), [TailwindCSS 4](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/), [Lucide Icons](https://lucide.dev/)
- **Editor:** [Tiptap](https://tiptap.dev/) (Rich Text)
- **Forms & Validation:** [React Hook Form](https://react-hook-form.com/), [Zod](https://zod.dev/), DB-side validation
- **Database:** [PostgreSQL](https://www.postgresql.org/) on [Neon](https://neon.tech/)
- **ORM:** [Prisma](https://www.prisma.io/)
- **Auth:** [BetterAuth](https://better-auth.com/) with OAuth (Google, GitHub) & OTP (Resend)
- **Storage:** Tigris Cloud + AWS S3 (pre-signed URLs)
- **Payments:** [Stripe](https://stripe.com/)
- **Security:** [Arcjet](https://arcjet.com/) (bot protection & abuse detection)
- **Drag & Drop:** [Dnd Kit](https://dndkit.com/)
- **Env Management:** [t3-env](https://github.com/t3-oss/t3-env)
- **Notifications:** [Sonner](https://sonner.emilkowal.ski/)

---

## 📂 Project Structure

```
next-lms/
│── app/                 # Next.js App Router
│── components/          # UI components (shadcn, custom, reusable)
│── lib/                 # Configs (db, auth, stripe, arcjet, etc.)
│── prisma/              # Prisma schema & migrations
│── public/              # Static assets
│── styles/              # Tailwind global styles
│── hooks/               # custom hooks
│── constants/           # App-wide constants
│── package.json
│── README.md
```

---

## ⚙️ Getting Started

### 1️⃣ Clone the repo

```bash
git clone https://github.com/rehanulhassan12/DevLadder.git
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Setup environment variables

A sample .env-sample file is provided in the root directory. Fill it with your credentials:

```bash
npm intall
```

### 4️⃣ Run Prisma migrations

```bash
npx prisma migrate dev
```

### 5️⃣ Start development server

```bash
npm run dev
```

---

## 📊 Core Modules

### 🔑 Authentication & Security

- BetterAuth (OAuth + OTP)
- Arcjet bot detection
- Middleware-based access protection

### 📘 Course Management

- Admin CRUD with chapters & lessons
- DnD ordering of content
- Secure media handling

### 🎓 User Learning Flow

- Signup/Login
- Course previews & enrollment
- Payments with Stripe
- Progress tracking

### 📈 Analytics

- Enrollment stats
- Course statistics
- User growth insights

---

## 🎨 UI & UX

- Built with **shadcn/ui**
- Dark & Light mode support
- Toast notifications via **Sonner**
- Smooth animations with **TailwindCSS utilities**

---

## 💳 Payments & Security

- **Stripe** handles secure payments
- **Arcjet** ensures fraud prevention & safe transactions
