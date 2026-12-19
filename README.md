# FounderForge AI — Multi-Tenant Agentic Technical Co-Founder & Build Mentor

> **Powered by Hindsight Cloud Memory & Groq**

## The Problem
Early-stage startup founders and lean teams (2–5 people) face a critical bottleneck:
1. **Stateless AI tools drift from the founder's vision** and generate black-box code that teams don't understand or can't maintain.
2. **Overdependency on AI** kills engineering capability instead of upskilling the team as they build.
3. **Zero context continuity** across roles, doubts, investor pitch decks, technical reports, and market readiness evaluations.
4. **Data leakage risk** when proprietary company context is pasted into generic, unisolated AI chat windows.

## The Solution: FounderForge AI
FounderForge AI is an investable **B2B SaaS Agentic Workspace** where startups create isolated workspaces with **Google Cloud-style IAM/RBAC** (`Admin`, `Editor`, `Viewer`) and build products alongside a persistent, Hindsight-powered AI Technical Co-Founder.

### Core Features
1. **Multi-Tenant Isolation & Google Cloud-Style RBAC**
   - Every startup workspace gets its own isolated Hindsight `bank_id` (`startup_ws_<id>`). Zero cross-tenant memory leakage.
   - **Admin (Founder):** Creates workspace, manages company vision/constraints, invites/updates/removes members & roles.
   - **Editor (Builder/Engineer):** Interacts with the Adaptive Build Mentor, runs Doubt Coach, generates artifacts.
   - **Viewer (Investor/Advisor):** Read-only access to reports, pitch decks, market predictions, and Doubt Coach (cannot mutate build memory or IAM).
2. **Time-Based Adaptive Build Mentor**
   - **48-Hour MVP Sprint Mode:** Direct, shipping-focused architecture, core milestones, and concise explained code.
   - **4-Week Deep Build & Upskill Mode:** Teaches underlying concepts first, includes skill-check quizzes, and provides line-by-line code explanations.
   - **Vision Lock:** Recalls the founder's original vision and constraints from Hindsight on every turn—never overrides decisions without approval.
   - **Stateless AI vs. Hindsight AI Toggle:** Live side-by-side proof of how persistent Hindsight memory transforms generic advice into company-specific engineering guidance.
3. **Independent Doubt Resolution & Prompt Coach**
   - A dedicated side panel sharing the exact same Hindsight memory bank.
   - Resolves technical doubts without cluttering the main build thread and auto-generates a **Suggested Prompt** that can be sent directly to the Main Build Agent with 1 click.
4. **Dedicated Post-Build Sub-Agents (Zero Re-Explaining)**
   - **Technical & Executive Report Generator**
   - **Investor Pitch Deck (PPT) Outline Generator**
   - **Live Demo & Judge Q&A Coach**
   - **Market Capability Predictor** (VC-style Market Readiness Score, Target Fit, Competitive Moat, Launch Risks & Mitigations)

---

## How Hindsight Memory Powers the System
- **Strict Tenant Isolation:** Each workspace maps 1:1 to a Hindsight `bank_id`.
- **Continuous Retain Loop:** Company vision, team skill profiles, architectural decisions, approved modifications, and build milestones are automatically retained via `hindsight.retain(bank_id=..., content=...)`.
- **Cross-Agent Recall:** The Build Mentor, Doubt Coach, and all 4 Sub-Agents query the exact same `bank_id` via `hindsight.recall(bank_id=..., query=...)`, making every agent progressively smarter over time.
- **Live Memory Inspector:** Every response displays the exact Hindsight memories recalled in real time.

---

## Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js 18+
- Hindsight Cloud API Key (`https://ui.hindsight.vectorize.io`, promo code `MEMHACK1218`)
- Groq API Key (`https://console.groq.com`)

### 1. Start the FastAPI Backend
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env and paste your HINDSIGHT_API_KEY and GROQ_API_KEY

uvicorn app.main:app --reload --port 8000
```
Backend Swagger Docs: `http://localhost:8000/docs`

### 2. Start the React Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend App: `http://localhost:5173`

---

## 60-Second Demo Flow
FOR BETTER INFO ABOUT THIS REFER THIS VIDEO: https://youtu.be/mhImbshaSgQ

1. On the Login screen, click **"Seed & Login as Founder (Admin)"** to instantly load the realistic **FinPulse AI** startup workspace and seed its Hindsight Cloud memory bank.
2. Open **Adaptive Build Mentor** and ask: *"How should we design our payment webhook handler?"*
   - First toggle **Hindsight Memory OFF (Stateless)** → Generic textbook answer.
   - Toggle **Hindsight Memory ON** → Recalls FinPulse's exact compliance constraints, tech stack, and team skill level, showing recalled memories in the Live Inspector.
3. Switch between **48-Hour Sprint Mode** and **4-Week Deep Build Mode** to demonstrate Time-Based Adaptive Guidance.
4. Open the **Doubt & Prompt Coach** side panel, ask a doubt, and click **"Send to Main Mentor"**.
5. Open **Sub-Agents Studio** and run the **Market Capability Predictor** and **Investor PPT Generator**.
6. Open **IAM & Access Control** to show Google Cloud-style roles, then switch to the **Viewer** persona to show live RBAC enforcement.
