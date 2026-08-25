# Leaving Cert GPT 🇮🇪

> **Open-source AI tutor tailored specifically for Irish Leaving Certificate students.**

Leaving Cert GPT is designed to help students master the Irish Leaving Certificate curriculum, with an initial focus on **Higher Level & Ordinary Level Mathematics** across Strands 1 to 5.

Unlike generic chatbots, Leaving Cert GPT is structured as a dedicated pedagogical tutor:
- **Curriculum-Aligned:** Follows official SEC (State Examinations Commission) & NCCA syllabus standards.
- **Socratic & Step-by-Step:** Explains *why* formulas and theorems work, referencing official pages in the SEC Formulae and Tables booklet.
- **SEC Marking Scheme Breakdown:** Pinpoints sign errors, missed steps, and awards Partial, Substantial, and Full Credit.
- **Multi-Provider AI Architecture:** Seamlessly switch between **Cloudflare Workers AI** in production and **Local Ollama** for 100% free, offline, private local development.

---

## 🏛️ Cloud Architecture (Cloudflare Native)

```
Next.js (Cloudflare Pages)
    ↓
Cloudflare Workers (Edge API)
    ├── Cloudflare D1 (SQLite Database)
    ├── Cloudflare R2 (PDFs & Documents)
    ├── Cloudflare Workers AI (@cf/meta/llama-3.1-8b-instruct)
    ├── Cloudflare AI Gateway (Caching & Rate Limiting)
    └── Cloudflare Vectorize (Embeddings & RAG)
```

## 💻 Local Architecture (Offline / Open-Source)

```
Next.js Frontend
    ↓
Local API Server
    ├── Local Ollama (llama3.1:8b)
    ├── Local SQLite Database
    └── Local Document & Vector Storage
```

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- Node.js 18+
- [Ollama](https://ollama.com/) (for offline local model execution)

### 2. Install & Run Ollama
```bash
# Pull the recommended open-source model
ollama pull llama3.1:8b

# Start Ollama service
ollama serve
```

### 3. Clone & Run the Project
```bash
git clone https://github.com/your-org/leaving-cert-gpt.git
cd leaving-cert-gpt

# Install dependencies
npm install

# Start the full-stack dev server
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## ☁️ Cloudflare Deployment

### 1. Authenticate with Wrangler
```bash
npx wrangler login
```

### 2. Provision Cloudflare D1 Database
```bash
npx wrangler d1 create leaving-cert-db
npx wrangler d1 execute leaving-cert-db --file=./migrations/0001_initial_schema.sql
```

### 3. Provision Cloudflare R2 Storage
```bash
npx wrangler r2 bucket create leaving-cert-documents
```

### 4. Provision Cloudflare Vectorize Index
```bash
npx wrangler vectorize create leaving-cert-vectors --dimensions=384 --metric=cosine
```

### 5. Deploy Cloudflare Worker & Pages
```bash
npx wrangler deploy
```

---

## 📚 Curriculum Coverage (Phase 1)

### Mathematics (Higher & Ordinary Level)
- **Strand 1:** Statistics & Probability (Counting, Permutations/Combinations, Normal Distribution, Inferential Stats)
- **Strand 2:** Geometry & Trigonometry (Trig Identities, Coordinate Geometry of the Line & Circle)
- **Strand 3:** Number & Financial Maths (Arithmetic/Geometric Series, Proof by Induction, Amortisation)
- **Strand 4:** Algebra & Complex Numbers (Polynomials, De Moivre's Theorem, Logs & Indices)
- **Strand 5:** Functions & Calculus (Differentiation Rules, First Principles, Curve Sketching, Integration)

---

## 🛡️ License

Released under the **MIT License**.
All curriculum references follow open educational resource guidelines.
