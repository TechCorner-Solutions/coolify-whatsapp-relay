# 🚀 Coolify → WhatsApp Relay

[![Build](https://github.com/cristian-ist/coolify-whatsapp-relay/actions/workflows/build.yml/badge.svg)](https://github.com/cristian-ist/coolify-whatsapp-relay/actions)
[![Docker Pulls](https://img.shields.io/docker/pulls/cristian-ist/coolify-whatsapp-relay.svg?logo=docker&label=pulls)](https://hub.docker.com/r/cristian-ist/coolify-whatsapp-relay)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![CodeRabbit Pull Request Reviews](https://img.shields.io/coderabbit/prs/github/cristian-ist/coolify-whatsapp-relay?utm_source=oss&utm_medium=github&utm_campaign=cristian-ist%2Fcoolify-whatsapp-relay&labelColor=171717&color=FF570A&link=https%3A%2F%2Fcoderabbit.ai&label=CodeRabbit+Reviews)

A lightweight Node.js microservice that forwards **Coolify notifications** (webhooks) directly to **WhatsApp chats or groups** using the official **WhatsApp Cloud API (Meta)**.

---

## 🔧 Overview

This service acts as a **bridge** between [Coolify](https://coolify.io) and WhatsApp.  
It receives webhook payloads from Coolify (deployment events, backup results, status updates, etc.) and sends formatted messages to WhatsApp **individuals** or **groups**.

Supports both:
- ✅ **Text messages** (for recent chats within the 24h session window)
- ✅ **Template messages** (for business-initiated notifications, approved in Meta)

---

## ⚙️ Features

- 🔐 Secured with Bearer token for webhook authentication
- 🧩 Supports both **individual** and **group** recipients (`recipient_type: "group"`)
- 🧾 Handles **Coolify buttons** as WhatsApp message links
- 🌐 Built on **Express + Axios + TypeScript**
- 🐳 Includes ready-to-use **Dockerfile** and **docker-compose.yml**
- 🧱 Easy to extend for other webhook sources (TeamCity, GitHub Actions, etc.)

---

## 🧰 Environment Variables

| Variable | Description |
|-----------|--------------|
| `WEBHOOK_TOKEN` | Secret used to authenticate incoming requests from Coolify |
| `WHATSAPP_ACCESS_TOKEN` | WhatsApp Cloud API permanent access token |
| `WHATSAPP_PHONE_NUMBER_ID` | Phone number ID from Meta Developer Console |
| `WHATSAPP_TO_DEFAULT` | Default recipient phone number (E.164) |
| `WHATSAPP_TEMPLATE_NAME` | Default approved template name (optional) |
| `WHATSAPP_TEMPLATE_LANG` | Template language code (default: `en_US`) |
| `PORT` | Port for the Express server (default: `8080`) |

---

## 🧩 Example Payloads

### ▶️ Send to an individual
```json
{
  "message": "✅ Deploy succeeded for Omega Collector",
  "buttons": [
    {"text": "Dashboard", "url": "https://panel.example.com/apps/omega"},
    {"text": "Logs", "url": "https://panel.example.com/apps/omega/logs"}
  ],
  "to": "+40700111222"
} 
```

### ▶️ Send to a WhatsApp group
```json
{
  "recipient_type": "group",
  "group_id": "123456789012345678@g.us",
  "message": "🚀 Deploy completed on Omega environment"
}

```

### ▶️ Send a template message

```json
{
  "template_name": "coolify_alert",
  "template_lang": "ro",
  "template_params": ["Omega Collector", "SUCCESS"],
  "template_url_button_suffixes": [
    {"index": 0, "suffix": "omega"}
  ],
  "recipient_type": "group",
  "group_id": "123456789012345678@g.us"
}

```

---
### 🐳 Quick Start
```json
git clone https://github.com/<your-org>/coolify-whatsapp-relay.git
cd coolify-whatsapp-relay
cp .env.example .env
npm install
npm run build
npm start

```

Or run via Docker:
```json
docker compose up -d
```

Then point Coolify to:
```json
POST https://your-domain.com/webhook/coolify
Authorization: Bearer <WEBHOOK_TOKEN>

```
---
### 🧱 Docker Image
Pull the latest image
```json
docker pull <your-org>/<repo>:latest
```

Run the container
```json
docker run -d \
  -e WEBHOOK_TOKEN=super-secret-token \
  -e WHATSAPP_ACCESS_TOKEN=EAAG... \
  -e WHATSAPP_PHONE_NUMBER_ID=123456789012345 \
  -e WHATSAPP_TO_DEFAULT=+40700111222 \
  -p 8080:8080 \
  <your-org>/<repo>

```
---
### 🛡️ Security
All incoming requests must include:
```json
Authorization: Bearer <WEBHOOK_TOKEN>
```
Otherwise, the request is rejected with 401 Unauthorized.

---
### 🧑‍💻 Development
```json
npm run dev
```

Logs example:
```json
Coolify → WhatsApp relay running on :8080
[POST] /webhook/coolify 200 - text (group)

```
---
### 🧠 Notes
- Template messages require prior approval in Meta WhatsApp Manager
- Group messaging works with WhatsApp Cloud API Groups — the `group_id` must be obtained through the official Groups API
- For messages outside the 24h session window, use template messages only

---
### 📜 License
