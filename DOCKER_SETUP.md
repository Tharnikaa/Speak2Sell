# Docker Setup Guide for Speak_2_Sell

This guide explains how to run the integrated **Speak_2_Sell** application (all 3 modules: Voice Conversation, Photo Coach & Listing, and Sales Insights) using Docker on Windows.

---

## 1. What Is Docker?
Think of **Docker** as a sealed box (called a **container**) that packages an app together with the exact Node.js version and libraries it needs. Because everything lives inside the box, the app runs the exact same way on your laptop, a teammate's laptop, or a cloud server—without installing Node.js dependencies manually on the host machine.

---

## 2. How to Install Docker Desktop on Windows
1. Download **Docker Desktop for Windows** from the official website: https://www.docker.com/products/docker-desktop/
2. Run the installer (leave **Use WSL 2 instead of Hyper-V** checked when prompted) and restart Windows if requested.
3. Open **Docker Desktop** from the Start Menu and wait until the bottom status bar shows **Engine running**.
4. Open PowerShell and verify Docker works:
   ```powershell
   docker --version
   docker compose version
   ```

---

## 3. How to Configure Your Gemini API Key (Safely)
Your API key is **never** stored inside the Docker image. Instead, it is passed in at runtime from a local `.env` file (which `.dockerignore` and `.gitignore` exclude).

1. Go to the Docker project folder:
   ```powershell
   cd Y:\Projects\Speak2Shell-docker
   ```
2. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Open `.env` in a text editor and paste your real Gemini API key (no quotes, no extra spaces):
   ```dotenv
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   PORT=3000
   ```
4. Save `.env`.

---

## 4. How to Build the Docker Image
From `Y:\Projects\Speak2Shell-docker`:
```powershell
docker compose build
```
*(Or using plain Docker without Compose: `docker build -t speak2sell .`)*

---

## 5. How to Start the Application
Start the container in the background:
```powershell
docker compose up -d
```
*(Or build and start in one command: `docker compose up --build -d`)*

*(If using plain Docker without Compose:)*
```powershell
docker run -d --name speak2sell-app -p 3000:3000 --env-file .env speak2sell
```

---

## 6. How to Access the Application in Your Browser
Once running, open Chrome or Microsoft Edge and visit:
- **App URL**: http://localhost:3000
- **Backend Health Check**: http://localhost:3000/api/health

*(Note: Both the React frontend and all `/api/*` backend routes are served from port `3000` inside the same container.)*

---

## 7. How to Check Whether the Container Is Running
- **See running containers & health status**:
  ```powershell
  docker compose ps
  ```
- **View live server logs** (press `Ctrl + C` to exit logs):
  ```powershell
  docker compose logs -f
  ```
- **Check health endpoint from PowerShell**:
  ```powershell
  Invoke-RestMethod http://localhost:3000/api/health
  ```

---

## 8. How to Stop the Application
```powershell
docker compose down
```
*(If started with plain `docker run`: `docker stop speak2sell-app; docker rm speak2sell-app`)*
