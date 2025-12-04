import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { getToken } from "./lib/auth";
import LoginPage from "./pages/LoginPage";
import PlacesPage from "./pages/PlacesPage";
import PlaceDetailPage from "./pages/PlaceDetailPage";
import FoodPage from "./pages/FoodPage";
import FoodDetailPage from "./pages/FoodDetailPage";
import CalendarPage from "./pages/CalendarPage";
import EventDetailPage from "./pages/EventDetailPage";
import StartupsPage from "./pages/StartupsPage";
import StartupDetailPage from "./pages/StartupDetailPage";
import ChatBotPage from "./pages/ChatBotPage";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = getToken();
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route 
          path="/places" 
          element={
            <ProtectedRoute>
              <PlacesPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/places/:id" 
          element={
            <ProtectedRoute>
              <PlaceDetailPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/food" 
          element={
            <ProtectedRoute>
              <FoodPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/food/:id" 
          element={
            <ProtectedRoute>
              <FoodDetailPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/calendar" 
          element={
            <ProtectedRoute>
              <CalendarPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/calendar/:id" 
          element={
            <ProtectedRoute>
              <EventDetailPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/startups" 
          element={
            <ProtectedRoute>
              <StartupsPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/startups/:id" 
          element={
            <ProtectedRoute>
              <StartupDetailPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/chatbot" 
          element={
            <ProtectedRoute>
              <ChatBotPage />
            </ProtectedRoute>
          } 
        />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
