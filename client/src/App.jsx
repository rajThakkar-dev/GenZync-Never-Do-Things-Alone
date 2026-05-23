import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Register from './pages/Register';
import Login from './pages/Login';
import Feed from './pages/Feed';
import CreatePost from './pages/CreatePost';
import PostDetail from './pages/PostDetail';
import Profile from './pages/Profile';
import MyProfile from './pages/MyProfile';
import Chat from './pages/Chat';

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/*" element={
                  <>
                    <Navbar />
                    <Routes>
                      <Route path="/feed" element={<ProtectedRoute><Feed /></ProtectedRoute>} />
                      <Route path="/post/create" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
                      <Route path="/post/:id" element={<PostDetail />} />
                      <Route path="/profile/me" element={<ProtectedRoute><MyProfile /></ProtectedRoute>} />
                      <Route path="/profile/:id" element={<Profile />} />
                      <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
                      <Route path="/chat/:userId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
                    </Routes>
                  </>
                } />
              </Routes>
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: 'var(--surface)',
                    color: 'var(--on-surface)',
                    border: '2px solid var(--stroke)',
                    boxShadow: 'var(--brutal-shadow)',
                    borderRadius: '4px',
                    fontFamily: "'Hanken Grotesk', sans-serif",
                    fontWeight: '600',
                    fontSize: '14px',
                  },
                  success: { iconTheme: { primary: '#abd600', secondary: '#000' } },
                  error: { iconTheme: { primary: '#e4006c', secondary: '#fff' } },
                }}
              />
            </div>
          </SocketProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
