# 🚀 AI Complaint Management System

An AI-powered Pharmaceutical Complaint Management System that streamlines complaint logging, intelligent data extraction, risk assessment, and complaint management using **Google Gemini AI**, **React**, **TypeScript**, and **Express.js**.

---

## 📌 Overview

The AI Complaint Management System helps Quality Assurance (QA) teams efficiently capture and analyze pharmaceutical complaints using Generative AI.

Users can:

- Log complaints using natural language
- Edit existing complaint details
- Extract complaint information from uploaded documents
- Generate AI-powered risk assessments
- Save complaint records
- Track complaint history

---

## ✨ Features

### 🤖 AI Complaint Logging
- Extracts structured complaint information from natural language.
- Detects missing information.
- Generates structured complaint records.

### ✏️ Complaint Editing
- Updates only specified fields.
- Preserves existing complaint information.
- AI-assisted field modification.

### 📄 Document Extraction
- Extracts complaint information from uploaded documents.
- Automatically populates complaint forms.
- Reduces manual data entry.

### ⚠️ AI Risk Assessment
- Severity Classification
- Priority Assessment
- Business Impact Analysis
- Escalation Recommendation
- Confidence Score
- AI-generated Justification

### 💾 Complaint Management
- Save complaint records
- Complaint history
- Audit trail
- Status tracking

---

# 🏗️ System Architecture

```
                User
                 │
                 ▼
         React Frontend
                 │
                 ▼
         Express API Server
                 │
      -----------------------
      │         │          │
      ▼         ▼          ▼
 Chat API   Document API   Save API
      │
      ▼
 LangGraph Workflow
      │
      ▼
 Google Gemini AI
```

---

# 🛠 Tech Stack

### Frontend
- React 19
- TypeScript
- Redux Toolkit
- Tailwind CSS
- Vite

### Backend

- Express.js
- TypeScript
- Node.js

### AI

- Google Gemini 2.5 Flash
- LangGraph-inspired Workflow

---

# 📂 Project Structure

```
.
├── server/
│   ├── langgraph/
│   ├── prompts.ts
│
├── src/
│   ├── components/
│   ├── store/
│   ├── types.ts
│
├── server.ts
├── package.json
└── README.md
```

---

# ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/billaseth/AIVOA-Complaints-Module.git
```

Move into the project

```bash
cd AIVOA-Complaints-Module
```

Install dependencies

```bash
npm install
```

---

# 🔑 Environment Variables

Create a `.env` file.

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
PORT=3000
NODE_ENV=development
```

Get your Gemini API Key from:

https://aistudio.google.com/app/apikey

---

# ▶️ Run the Project

```bash
npm run dev
```

Open

```
http://localhost:3000
```

---

# 📡 API Endpoints

## Health Check

```
GET /api/health
```

---

## AI Chat

```
POST /api/chat
```

---

## Document Extraction

```
POST /api/extract-document
```

---

## Save Complaint

```
POST /api/save-complaint
```

---

## Get Complaints

```
GET /api/complaints
```

---

# 🤖 AI Workflow

```
User Input
     │
     ▼
Intent Detection
     │
     ├─────────────┐
     ▼             ▼
Complaint      Document
Logging        Extraction
     │             │
     └──────┬──────┘
            ▼
     Risk Assessment
            │
            ▼
 Response Formatter
            │
            ▼
        Frontend
```

---

# 📸 Screenshots

Add screenshots here.

Example:

```
screenshots/
    dashboard.png
    chatbot.png
    complaint-form.png
```

---

# 🚀 Future Improvements

- PostgreSQL Database Integration
- Authentication & Authorization
- Admin Dashboard
- Email Notifications
- Complaint Analytics
- PDF Report Generation
- File Upload Support
- Docker Deployment
- CI/CD Pipeline

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository

2. Create a new branch

```bash
git checkout -b feature-name
```

3. Commit changes

```bash
git commit -m "Added new feature"
```

4. Push changes

```bash
git push origin feature-name
```

5. Open a Pull Request

---

# 👨‍💻 Author

**Yogesh Rajput**

GitHub

https://github.com/billaseth

---

# ⭐ Support

If you found this project helpful, consider giving it a ⭐ on GitHub.

It helps others discover the project!

---

## 📄 License

This project is licensed under the MIT License.
