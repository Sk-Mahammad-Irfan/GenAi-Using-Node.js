# 30 Days of Local GenAI: A Node.js Roadmap

A **100% local, private Generative AI stack** built from the ground up using **Node.js, Ollama, and ChromaDB**.
This repository captures a complete **30-day journey** — from basic LLM streaming to advanced **multi-agent systems** and **self-correcting code loops**.

---

## 📌 Overview

The goal of this project is to **master Generative AI fundamentals** without relying on heavy frameworks (like LangChain) or expensive cloud APIs.

✅ Everything runs **locally on your machine**<br></br>
✅ Full control over architecture and data<br></br>
✅ Built for developers who want to understand *how GenAI actually works under the hood*

---

## 🧱 Technical Stack

* **Runtime:** Node.js
* **Orchestration:** Docker & Docker Compose
* **Vector Database:** ChromaDB
* **LLM Engine:** Ollama *(Gemma 3: 270m, 1b & Llava)*
* **Persistence:** SQLite *(better-sqlite3)*
* **PDF Processing:** pdf-parse

---

## 🗂️ Roadmap & Directory Structure

The project is structured into **4 weekly milestones**:

### 📂 Week 1: Fundamentals

* Local LLM setup with Ollama and Docker
* Native streaming responses in the terminal
* Prompt engineering for technical personas

---

### 📂 Week 2: Vector Power

* Manual embeddings using `nomic-embed-text`
* Setting up ChromaDB for semantic search
* Metadata filtering & collection management

---

### 📂 Week 3: RAG (Retrieval-Augmented Generation)

* Automated ingestion pipeline for `.txt`, `.md`, and `.pdf`
* Recursive character chunking for context preservation
* Strict prompting to reduce hallucinations
* Context window management *(truncation & summarization)*

---

### 📂 Week 4: Agentic AI

* **Function Calling:** Give AI the ability to interact with systems & APIs
* **Multi-Agent Systems:** Manager–Worker orchestration
* **Self-Correction Loops:** AI that debugs its own code
* **Multimodal Vision:** Image & screenshot understanding with Llava

---

## ⚙️ Getting Started

### 1️⃣ Prerequisites

Make sure you have installed:

* Ollama
* Docker Desktop

---

### 2️⃣ Setup Environment

Start the vector database:

```bash
docker-compose up -d
```

Pull required models:

```bash
ollama pull gemma3:1b
ollama pull nomic-embed-text
ollama pull moondream
```

---

### 3️⃣ Installation

```bash
npm install
```

---

## ✨ Key Features

* **🧠 No-Framework Logic**
  Understand RAG deeply by building everything with native `fetch` calls

* **🔒 Privacy-First**
  Zero data leaves your machine — ideal for internal tools & sensitive data

* **🎯 Surgical Retrieval**
  Uses distance thresholds so the AI only responds when it has reliable context

---

## 🎯 About the Project

This repository is the outcome of a **30-day coding challenge**, originally documented on Instagram.

It serves as a **practical blueprint** for Node.js developers looking to transition into **AI Engineering** — focusing on *architecture over abstraction*.

---

## 🚀 Final Thoughts

If you're serious about mastering GenAI:

> Skip the magic. Build the machine.

**Keep building. 🚀**
