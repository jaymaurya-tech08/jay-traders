
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import AuthLayout from "../../components/auth/AuthLayout";

function VerifyEmail() {
  const { uid, token } = useParams();
  const [message, setMessage] = useState("Verifying your email...");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;

    async function verify() {
      try {
        const response = await api.post("auth/verify-email/", {
          uid,
          token,
        });

        if (active) {
          setMessage(response.data.message);
          setSuccess(true);
        }
      } catch (err) {
        if (active) {
          setMessage(
            err.response?.data?.message ||
            "Email verification failed. The link may be invalid or expired."
          );
        }
      }
    }

    verify();

    return () => {
      active = false;
    };
  }, [uid, token]);

  return (
    <AuthLayout
      title="Email Verification"
      subtitle="Your JAY TRADERS account verification status."
    >
      <div className="text-center">
        <p className={`rounded-lg p-4 text-sm ${success ? "bg-green-50 text-green-700" : "bg-ivory text-text-secondary"}`}>
          {message}
        </p>

        <Link
          to="/login"
          className="mt-6 inline-block font-semibold text-accent hover:underline"
        >
          Continue to Login
        </Link>
      </div>
    </AuthLayout>
  );
}

export default VerifyEmail;
