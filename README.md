# GeoAI Complaint System for Kankavli

An AI-powered civic complaint mapping and prioritization system designed for Kankavli Smart City. This application leverages Google Gemini AI to analyze, prioritize, and provide real-time environment alerts, helping citizens and administrators manage urban issues efficiently.

![Civic Pulse Banner](https://picsum.photos/seed/civic/1200/400)

## 🚀 Key Features

### 👤 For Residents
- **Real-time Reporting**: Submit issues like potholes, trash, or infrastructure damage with photos and precise GPS locations.
- **Personal Dashboard**: Track the progress of your submitted reports in real-time.
- **AI Weather & AQI Alerts**: Integrated Google Gemini AI provides current weather, air quality index, and smart recommendations for Kankavli.
- **Interactive Map**: View all community reports on a high-performance Leaflet map with fullscreen capabilities.

### 🛠 For Administrators
- **Executive Summary**: High-level overview of active reports, average resolution time, and citizen satisfaction.
- **Urgency-Ranked Feed**: AI-prioritized list of incidents based on severity and impact.
- **City Health Map**: Strategic visualization of all active issues across the city to optimize resource dispatch.
- **Status Management**: Update report progress and resolution status seamlessly.

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Backend/Database**: Firebase (Authentication, Firestore, Storage)
- **AI Engine**: Google Gemini API (@google/genai)
- **Mapping**: Leaflet & React-Leaflet
- **Animations**: Motion (formerly Framer Motion)
- **Icons**: Lucide React

## 📦 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/durveshpawar2007-droid/GeoAI-complaint-system-.git
   cd GeoAI-complaint-system-
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Variables**:
   Create a `.env` file in the root directory and add your keys:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   # Firebase config is typically loaded from firebase-applet-config.json in this environment
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

## 🔐 Authentication
The app uses **Google Authentication** via Firebase. Both Residents and Admins can log in securely to access their respective dashboards.

## 🗺 Map Integration
The application uses **Leaflet** for high-performance mapping. It features:
- Custom markers for different priority levels.
- Fullscreen mode for detailed inspection.
- Smooth navigation from report cards to map locations.

## 🤖 AI Integration
**Google Gemini** powers the Alerts section, providing:
- Real-time weather data for Kankavli.
- Air Quality Index (AQI) monitoring.
- Context-aware civic recommendations.

## 📄 License
This project is private and intended for use by the Kankavli Smart City initiative.

---
*Built with ❤️ for a smarter Kankavli.*
