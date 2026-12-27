import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../../components/auth/AuthCard";
import { Button } from "../../components/ui";

export default function ResetPasswordSuccess() {
  const navigate = useNavigate();
  const [seconds, setSeconds] = useState(5);

  useEffect(() => {
    const countdown = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(countdown);
          navigate("/admin-login", { replace: true });
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(countdown);
  }, [navigate]);

  return (
    <AuthCard
      title="Password reset"
      description="Your password has been updated successfully."
    >
      <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-green-50 text-green-700">
        <CheckCircle2 className="size-9" aria-hidden="true" />
      </div>
      <p className="mb-5 text-center text-sm text-gray-600" aria-live="polite">
        Redirecting to login in {seconds} second{seconds === 1 ? "" : "s"}.
      </p>
      <Button asChild className="h-11 w-full bg-[#064e47] text-white hover:bg-[#053f39]">
        <Link to="/admin-login">Go to login</Link>
      </Button>
    </AuthCard>
  );
}
