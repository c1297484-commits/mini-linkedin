# Mini AI LinkedIn
A production-style clone of LinkedIn featuring AI enhancements using the Groq API.

## Features
- **Frontend:** Vanilla JavaScript, Tailwind CSS (via CDN for simplicity), Modern "Glassmorphism" styling.
- **Backend:** Node.js, Express, MongoDB (Mongoose).
- **Authentication:** Firebase Admin SDK (Currently configured for mock flow if SDK credentials are missing, but fully wired up in Node).
- **Images:** Cloudinary for post image uploads.
- **AI (Groq API):**
  - **AI Bio Enhancer:** Rewrite short bios into professional LinkedIn summaries.
  - **AI Caption Enhancer:** Enhance post ideas into engaging social media copy.
  - **AI Skill Matcher:** Automatically extracts skills from posts and suggests networking connections with users who share those skills.

## Setup Instructions

### 1. Requirements
- Node.js installed
- MongoDB URI (e.g., MongoDB Atlas)
- Cloudinary Account (Cloud Name, API Key, API Secret)
- Groq API Key
- Firebase Service Account (JSON snippet) [Optional: app falls back to mock auth if missing/invalid]

### 2. Configure Environment Variables
Open the `.env` file in the root directory and fill in your credentials:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string_here
FIREBASE_PROJECT_ID=minilinkedin-91209
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-...
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
GROQ_API_KEY=your_groq_api_key
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run the Server
Starts the Express backend on `localhost:5000`.
```bash
npm start
```
*(Or use `npm run dev` for nodemon)*

### 5. Run the Frontend
Since the frontend uses basic HTML/JS/CSS, you can simply open `frontend/index.html` in your browser. 
For the best experience to avoid CORS or file scheme issues, serve the `frontend` directory using a simple local server:
```bash
npx serve frontend
```
Then navigate to `http://localhost:3000` (or whichever port `serve` outputs).
