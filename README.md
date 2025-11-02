# CredScoreFolio - Credit Score Platform

A complete MERN stack application for document-driven credit scoring, similar to CIBIL. Users can upload financial documents, get their credit score calculated, and receive personalized recommendations.

## 🎯 Features

- **User Authentication**: Secure JWT-based authentication with bcrypt password hashing
- **Document Upload**: Upload PAN, Aadhaar, salary slips, and bank statements (PDF/Images)
- **OCR Data Extraction**: Automatic extraction of financial data using Tesseract.js
- **Credit Score Calculation**: Advanced algorithm calculating scores from 300-850
- **Interactive Dashboard**: Beautiful visualizations with Chart.js
- **PDF Report Generation**: Download professional credit reports
- **Personalized Recommendations**: Get tailored advice to improve credit health
- **Responsive Design**: Modern UI with Tailwind CSS

## 🛠️ Tech Stack

### Backend
- Node.js & Express.js
- MongoDB (Atlas Cloud)
- JWT Authentication
- Multer (File Upload)
- Tesseract.js (OCR)
- PDFKit (Report Generation)
- pdf-parse (PDF Extraction)

### Frontend
- React 18
- Vite
- Tailwind CSS
- Chart.js & react-chartjs-2
- React Router v6
- Axios
- React Toastify
- Lucide React Icons

## 📁 Project Structure

```
CredScoreFolio/
├── server/                     # Backend
│   ├── models/                 # MongoDB models
│   │   ├── User.js
│   │   ├── Document.js
│   │   └── CreditScore.js
│   ├── routes/                 # API routes
│   │   ├── authRoutes.js
│   │   ├── uploadRoutes.js
│   │   ├── scoreRoutes.js
│   │   └── reportRoutes.js
│   ├── controllers/            # Route controllers
│   ├── middleware/             # Auth middleware
│   ├── utils/                  # Utilities
│   │   ├── ocrExtract.js
│   │   ├── calculateScore.js
│   │   └── generateReport.js
│   ├── uploads/                # Uploaded files
│   ├── reports/                # Generated reports
│   └── server.js               # Entry point
│
├── client/                     # Frontend
│   ├── src/
│   │   ├── components/         # React components
│   │   │   ├── Navbar.jsx
│   │   │   ├── ScoreGauge.jsx
│   │   │   ├── FileUploader.jsx
│   │   │   ├── DashboardCharts.jsx
│   │   │   └── ReportCard.jsx
│   │   ├── pages/              # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── UploadDocs.jsx
│   │   ├── context/            # React context
│   │   │   └── AuthContext.jsx
│   │   ├── utils/              # API utilities
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── index.html
│
└── README.md
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Environment variables are already configured in `.env`:
```
PORT=5000
MONGODB_URI=mongodb+srv://creditscore:credit%40123@creditscore.gqdus44.mongodb.net/creditscore?retryWrites=true&w=majority&appName=creditscore
JWT_SECRET=77f6d63feb94e1b6d638485bef43cde6a86ce298f8529bb7fa9e7463cbf23581d61eb65bcda0d1e63cca80b92d89139589c6264c8b5ff3dc14580078b6147791
NODE_ENV=development
```

4. Start the server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

Server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## 📝 Usage

### 1. Register/Login
- Create a new account or login with existing credentials
- Secure JWT authentication

### 2. Upload Documents
- Navigate to "Upload Documents" page
- Upload financial documents (PAN, Aadhaar, Salary Slips, Bank Statements)
- System automatically extracts data using OCR

### 3. Calculate Credit Score
- Option 1: Auto-calculate from uploaded documents
- Option 2: Manually enter financial information
- Get instant credit score (300-850 range)

### 4. View Dashboard
- See your credit score with visual gauge
- View score factors breakdown
- Check financial overview charts
- Read personalized recommendations

### 5. Download Report
- Generate professional PDF credit report
- Download for your records

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Document Upload
- `POST /api/upload` - Upload document
- `GET /api/upload/documents` - Get user documents
- `GET /api/upload/documents/:id` - Get single document
- `DELETE /api/upload/documents/:id` - Delete document

### Credit Score
- `POST /api/score/calculate` - Calculate score manually
- `POST /api/score/auto-calculate` - Auto-calculate from documents
- `GET /api/score/latest` - Get latest score
- `GET /api/score/history` - Get score history

### Reports
- `GET /api/report/generate` - Generate PDF report
- `GET /api/report/data` - Get report data (JSON)

## 🧮 Credit Score Algorithm

The credit score is calculated based on 5 factors:

1. **Payment History (35%)**: Missed payments impact
2. **Credit Utilization (30%)**: Credit used vs. credit limit ratio
3. **Credit Age (15%)**: Length of credit history
4. **Credit Mix (10%)**: Debt-to-income ratio
5. **Recent Inquiries (10%)**: Number of recent credit checks

Score Range:
- 750-850: Excellent
- 700-749: Good
- 650-699: Fair
- 600-649: Poor
- 300-599: Very Poor

## 🎨 Features Showcase

### Dashboard
- Real-time credit score gauge
- Financial statistics cards
- Interactive charts (Bar & Line)
- Personalized recommendations

### Document Management
- Drag & drop file upload
- Multiple document type support
- OCR-based data extraction
- Document status tracking

### Reports
- Professional PDF generation
- Detailed score breakdown
- Financial summary
- Improvement recommendations

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected API routes
- File type validation
- File size limits (10MB)
- Secure MongoDB connection

## 🌐 Deployment

### Backend (Render/Heroku)
1. Push code to GitHub
2. Connect to Render/Heroku
3. Set environment variables
4. Deploy

### Frontend (Netlify/Vercel)
1. Build the app: `npm run build`
2. Deploy the `dist` folder
3. Configure API URL in production

## 📊 Database Schema

### User
- name, email, password (hashed)
- phone, role (user/admin)
- creditScore, lastScoreUpdate

### Document
- userId, documentType, fileName, filePath
- extractedData, status
- uploadDate

### CreditScore
- userId, score (300-850)
- factors (payment history, utilization, etc.)
- financialData, recommendations
- calculatedAt


