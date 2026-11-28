import { useMutation } from "@tanstack/react-query";
import useAuthStore from "@/store/AuthStore";
import {
  forgotPassword,
  login,
  logout,
  register,
  resendCode,
  resetPassword,
  verifyEmail,
} from "@/services/auth";

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: login,
    onSuccess: (tokens) => setSession(tokens),
  });
}

export function useLogout() {
  const clearSession = useAuthStore((s) => s.clearSession);
  return useMutation({
    mutationFn: () => {
      const refreshToken = useAuthStore.getState().refreshToken;
      return refreshToken ? logout({ refreshToken }) : null;
    },
    onSettled: () => clearSession(),
  });
}

export function useRegister() {
  return useMutation({ mutationFn: register });
}

export function useVerifyEmail() {
  return useMutation({ mutationFn: verifyEmail });
}

export function useResendCode() {
  return useMutation({ mutationFn: resendCode });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: forgotPassword });
}

export function useResetPassword() {
  return useMutation({ mutationFn: resetPassword });
}
