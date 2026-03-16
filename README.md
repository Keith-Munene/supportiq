# ⚡ SupportIQ — AI Customer Support SaaS Platform

![alt text](image.png)
![alt text](image-1.png)
![alt text](image-2.png)
![alt text](image-3.png)
![alt text](image-7.png)
![alt text](image-4.png)
![alt text](image-5.png)
![alt text](image-6.png)
<div align="center">

![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)

**A full production SaaS platform. AI-powered customer support with authentication, subscription billing, analytics dashboard, admin panel, and Docker deployment.**

</div>

---

## 🎯 What It Does

SupportIQ lets businesses embed an AI chat widget on their website. The AI answers customer questions 24/7 using the company's own knowledge base (FAQs, product docs, policies). Businesses manage everything through a dashboard.

**Customer flow:** Opens widget → types question → AI answers using company docs → conversation saved → business reviews in dashboard

**Business flow:** Register → upload knowledge docs → get API key → embed widget → watch conversations + analytics

---

## ✨ Features

### Core Product
- 🤖 **AI Chat Widget** — Claude-powered assistant trained on your knowledge base
- 📚 **Knowledge Base Manager** — Upload FAQs, docs, policies (RAG implementation)
- 💬 **Conversation History** — Full message threads with session tracking
- 📊 **Analytics Dashboard** — Daily usage charts, satisfaction scores, resolution rates
- 🔑 **API Key Management** — Generate/revoke keys for widget authentication

### SaaS Infrastructure
- 🔐 **Authentication** — NextAuth.js with JWT sessions + bcrypt password hashing
- 💳 **Stripe Billing** — Checkout sessions, webhooks, customer portal
- 📋 **3 Plan Tiers** — Free / Pro ($29) / Enterprise ($99) with quota enforcement
- 🚦 **Usage Quotas** — Monthly message limits enforced per plan
- 👑 **Admin Panel** — System-wide stats, MRR, user management table

### Engineering
- 🐳 **Docker** — Multi-stage Dockerfile + docker-compose for local dev
- 🗄️ **PostgreSQL + Prisma** — Type-safe ORM with 9 database models
- 📡 **Webhook Handler** — Stripe events for subscription lifecycle
- 🔒 **Row-level Security** — All queries scoped to the authenticated org

---

## 🏗️ Architecture

```
supportiq/
│
├── Dockerfile                    ← Multi-stage production container
├── docker-compose.yml            ← Local: PostgreSQL + Redis
├── prisma/
│   ├── schema.prisma             ← 9 models: User, Org, Plan, Subscription,
│   │                                ApiKey, KnowledgeDoc, Conversation,
│   │                                Message, UsageLog
│   └── seed.ts                   ← Creates Free/Pro/Enterprise plans
│
└── src/
    ├── lib/
    │   ├── auth.ts               ← NextAuth: JWT strategy + credentials provider
    │   ├── db.ts                 ← Prisma singleton (hot-reload safe)
    │   ├── stripe.ts             ← Stripe client
    │   ├── anthropic.ts          ← Claude AI client + system prompt builder
    │   ├── quota.ts              ← Usage tracking + quota enforcement
    │   └── utils.ts              ← Shared helpers
    │
    ├── app/api/
    │   ├── auth/register         ← POST: create user + org in transaction
    │   ├── auth/[...nextauth]    ← NextAuth catch-all handler
    │   ├── billing/create-checkout ← POST: Stripe checkout session
    │   ├── billing/portal        ← POST: Stripe customer portal
    │   ├── billing/webhook       ← POST: Stripe webhook (subscription lifecycle)
    │   ├── chat                  ← POST: public AI chat endpoint (widget)
    │   ├── conversations         ← GET: conversation list + detail
    │   ├── knowledge             ← GET/POST/DELETE: knowledge base docs
    │   ├── analytics             ← GET: usage metrics + daily chart data
    │   ├── keys                  ← GET/POST/DELETE: API key management
    │   └── admin/                ← GET: admin-only stats + user table
    │
    ├── app/(auth)/               ← Login + Register pages
    ├── app/(dashboard)/          ← 6 dashboard pages (server components)
    ├── app/(admin)/              ← Admin panel (role-gated)
    └── components/               ← Sidebar, StatsCard, PlanCard, UsageBar, etc.
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js 18+
- Docker Desktop (for PostgreSQL)
- Anthropic API key — [console.anthropic.com](https://console.anthropic.com)
- Stripe account — [dashboard.stripe.com](https://dashboard.stripe.com)

### Step 1 — Clone & Install
```bash
git clone https://github.com/Keith-Munene/supportiq.git
cd supportiq
npm install
```

### Step 2 — Environment Variables
```bash
cp .env.example .env
```

Fill in `.env`:
```env
DATABASE_URL="postgresql://supportiq:supportiq_dev_password@localhost:5432/supportiq"
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
ANTHROPIC_API_KEY="sk-ant-..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_PRO_PRICE_ID="price_..."
STRIPE_ENTERPRISE_PRICE_ID="price_..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Step 3 — Start Database
```bash
# Start PostgreSQL + Redis via Docker
docker-compose up -d
```

