"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  getNameError,
  getPasswordError,
  showToast,
} from "@/lib/global";
import {
  Eye,
  EyeOff,
  User,
  KeyRound,
  GraduationCap,
  ShieldCheck,
  Check,
  AlertCircle,
} from "lucide-react";
import { useAuthContext } from "@/context/Auth";
import { updateProfile } from "@/services/profiles";
import PasswordStrengthMeter from "@/components/auth/PasswordStrengthMeter";
import { cn } from "@/lib/utils";

export default function AccountPage() {
  const { user, isAdmin, handleUpdatePassword, refreshProfile } = useAuthContext();
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordTouched, setPasswordTouched] = useState({});
  const [passwordSubmitted, setPasswordSubmitted] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    if (user?.fullName) {
      setFullName(user.fullName);
    }
  }, [user]);

  const nameError = getNameError(fullName);
  const showNameError = nameTouched && Boolean(nameError);

  const passwordError = getPasswordError(newPassword);
  const confirmError =
    confirmPassword && confirmPassword !== newPassword
      ? "Passwords do not match."
      : !confirmPassword
      ? "Please confirm your new password."
      : "";

  const showPasswordError =
    (passwordTouched.newPassword || passwordSubmitted) && Boolean(passwordError);
  const showConfirmError =
    (passwordTouched.confirmPassword || passwordSubmitted) &&
    Boolean(confirmError);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setNameTouched(true);

    if (nameError) {
      return showToast(nameError, "error");
    }

    setIsUpdatingProfile(true);
    try {
      await updateProfile({ full_name: fullName.trim() });
      await refreshProfile();
      showToast("Profile updated successfully.", "success");
    } catch (err) {
      showToast(err.message || "Failed to update profile", "error");
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordSubmitted(true);

    if (passwordError) return showToast(passwordError, "error");
    if (confirmError) return showToast(confirmError, "error");

    setIsChangingPassword(true);
    try {
      await handleUpdatePassword(newPassword);
      showToast("Password changed successfully.", "success");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordTouched({});
      setPasswordSubmitted(false);
    } catch (err) {
      showToast(err.message || "Failed to change password", "error");
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-4 max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
          <User className="size-7 text-primary" />
          <span>Account Profile & Security</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Manage your account details and login credentials
        </p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2 rounded-xl mb-4">
          <TabsTrigger value="profile" className="rounded-lg text-xs font-semibold">
            Profile Details
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg text-xs font-semibold">
            Security & Password
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card className="border border-border/80 shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">
                {isAdmin ? "Administrator Profile" : "Student Profile"}
              </CardTitle>
              <CardDescription className="text-xs">
                Your name and assigned role in the portal
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Full Name
                  </Label>
                  <Input
                    type="text"
                    aria-invalid={showNameError}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setNameTouched(true);
                    }}
                    onBlur={() => setNameTouched(true)}
                    placeholder="Enter your full name"
                    className={cn(
                      "h-11 rounded-xl bg-background text-sm",
                      showNameError
                        ? "border-rose-500 focus-visible:ring-rose-500/30"
                        : "border-border"
                    )}
                  />
                  {showNameError && (
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      <AlertCircle className="size-3.5 shrink-0" />
                      <span>{nameError}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Email Address
                  </Label>
                  <Input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="h-11 rounded-xl bg-muted/50 border-border text-sm text-muted-foreground cursor-not-allowed"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Your registered email address is verified and cannot be changed here.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl border border-border bg-muted/20 space-y-1">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      Account Role
                    </p>
                    <p className="text-sm font-bold capitalize text-primary flex items-center gap-1.5">
                      {isAdmin ? (
                        <ShieldCheck className="size-4 text-amber-500" />
                      ) : (
                        <GraduationCap className="size-4" />
                      )}
                      <span>{user?.role || "student"}</span>
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-border bg-muted/20 space-y-1">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      Active Timezone
                    </p>
                    <p className="text-sm font-bold text-foreground">
                      {user?.timezone || "Asia/Karachi"}
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button
                    type="submit"
                    disabled={isUpdatingProfile}
                    className="rounded-xl h-10 px-5 text-xs font-semibold gap-1.5 shadow-sm"
                  >
                    {isUpdatingProfile ? <Spinner /> : <Check className="size-4" />}
                    <span>Save Changes</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <Card className="border border-border/80 shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">Update Password</CardTitle>
              <CardDescription className="text-xs">
                Use a strong password to keep your account secure
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    New Password
                  </Label>
                  <div className="relative">
                    <Input
                      type={showNewPassword ? "text" : "password"}
                      aria-invalid={showPasswordError}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setPasswordTouched((t) => ({ ...t, newPassword: true }));
                      }}
                      onBlur={() =>
                        setPasswordTouched((t) => ({ ...t, newPassword: true }))
                      }
                      placeholder="Create a strong password"
                      className={cn(
                        "h-11 pl-4 pr-10 rounded-xl bg-background text-sm",
                        showPasswordError
                          ? "border-rose-500 focus-visible:ring-rose-500/30"
                          : "border-border"
                      )}
                    />
                    <button
                      type="button"
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <PasswordStrengthMeter password={newPassword} />
                  {showPasswordError && (
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      <AlertCircle className="size-3.5 shrink-0" />
                      <span>{passwordError}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Confirm New Password
                  </Label>
                  <Input
                    type={showNewPassword ? "text" : "password"}
                    aria-invalid={showConfirmError}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setPasswordTouched((t) => ({
                        ...t,
                        confirmPassword: true,
                      }));
                    }}
                    onBlur={() =>
                      setPasswordTouched((t) => ({
                        ...t,
                        confirmPassword: true,
                      }))
                    }
                    placeholder="Repeat new password"
                    className={cn(
                      "h-11 rounded-xl bg-background text-sm",
                      showConfirmError
                        ? "border-rose-500 focus-visible:ring-rose-500/30"
                        : "border-border"
                    )}
                  />
                  {showConfirmError && (
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      <AlertCircle className="size-3.5 shrink-0" />
                      <span>{confirmError}</span>
                    </p>
                  )}
                </div>

                <div className="pt-4 flex justify-end">
                  <Button
                    type="submit"
                    disabled={isChangingPassword}
                    className="rounded-xl h-10 px-5 text-xs font-semibold gap-1.5 shadow-sm"
                  >
                    {isChangingPassword ? <Spinner /> : <KeyRound className="size-4" />}
                    <span>Update Password</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
