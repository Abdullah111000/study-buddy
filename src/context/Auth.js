"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { showToast } from "@/lib/global";
import { useRouter } from "next/navigation";

const Auth = createContext();

export const AuthProvider = ({ children }) => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [session, setSession] = useState(null);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const supabase = createClient();

  const fetchProfile = useCallback(async (userId, userMetadata = {}) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (data) {
        setProfile(data);
        return data;
      }

      // If no profile found, create one from metadata
      const newProfile = {
        id: userId,
        full_name: userMetadata.full_name || "Student",
        role: userMetadata.role || "student",
        timezone: userMetadata.timezone || "Asia/Karachi",
      };

      const { data: created } = await supabase
        .from("profiles")
        .upsert(newProfile)
        .select()
        .maybeSingle();

      setProfile(created || newProfile);
      return created || newProfile;
    } catch (err) {
      console.warn("Could not load user profile:", err);
      const fallback = {
        id: userId,
        full_name: userMetadata.full_name || "Student",
        role: userMetadata.role || "student",
        timezone: "Asia/Karachi",
      };
      setProfile(fallback);
      return fallback;
    }
  }, [supabase]);

  // Read initial session and listen to auth changes
  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();

        if (mounted) {
          setSession(currentSession);
          if (currentSession?.user) {
            setUser(currentSession.user);
            await fetchProfile(currentSession.user.id, currentSession.user.user_metadata);
          } else {
            setUser(null);
            setProfile(null);
          }
        }
      } catch (err) {
        console.error("Auth init error:", err);
      } finally {
        if (mounted) setIsAppLoading(false);
      }
    }

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      if (!mounted) return;
      setSession(currentSession);
      if (currentSession?.user) {
        setUser(currentSession.user);
        await fetchProfile(currentSession.user.id, currentSession.user.user_metadata);
      } else {
        setUser(null);
        setProfile(null);
      }
      setIsAppLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [supabase, fetchProfile]);

  // Sign In with email & password
  const handleLogin = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) throw error;
    setUser(data.user);
    setSession(data.session);
    await fetchProfile(data.user.id, data.user.user_metadata);
    return data;
  };

  // Sign Up with email, password, full name, role (student/admin)
  const handleRegister = async ({ email, password, fullName, role = "student", timezone = "Asia/Karachi" }) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role,
          timezone,
        },
      },
    });

    if (error) throw error;

    if (data?.user) {
      setUser(data.user);
      // Attempt to immediately create profile row
      try {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: fullName.trim(),
          role,
          timezone,
        });
      } catch (pErr) {
        console.warn("Auto profile upsert notice:", pErr);
      }
      await fetchProfile(data.user.id, { full_name: fullName, role, timezone });
    }

    return data;
  };

  // Sign Out
  const handleLogout = async (redirectTo = "/") => {
    setIsLoggingOut(true);
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("Sign out notice:", err);
    } finally {
      setUser(null);
      setProfile(null);
      setSession(null);
      showToast("Signed out successfully", "success");
      setIsLoggingOut(false);
      if (redirectTo) {
        router.replace(redirectTo);
      }
    }
  };

  // Reset password
  const handleResetPassword = async (email) => {
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/auth/reset-password`
        : undefined;

    const { data, error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo }
    );
    if (error) throw error;
    return data;
  };

  // Update password
  const handleUpdatePassword = async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
    return data;
  };

  const refreshProfile = async () => {
    if (user?.id) {
      await fetchProfile(user.id, user.user_metadata);
    }
  };

  // Merged user object with profile fields for backward compatibility
  const userPayload = user
    ? {
        ...user,
        fullName: profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0],
        email: user.email,
        role: profile?.role || user.user_metadata?.role || "student",
        timezone: profile?.timezone || "Asia/Karachi",
        photoURL: profile?.avatar_url || null,
        avatar_url: profile?.avatar_url || null,
      }
    : null;

  return (
    <Auth.Provider
      value={{
        isAuth: Boolean(user),
        user: userPayload,
        profile,
        session,
        isAppLoading,
        isLoggingOut,
        isAdmin: (userPayload?.role === "admin"),
        handleLogin,
        handleRegister,
        handleLogout,
        handleResetPassword,
        handleUpdatePassword,
        refreshProfile,
        readProfile: refreshProfile,
        isSupabaseConfigured: isSupabaseConfigured(),
      }}
    >
      {children}
    </Auth.Provider>
  );
};

export default AuthProvider;
export const useAuthContext = () => useContext(Auth);
