import ProtectedRoute from "@/components/ProtectedRoute";

export const metadata = {
  title: "Auth — Study Buddy",
  description: "Sign in or create your Study Buddy account to start managing your academic deadlines.",
};

export default function AuthLayout({ children }) {
  return (
    <ProtectedRoute>
      {children}
    </ProtectedRoute>
  );
}
