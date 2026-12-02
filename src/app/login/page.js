import AuthForm from "@/components/account/AuthForm";

export const metadata = { title: "Sign in — Agrova Farms" };

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
