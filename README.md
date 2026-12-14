# SignBridge – Sign Language Learning Assistant

A complete full-stack sign language learning platform built with **Java 21 / Spring Boot 3.4**, **React 18 + Vite**, and **MySQL 8+ / H2**.

## Features
- **Cinematic Animated Intro**: Fluid welcome intro with ambient aurora gradients, animated hand-wave emblem, and smooth scale-dissolve transition into the Dashboard (with a Replay Intro button in the header).
- **Interactive Learner Dashboard**: Live XP & level progression, daily goal SVG progress ring, streak tracking, Daily Sign Spotlight, category mastery cards, and recent quiz scores.
- **Structured Curriculum (ISL & ASL)**: 18 seeded lessons across 6 categories (*Alphabet & Fingerspelling*, *Everyday Greetings*, *Family & People*, *Numbers & Time*, *Emotions & Expressions*, *Emergency & Daily Needs*) with search, language, category, and difficulty filters, plus bookmarking and completion tracking.
- **Detailed Sign Breakdowns**: Handshape, Movement, Location, and Educator Tips tabs on every lesson, plus media support.
- **Live Camera Mirror & Fingerspelling Studio**: Browser-native WebRTC webcam mirror with flip toggle, timed 5-second guided practice with XP rewards, and an interactive **Fingerspelling Word Builder** to animate any name or word letter by letter.
- **Interactive Quiz Arena**: Category-based or mixed quizzes with combo streaks, instant explanations, accuracy tracking, and XP rewards.
- **Lesson Studio (Full CRUD)**: Create, edit, and delete lessons directly from the web UI.
- **Dark / Light Theme** & **Offline Preview Fallback**: Automatically syncs with Spring Boot when connected, and gracefully falls back to preview data if the backend is offline.

## Requirements
- JDK 21
- Maven 3.9+
- Node.js 20+
- MySQL 8+ (optional if running with the `h2` profile)

## 1. Run Backend (`SignBridge/backend`)

### Option A: Zero-setup local H2 database
```powershell
cd SignBridge\backend
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

### Option B: MySQL 8+
Create the database:
```sql
CREATE DATABASE signbridge;
```
Set environment variables (PowerShell):
```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/signbridge"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
```
Run Spring Boot:
```powershell
cd SignBridge\backend
mvn spring-boot:run
```
- Backend API: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

## 2. Run Frontend (`SignBridge/frontend`)
```powershell
cd SignBridge\frontend
npm install
npm run dev
```
- Frontend: `http://localhost:5173`
