
import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";

// Lazy-loaded pages
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Books = lazy(() => import("./pages/Books"));
const AddBook = lazy(() => import("./pages/AddBook"));
const BookDetails = lazy(() => import("./pages/BookDetails"));
const EditBook = lazy(() => import("./pages/EditBook"));
const Categories = lazy(() => import("./pages/Categories"));
const ReadingSessions = lazy(() => import("./pages/ReadingSessions"));
const ReadingGoal = lazy(() => import("./pages/ReadingGoal"));
const Profile = lazy(() => import("./pages/Profile"));

function PageLoader() {
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "12px",
        color: "#64748b",
      }}
    >
      <div
        style={{
          width: "32px",
          height: "32px",
          border: "4px solid #e0e7ff",
          borderTopColor: "#4f46e5",
          borderRadius: "50%",
          animation: "page-spin 0.8s linear infinite",
        }}
      />
      <p>Loading page...</p>

      <style>
        {`
          @keyframes page-spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}
      </style>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/books" element={<Books />} />
                <Route path="/books/add" element={<AddBook />} />
                <Route path="/books/:id" element={<BookDetails />} />
                <Route path="/books/:id/edit" element={<EditBook />} />
                <Route path="/categories" element={<Categories />} />
                <Route
                  path="/reading-sessions"
                  element={<ReadingSessions />}
                />
                <Route path="/reading-goal" element={<ReadingGoal />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
            </Route>

            <Route
              path="/"
              element={<Navigate to="/dashboard" replace />}
            />

            <Route
              path="*"
              element={<Navigate to="/dashboard" replace />}
            />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
