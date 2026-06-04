# 🌸 She Can Foundation Website

A fully responsive, animated website for She Can Foundation — built with pure HTML, CSS, JavaScript, and a lightweight Node.js backend (no frameworks, no dependencies).

---

## 📁 Project Structure

```
she-can-foundation/
├── server.js           ← Node.js backend (HTTP server + API)
├── package.json
├── volunteers.json     ← Auto-created when first form is submitted
└── public/
    ├── index.html      ← Main website
    ├── style.css       ← All styles
    └── script.js       ← Animations, counters, form logic
```

---

## 🚀 Getting Started

### Requirements
- Node.js v14 or higher (no npm packages needed!)

### Run the server

```bash
# Clone or unzip the project folder, then:
cd she-can-foundation
node server.js
```

Visit → **http://localhost:3000**

### For auto-restart during development (Node 18+):
```bash
node --watch server.js
```

---

## 🔌 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/api/volunteer` | Submit a volunteer application |
| `GET`  | `/api/volunteers` | List all submissions (admin) |
| `GET`  | `/api/health` | Server health check |

### POST `/api/volunteer` — Request Body
```json
{
  "name": "Priya Sharma",
  "email": "priya@email.com",
  "role": "Volunteer",
  "message": "I'd love to help with education programmes."
}
```

### Valid roles
`Volunteer`, `Mentor`, `Donor`, `Partner Organisation`, `Spread Awareness`

### Response (201 Created)
```json
{ "success": true, "message": "Application received!" }
```

---

## ✨ Features

- **Responsive design** — works on all screen sizes
- **Smooth scroll reveal** animations
- **Animated counters** for impact statistics
- **Volunteer form** with validation + duplicate detection
- **Data persistence** — submissions saved to `volunteers.json`
- **Zero npm dependencies** — pure Node.js built-ins only
- **Mobile hamburger menu**
- **Active nav link** highlighting on scroll

---

## 🌐 Sections

1. **Hero** — Bold headline with animated background blobs
2. **About** — Mission, pillars, and featured image
3. **Impact** — Animated statistics counters
4. **Volunteer / Join Us** — Working contact form
5. **Contact Strip** — Address, email, phone
6. **Footer** — Links, social icons, brand

---

## 🎨 Design Choices

- **Palette**: Warm cream, terracotta, blush — evokes warmth, courage, femininity
- **Typography**: Cormorant Garamond (display) + DM Sans (body)
- **No external dependencies** — fast loading, great for NGO hosting budgets
