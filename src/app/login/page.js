import LoginForm from "@/components/admin/LoginForm";

export const metadata = { title: "Login Admin", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-sky-page p-4">
      <LoginForm />
    </main>
  );
}
