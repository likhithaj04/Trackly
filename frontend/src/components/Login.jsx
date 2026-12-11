import { useState } from "react";
import cat2 from "../assets/cat2.webm";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./Auth/AuthContext";
import { toast } from "react-toastify";

const formSchema = z.object({
  uname: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(3, { message: "Name must have at least 3 characters" })
    .max(250, { message: "Maximum characters exceeded" }),

  password: z
    .string({ required_error: "Password is required" })
    .trim()
    .min(8, { message: "Minimum 8 characters required" })
    .max(25, { message: "Maximum 25 characters only" }),
});

export default function Login({ onToggle }) {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
  });

  async function onsubmit(data) {
    if (loading) return;
    setLoading(true);

    try {
      const res = await api.post("/login", data);
      login(res.data.user);
      toast.success("Logged in successfully");
      navigate("/app/addjob");
    } catch (err) {
      console.error(err);
      toast.error(
        "Login failed: " + (err.response?.data?.message || "Server error")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
  
    <div
      className="
        w-full max-w-sm sm:max-w-md md:max-w-3xl mx-auto
        p-4 sm:p-6
        flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8
        border border-rose2 rounded-xl bg-periwinkle2
        ring-2 ring-periwinkle shadow-xl shadow-dusty
      "
    >
      <form
        className="w-full md:flex-1 flex flex-col gap-5 md:gap-8"
        onSubmit={handleSubmit(onsubmit)}
        noValidate
      >
        <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
          <label
            htmlFor="uname"
            className="sm:w-24 sm:pt-1 text-rose-950 font-medium text-base md:text-xl"
          >
            Username
          </label>

          <div className="flex-1 min-w-0">
            <input
              id="uname"
              type="text"
              autoComplete="username"
              {...register("uname")}
              placeholder="Enter email or username..."
              className="w-full border border-periwinkle bg-white/70 px-3 py-1.5 rounded"
            />
            {errors.uname && (
              <p className="mt-1 text-red-700 text-sm" role="alert">
                {errors.uname.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
          <label
            htmlFor="password"
            className="sm:w-24 sm:pt-1 text-rose-950 font-medium text-base md:text-xl"
          >
            Password
          </label>

          <div className="flex-1 min-w-0">
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password..."
              {...register("password")}
              className="w-full border border-periwinkle bg-white/70 px-3 py-1.5 rounded"
            />
            {errors.password && (
              <p className="mt-1 text-red-700 text-sm" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex sm:pl-27">
          <button
            type="submit"
            disabled={loading}
            className={`w-full sm:w-auto border rounded bg-rose border-blackcream text-major2 shadow-xs shadow-rose py-2 px-6 transition
              ${
                loading
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer hover:bg-amber-900 hover:ring-accent1 md:hover:scale-110 md:font-bold"
              }`}
          >
            {loading ? "Logging in..." : "LogIn"}
          </button>
        </div>

        <p className="text-blackcream font-medium text-sm sm:text-base">
          Don't have an account?
          <button
            type="button"
            onClick={onToggle}
            className="cursor-pointer font-bold text-lavender2 ml-1 md:hover:scale-110 inline-block transition"
          >
            SignIn
          </button>
        </p>
      </form>

      <div className="shrink-0 flex justify-center">
        <video
          src={cat2}
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="w-28 h-28 sm:w-36 sm:h-36 md:w-72 md:h-72 lg:w-80 lg:h-80 object-contain"
        />
      </div>
    </div>
  );
}