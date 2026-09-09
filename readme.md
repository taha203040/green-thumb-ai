# 🌱 Agriculture AI — Frontend

The frontend for an **AI-powered agriculture application** that helps users detect plant diseases from leaf images and get agriculture-related information through an AI assistant.

## ✨ Features

* 📷 Upload a plant leaf image.
* 🔍 Detect potential plant diseases using an AI vision model.
* 🤖 Ask agriculture-related questions.
* 📚 Get answers grounded in agricultural knowledge through RAG.
* 📊 Display disease detection results and confidence.
* 💬 Ask follow-up questions about the detected disease.

## 🔄 Application Flow

```text
User
 │
 ├── Upload Leaf Image
 │        │
 │        ▼
 │   Disease Detection
 │        │
 │        ▼
 │   Disease + Confidence
 │
 └── Ask Question
          │
          ▼
       RAG + AI
          │
          ▼
       Answer
```

## 🖥️ Main Interface

The application contains three main sections:

### Disease Detection

Users upload a leaf image and receive the predicted disease and confidence score.

```text
Upload Leaf Image
       ↓
   Detect Disease
       ↓
┌─────────────────────┐
│ Disease: Early Blight│
│ Confidence: 92%      │
└─────────────────────┘
```

### Agriculture Assistant

Users can ask questions about plants, diseases, treatment, prevention, and other agricultural topics.

```text
User Question
      ↓
Backend API
      ↓
RAG Retrieval
      ↓
AI Response
```

### Disease Information

After detecting a disease, the frontend can provide additional information retrieved from the agricultural knowledge base, such as:

* Symptoms
* Possible causes
* Treatment
* Prevention
* Recommended actions

## 🧩 Tech Stack

* **React**
* **TypeScript**
* **Vite**
* **Tailwind CSS**
* **shadcn/ui**
* **TanStack Query**
* **REST API**

## 🔌 Backend Integration

The frontend communicates with the backend through HTTP APIs.

Example flow:

```text
Frontend
   │
   ├── POST /api/detection
   │        ↓
   │   Disease Detection
   │
   └── POST /api/chat
            ↓
        RAG + LLM
```

The frontend does not directly handle the AI models. It sends requests to the backend and displays the returned results.

## 📁 Project Structure

```text
frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── features/
│   │   ├── detection/
│   │   └── chat/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   └── types/
│
├── public/
├── .env.example
├── package.json
└── README.md
```

## 🚀 Getting Started

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:4000
```

### Start development server

```bash
npm run dev
```

The frontend will be available through the Vite development server.

## 🏗️ Production

The frontend can be deployed independently from the backend using a static hosting platform such as Vercel.

```text
                Production
                    │
          ┌─────────┴─────────┐
          │                   │
          ▼                   ▼
      Frontend             Backend
      Vercel             AWS / Docker
          │                   │
          └────── HTTPS ─────┘
```

The frontend is responsible only for the **user interface and API communication**, while disease detection, RAG retrieval, and LLM processing are handled by the backend.

