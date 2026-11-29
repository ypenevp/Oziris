import { createBrowserRouter } from "react-router";
import AppLayout from "@/components/AppLayout";
import RequireProfile from "@/components/RequireProfile";
import AuthLayout from "@/components/auth/AuthLayout";
import GuestOnly from "@/components/auth/GuestOnly";
import RequireAuth from "@/components/auth/RequireAuth";
import LandingPage from "@/pages/LandingPage";
import HomePage from "@/pages/HomePage";
import LegalPage from "@/pages/LegalPage";
import NotFoundPage from "@/pages/NotFoundPage";
import CalculatorPage from "@/pages/app/CalculatorPage";
import CalendarPage from "@/pages/app/CalendarPage";
import ProfilePage from "@/pages/app/ProfilePage";
import ReviewPage from "@/pages/app/ReviewPage";
import QuestionsPage from "@/pages/app/QuestionsPage";
import ResultDetailPage from "@/pages/app/ResultDetailPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import VerifyEmailPage from "@/pages/auth/VerifyEmailPage";
import WelcomePage from "@/pages/auth/WelcomePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: "questions", element: <QuestionsPage /> },
          {
            element: <RequireProfile />,
            children: [
              { path: "home", element: <HomePage /> },
              { path: "results/:id", element: <ResultDetailPage /> },
              { path: "calendar", element: <CalendarPage /> },
              { path: "calculator", element: <CalculatorPage /> },
              { path: "profile", element: <ProfilePage /> },
              { path: "admin/review", element: <ReviewPage /> },
            ],
          },
        ],
      },
      {
        element: <GuestOnly />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: "login", element: <LoginPage /> },
              { path: "register", element: <RegisterPage /> },
              { path: "verify-email", element: <VerifyEmailPage /> },
              { path: "forgot-password", element: <ForgotPasswordPage /> },
              { path: "reset-password", element: <ResetPasswordPage /> },
              { path: "welcome", element: <WelcomePage /> },
            ],
          },
        ],
      },
      { path: "privacy", element: <LegalPage titleKey="legal.privacyTitle" /> },
      { path: "terms", element: <LegalPage titleKey="legal.termsTitle" /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
