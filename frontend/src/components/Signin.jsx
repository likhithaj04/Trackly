import { useState } from "react";
import cat from "../assets/cat.webm";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import api from "../utils/api";
import { useAuth } from "./Auth/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const formSchema = z.object({
  uname: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(3, { message: "Name must have at least 3 characters" })
    .max(250, { message: "Maximum characters exceeded" }),

  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .email({ message: "Invalid email address" })
    .max(255)
    .transform((val) => val.toLowerCase()),

  password: z
    .string({ required_error: "Password is required" })
    .trim()
    .min(8, { message: "Minimum 8 characters required" })
    .max(25, { message: "Maximum 25 characters only" }),
});

const inputClass =
  "w-full border border-blackcream bg-white/70 px-3 py-1.5 rounded";
const labelClass =
  "sm:w-24 sm:pt-1 text-rose font-medium text-base md:text-xl";
const errorClass = "mt-1 text-red-700 text-sm";

export default function Signin({ onToggle }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(formSchema) });

  async function onsubmit(data) {
    if (loading) return;
    setLoading(true);

    try {
      const res = await api.post("/adduser", data);
      login(res.data.user);
      toast.success("Account created");
      navigate("/app/addjob");
    } catch (err) {
      console.error(err);
      toast.error(
        "Sign up failed: " + (err.response?.data?.message || "Server error")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
   
    <div
      className="
        w-full max-w-sm sm:max-w-md md:max-w-4xl mx-auto
        p-4 sm:p-6
        flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8
        border border-red rounded-xl bg-rose2
        ring-periwinkle shadow-xl shadow-dusty
      "
    >
      <form
        className="w-full md:flex-1 flex flex-col gap-4 md:gap-7"
        onSubmit={handleSubmit(onsubmit)}
        noValidate
      >
        <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
          <label htmlFor="uname" className={labelClass}>
            Username
          </label>
          <div className="flex-1 min-w-0">
            <input
              id="uname"
              type="text"
              autoComplete="username"
              className={inputClass}
              {...register("uname")}
            />
            {errors.uname && (
              <p className={errorClass} role="alert">
                {errors.uname.message}
              </p>
            )}
          </div>
        </div>

=        <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <div className="flex-1 min-w-0">
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={inputClass}
              {...register("email")}
            />
            {errors.email && (
              <p className={errorClass} role="alert">
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <div className="flex-1 min-w-0">
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              {...register("password")}
            />
            {errors.password && (
              <p className={errorClass} role="alert">
                {errors.password.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex sm:pl-27">
          <button
            type="submit"
            name="btn-signup"
            disabled={loading}
            className={`w-full sm:w-auto border rounded bg-primary border-blackcream text-blackcream shadow-xs shadow-rose py-2 px-6 transition
              ${
                loading
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer hover:bg-major2 hover:ring-accent1 md:hover:scale-110 md:font-bold"
              }`}
          >
            {loading ? "Signing in..." : "SignIn"}
          </button>
        </div>

        <p className="text-blackcream font-medium text-sm sm:text-base">
          Already have an account?
          <button
            type="button"
            onClick={onToggle}
            className="cursor-pointer font-bold text-rose-400 ml-1 md:hover:scale-110 inline-block transition"
          >
            LogIn
          </button>
        </p>
      </form>

      <div className="shrink-0 flex justify-center">
        <video
          src={cat}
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