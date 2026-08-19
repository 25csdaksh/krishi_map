# 🌾 KrishiSeva Soil Advisory Backend Pipeline API

Production-ready, modular Node.js + Express REST API pipeline providing localized soil health analysis, nutrient profiling, fertilizer dosages, crop suitability, and irrigation advisory for Gujarat agricultural regions, districts, and talukas.

---

## 🚀 Features

- **Gujarat Agricultural Mapping**: Comprehensive regional data for North Gujarat, Central Gujarat, South Gujarat, Saurashtra, and Kachchh.
- **Cascading Location Endpoints**: Dynamic endpoints for Region → District → Taluka breakdown.
- **Automated Advisory Pipeline**: Considers soil profile (N-P-K, pH, Soil Type), target crop, and farming season (Kharif, Rabi, Zaid) to compute structured advice.
- **Microservice Architecture**: Fully decoupled backend ensuring zero performance lag on the main KrishiSeva frontend application.
- **Render Ready**: Configured for seamless deployment on Render web services with dynamic PORT binding and CORS flexibility.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Middleware**: CORS, dotenv
- **Dev Tools**: Nodemon

---

## 📁 Directory Structure

```text
backend/
├── server.js                   # Express server entry point & CORS configuration
├── package.json                # Dependencies & script configurations
├── .env                        # Local environment secrets (ignored by git)
├── .env.example                # Template for environment configuration
├── .gitignore                  # Git exclusion rules
├── routes/
│   └── soilRoutes.js           # API route definitions (/api/soil/*)
├── controllers/
│   └── soilController.js       # Request validation & HTTP response handlers
├── services/
│   └── soilAdvisoryService.js # Core business logic & advisory pipeline engine
├── data/
│   └── soilData.json           # Gujarat region, district & taluka dataset
├── public/
│   └── soil-advisory-test.html # Interactive HTML/JS testing interface
└── README.md                   # Full documentation & deployment manual
```

---

## ⚙️ Installation & Local Setup

### 1. Clone & Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the `backend/` root directory based on `.env.example`:
```ini
PORT=5000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Run Server Locally

- **Production Mode**:
  ```bash
  npm start
  ```
- **Development Mode (Auto-reload)**:
  ```bash
  npm run dev
  ```

Once running, access:
- **Server Health Check**: `http://localhost:5000/api/health`
- **Interactive Test Interface**: `http://localhost:5000/soil-advisory-test.html`

---

## 📡 API Endpoints Documentation

### 1. Get Agricultural Regions
- **URL**: `GET /api/soil/regions`
- **Response**:
  ```json
  {
    "success": true,
    "data": ["North Gujarat", "Central Gujarat", "South Gujarat", "Saurashtra", "Kachchh"]
  }
  ```

### 2. Get Districts by Region
- **URL**: `GET /api/soil/districts/:region`
- **Example**: `GET /api/soil/districts/Saurashtra`
- **Response**:
  ```json
  {
    "success": true,
    "region": "Saurashtra",
    "data": ["Rajkot", "Junagadh", "Amreli", "Bhavnagar"]
  }
  ```

### 3. Get Talukas by District
- **URL**: `GET /api/soil/talukas/:district`
- **Example**: `GET /api/soil/talukas/Rajkot`
- **Response**:
  ```json
  {
    "success": true,
    "district": "Rajkot",
    "data": ["Kotda Sangani", "Gondal", "Jasdan"]
  }
  ```

### 4. Soil Advisory Pipeline
- **URL**: `POST /api/soil/advisory`
- **Content-Type**: `application/json`
- **Request Body**:
  ```json
  {
    "region": "Saurashtra",
    "district": "Rajkot",
    "taluka": "Kotda Sangani",
    "crop": "Groundnut",
    "season": "Kharif"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "location": {
      "region": "Saurashtra",
      "district": "Rajkot",
      "taluka": "Kotda Sangani"
    },
    "soil": {
      "soilType": "Medium Black Basaltic Soil",
      "phRange": "7.2 - 8.0",
      "nitrogen": "Medium (130-170 kg/ha)",
      "phosphorus": "Low (20-35 kg/ha)",
      "potassium": "High (210-280 kg/ha)"
    },
    "crop": {
      "selectedCrop": "Groundnut",
      "season": "Kharif",
      "regionRecommendedCrops": ["Groundnut", "Cotton", "Cumin", "Wheat"]
    },
    "advisory": {
      "fertilizer": [
        "Apply Single Super Phosphate (SSP) @ 125 kg/acre for Groundnut to supply Calcium & Sulphur.",
        "Gypsum application @ 200 kg/acre at 35 days (pegging stage) of Groundnut."
      ],
      "irrigation": [
        "Critical irrigation at flowering and pod formation stage for Groundnut.",
        "Ensure proper field drainage to prevent waterlogging during heavy monsoon rains."
      ],
      "cropManagement": [
        "Recommended crop cycle for Groundnut in Kharif season.",
        "Optimal sowing window: June-July."
      ],
      "pestRisk": [
        "Spodoptera (Tobacco Caterpillar) & Tikka leaf spot in Groundnut."
      ],
      "generalRecommendations": [
        "Adopt broad bed furrow (BBF) method for Groundnut to improve aeration."
      ]
    }
  }
  ```

---

## 🐙 GitHub Preparation & Push

Run the following commands to push your project repository to GitHub:

```bash
git init
git add .
git commit -m "Add production-ready KrishiSeva Soil Advisory backend pipeline"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

---

## ☁️ Deploying to Render

1. Log in to [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** → **Web Service**.
3. Connect your GitHub repository.
4. Select repository and set:
   - **Name**: `krishiseva-soil-advisory-api`
   - **Root Directory**: `backend` (if repo has frontend/backend folders)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Under **Environment Variables**, add:
   - `PORT`: `5000` (Render will automatically assign its runtime port)
   - `FRONTEND_URL`: `https://your-krishiseva-frontend.vercel.app`
6. Click **Create Web Service**.
7. Once deployed, Render will provide your public URL:
   `https://your-soil-advisory-api.onrender.com`

---

## 🔗 Connecting with KrishiSeva Frontend

In your KrishiSeva main frontend project, connect to the API using the modular snippet below:

```javascript
// Set dynamic backend URL
const API_BASE_URL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ? "http://localhost:5000"
  : "https://your-soil-advisory-api.onrender.com";

// Call Soil Advisory Pipeline API
async function getKrishiSevaAdvisory(formData) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/soil/advisory`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        region: formData.region,
        district: formData.district,
        taluka: formData.taluka,
        crop: formData.crop,
        season: formData.season
      })
    });

    const data = await response.json();
    if (data.success) {
      console.log("KrishiSeva Advisory Result:", data);
      return data;
    }
  } catch (error) {
    console.error("Error connecting to Soil Advisory API:", error);
  }
}
```
