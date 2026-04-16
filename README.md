# CU-Rate: Campus Facility Rating System

A platform for Chandigarh University students to rate and review campus facilities like canteens, labs, libraries, etc.

## Features

- **Dynamic Cards**: Responsive grid of facility cards
- **Star Rating System**: Interactive 1-5 star rating
- **Review Submission**: Text reviews with timestamps
- **Average Rating Calculation**: Automatic calculation of facility ratings
- **Search/Filter**: Real-time search for facilities
- **Responsive Design**: Works on mobile and desktop

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js with Express.js
- **Database**: MongoDB (with fallback to in-memory storage)

## Setup Instructions

### Prerequisites

1. **Node.js** (v14 or higher) - Download from [nodejs.org](https://nodejs.org/)

2. **MongoDB** (Optional but recommended)
   - For local installation: Download from [mongodb.com](https://www.mongodb.com/try/download/community)
   - Or use MongoDB Atlas (cloud): Create free account at [mongodb.com/atlas](https://www.mongodb.com/atlas)

### Installation

1. Clone or download this project
2. Navigate to the project directory
3. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

1. **Start MongoDB** (if using local MongoDB):
   ```bash
   # On Windows (if installed as service)
   net start MongoDB

   # Or run mongod directly
   mongod
   ```

2. **Start the server**:
   ```bash
   npm start
   ```

3. **Open your browser** and go to `http://localhost:3000`

The application will automatically detect if MongoDB is available. If not, it will run in demo mode with in-memory storage.

## API Endpoints

- `GET /api/spots` - Get all facilities
- `POST /api/reviews` - Submit a new review
  ```json
  {
    "spotId": "facility_id",
    "rating": 5,
    "comment": "Great facility!"
  }
  ```

## Project Structure

```
my-server/
├── index.html      # Frontend
├── index.js        # Backend server
├── package.json    # Dependencies
└── README.md       # This file
```

## Design Guidelines

- **Typography**: Inter font family
- **Colors**: 
  - Background: Light gray (#f8f9fa)
  - Primary: CU Maroon (#800000)
  - Accent: Gold (#FFD700)
- **Cards**: Rounded corners (12px), soft shadows
- **Responsive**: CSS Grid and Flexbox

## Development

The application includes:
- Clean, professional UI
- Interactive star ratings
- Real-time search
- Form validation
- Error handling
- Cross-origin support

For production deployment, consider:
- Environment variables for database connection
- Input validation and sanitization
- Rate limiting
- Authentication system