### Step 4 — Set Up Database
```bash
# Create all tables from schema
npx prisma db push

# Create Free/Pro/Enterprise plans
npx ts-node prisma/seed.ts
```

### Step 5 — Run
```bash
npm run dev
```

Open **http://localhost:3000** → Register → Start building your knowledge base.

---

## 🐳 Docker Deployment

### Build & Run
```bash
# Build production image
docker build -t supportiq .

# Run with environment variables
docker run -p 3000:3000 \
  -e DATABASE_URL="your-db-url" \
  -e NEXTAUTH_SECRET="your-secret" \
  -e ANTHROPIC_API_KEY="your-key" \
  supportiq
```

### AWS Deployment (ECS + RDS)
1. Push image to ECR (AWS container registry)
2. Create RDS PostgreSQL instance
3. Create ECS task definition pointing to the image
4. Set environment variables in ECS task
5. Create Application Load Balancer
6. Point your domain to the ALB

```bash
# Push to ECR
aws ecr get-login-password | docker login --username AWS --password-stdin $ECR_URL
docker tag supportiq:latest $ECR_URL/supportiq:latest
docker push $ECR_URL/supportiq:latest
```

---

## 💳 Stripe Setup

### 1. Create Products in Stripe Dashboard
1. Go to **Products** → **Add product**
2. Create "SupportIQ Pro" — $29/month recurring
3. Create "SupportIQ Enterprise" — $99/month recurring
4. Copy the **Price IDs** into your `.env`

### 2. Set Up Webhook
1. Go to **Developers** → **Webhooks** → **Add endpoint**
2. URL: `https://yourdomain.com/api/billing/webhook`
3. Events to listen for:
   - `checkout.session.completed`
   - `invoice.payment_succeeded`
   - `customer.subscription.deleted`
   - `customer.subscription.updated`
4. Copy the **Signing secret** → `STRIPE_WEBHOOK_SECRET`

### 3. Test Locally with Stripe CLI
```bash
# Install Stripe CLI, then:
stripe listen --forward-to localhost:3000/api/billing/webhook
```

---

## 👑 Creating an Admin User

After registering normally, update your user's role in the database:

```bash
# Open Prisma Studio
npx prisma studio

# Or run directly:
npx prisma db execute --stdin <<EOF
UPDATE "User" SET role = 'admin' WHERE email = 'your@email.com';
EOF
```

Then log out and back in — you'll see the Admin Panel link in the sidebar.

---

## 🔑 Key Technical Concepts

| Concept | Where | Why it matters |
|---|---|---|
| Multi-tenant architecture | `Organisation` model, all queries scoped by `orgId` | Every org's data is isolated |
| Stripe webhook lifecycle | `api/billing/webhook/route.ts` | Reliable subscription state management |
| JWT + bcrypt auth | `lib/auth.ts` | Industry-standard secure authentication |
| Quota enforcement | `lib/quota.ts` | Core SaaS business logic |
| RAG (knowledge injection) | `lib/anthropic.ts` `buildSystemPrompt()` | AI answers specific to each business |
| Prisma transactions | `api/auth/register` | Atomic user + org creation |
| Server components | All dashboard pages | No loading spinners, better SEO |
| Docker multi-stage build | `Dockerfile` | Smaller production image |

---

## 📡 API Reference

### Public (widget authentication via API key)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat` | Send message, get AI response |

### Authenticated (JWT cookie)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account + org |
| GET/POST/DELETE | `/api/knowledge` | Manage knowledge base |
| GET | `/api/conversations` | List conversations |
| GET | `/api/analytics` | Usage metrics |
| GET/POST/DELETE | `/api/keys` | Manage API keys |
| POST | `/api/billing/create-checkout` | Start Stripe checkout |
| POST | `/api/billing/portal` | Open Stripe portal |

### Admin only
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Platform-wide metrics + MRR |
| GET | `/api/admin/users` | All users with pagination + search |

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js 14 App Router | Full-stack React framework |
| Language | TypeScript 5 | End-to-end type safety |
| Database | PostgreSQL + Prisma | Type-safe ORM |
| Auth | NextAuth.js + bcrypt | JWT sessions + password hashing |
| AI | Anthropic Claude API | Knowledge-base chat |
| Payments | Stripe | Subscription billing |
| Container | Docker | Reproducible deployment |
| Styling | CSS Modules | Scoped, collision-free styles |

---

## 📄 License

MIT — Free to use, fork, and build on for portfolio purposes.

---

<div align="center">
Built with Next.js 14, TypeScript, Prisma, Stripe & Claude AI
</div>