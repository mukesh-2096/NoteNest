# 📝 NoteNest

A modern, full-stack note-taking application built with React, Node.js, Express, and MongoDB. NoteNest helps you organize your thoughts with an intuitive interface, pin important notes, and collaborate with others.

![NoteNest](https://note-nest-sandy.vercel.app/Notenest-logo.png)

## 🌟 Features

- **Authentication**
  - Email/Password authentication
  - Google OAuth integration
  - JWT-based secure sessions

- **Note Management**
  - Create, read, update, and delete notes
  - Rich text editor for note content
  - Pin important notes for quick access
  - Recent notes dashboard
  - Auto-save functionality

- **Organization**
  - Pinned notes section
  - My notes view with sorting options
  - Collaboration support (coming soon)

- **User Interface**
  - Modern, responsive design
  - Collapsible sidebar with persistent state
  - Dark theme with gradient backgrounds
  - Smooth animations with Framer Motion
  - Offline detection

## 🚀 Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Framer Motion** - Animations
- **Tailwind CSS** - Styling
- **Remix Icons** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Passport.js** - OAuth integration

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB database
- Google OAuth credentials (for Google login)

### Clone the Repository
```bash
git clone https://github.com/mukesh-2096/NoteNest.git
cd NoteNest
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in `backend/config/`:
```env
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000

MONGO_URL=your_mongodb_connection_string

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback

JWT_SECRET=your_jwt_secret_key
```

4. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in `frontend/`:
```env
VITE_FRONTEND_URL=http://localhost:5173
VITE_BACKEND_URL=http://localhost:5000
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 🌐 Deployment

### Frontend (Vercel)

1. Push your code to GitHub
2. Import project to Vercel
3. Add environment variables:
   - `VITE_BACKEND_URL` = Your backend URL
4. Deploy

### Backend (Render/Railway/Heroku)

1. Push your code to GitHub
2. Create a new web service
3. Add environment variables:
   - `FRONTEND_URL`
   - `BACKEND_URL`
   - `MONGO_URL`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_REDIRECT_URI`
   - `JWT_SECRET`
4. Deploy

## 🔧 Configuration

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback` (development)
   - `https://your-backend-url.com/api/auth/google/callback` (production)
6. Copy Client ID and Client Secret to your `.env` file

## 📱 Features in Detail

### Dashboard
- Welcome message with user's name
- Recent notes display with timestamps
- Quick access to create new notes

### My Notes
- Grid view of all notes
- Sort by recently updated, newest, or oldest
- Three-dot menu for each note with options:
  - Pin/Unpin
  - Share (coming soon)
  - Delete

### Pinned Notes
- Dedicated page for pinned notes
- Quick access to important notes
- Same management options as My Notes

### Note Editor
- Rich text editing
- Auto-save functionality
- Real-time updates
- Clean, distraction-free interface

## 🛠️ Project Structure

```
NoteNest/
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── .env
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── Note.js
│   │   └── User.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── notes.js
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── dashboardComponents/
│   │   │   ├── homeComponents/
│   │   │   ├── ErrorBoundary.jsx
│   │   │   └── OfflineDetector.jsx
│   │   ├── pages/
│   │   │   ├── AddNote.jsx
│   │   │   ├── dashboard.jsx
│   │   │   ├── ErrorPage.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── login.jsx
│   │   │   ├── Notes.jsx
│   │   │   ├── PinnedNotes.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── signup.jsx
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
│
└── readme.md
```

## 🔐 Security

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- CORS configuration
- Environment variables for sensitive data

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

**Durgasai Mukesh**

- GitHub: [@mukesh-2096](https://github.com/mukesh-2096)

## 🙏 Acknowledgments

- Icons by [Remix Icon](https://remixicon.com/)
- Animations by [Framer Motion](https://www.framer.com/motion/)
- UI inspiration from modern note-taking apps

## 📞 Support

If you have any questions or need help, please open an issue on GitHub.

---

Made with ❤️ by Mukesh
