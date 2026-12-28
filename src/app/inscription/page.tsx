import { AuthForm } from "@/components/AuthForm";
import { Navbar } from "@/components/Navbar";

export default function SignupPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-apple-light-50 dark:bg-apple-dark-950">
        <AuthForm mode="signup" />
      </main>
    </>
  );
}
