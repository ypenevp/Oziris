import { createBrowserRouter } from "react-router";
import AppLayout from "@/components/AppLayout";
import AuthLayout from "@/components/auth/AuthLayout";
import GuestOnly from "@/components/auth/GuestOnly";
import RequireAuth from "@/components/auth/RequireAuth";
import HomePage from "@/pages/HomePage";
import ProfilePage from "@/pages/ProfilePage";
import LegalPage from "@/pages/LegalPage";
import NotFoundPage from "@/pages/NotFoundPage";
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
      {
        element: <RequireAuth />,
        children: [
          { index: true, element: <HomePage /> },
          { path: "profile", element: <ProfilePage /> },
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
