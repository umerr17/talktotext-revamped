import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Camera, Save, User, AlertTriangle, Trash2, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { getUserProfile, updateUserProfile, uploadAvatar, UserProfile as UserProfileData, deleteAccount } from "@/lib/api"
import { Skeleton } from "@/components/ui/skeleton"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { useNavigate } from "react-router-dom"

export function ProfileForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [formData, setFormData] = useState<Partial<UserProfileData>>({});
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await getUserProfile();
        setFormData(profile);
      } catch (error) {
        toast({
          title: "Error",
          description: "Could not load your profile.",
          variant: "destructive",
        });
      } finally {
        setIsFetching(false);
      }
    };
    fetchProfile();
  }, [toast]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarPreview(URL.createObjectURL(file));
    setIsLoading(true);

    try {
        const updatedProfile = await uploadAvatar(file);
        setFormData(updatedProfile);
        toast({ title: "Success!", description: "Profile picture updated." });
    } catch (error) {
        toast({ title: "Error", description: "Failed to upload picture.", variant: "destructive" });
        setAvatarPreview(null); // Revert preview on error
    } finally {
        setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
        const updatedProfile = await updateUserProfile({
            first_name: formData.first_name,
            last_name: formData.last_name,
            company: formData.company,
            job_title: formData.job_title,
        });
        setFormData(updatedProfile);
        toast({
            title: "Success!",
            description: "Your profile has been updated.",
        });
    } catch (error) {
        toast({
            title: "Error",
            description: "Failed to update profile. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof Omit<UserProfileData, 'id' | 'username' | 'avatar_url'>, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

    const handleDeleteAccount = async () => {
        setIsLoading(true);
        try {
            await deleteAccount();
            toast({
                title: "Account Deleted",
                description: "Your account and all data have been permanently deleted.",
            });
            localStorage.removeItem("token");
            navigate("/");
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to delete your account. Please try again.",
                variant: "destructive",
            });
            setIsLoading(false);
        }
    };

  const getInitials = () => {
      const firstNameInitial = formData.first_name?.[0] || '';
      const lastNameInitial = formData.last_name?.[0] || '';
      return `${firstNameInitial}${lastNameInitial}`.toUpperCase() || <User className="size-7" />;
  }

  if (isFetching) {
      return (
          <div className="space-y-5">
              <Card className="gap-0 py-0">
                <div className="flex items-center gap-4 p-6">
                  <Skeleton className="size-20 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-4 w-56" />
                  </div>
                </div>
              </Card>
              <Card>
                <CardHeader>
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="mt-1 h-4 w-64" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-11 w-full" />
                  <Skeleton className="h-11 w-full" />
                  <Skeleton className="h-11 w-full" />
                </CardContent>
              </Card>
          </div>
      )
  }

  return (
    <div className="space-y-5">
      <Card className="gap-0 overflow-hidden py-0">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <Avatar className="size-20 ring-1 ring-border">
                <AvatarImage src={avatarPreview || formData.avatar_url} alt="Profile" />
                <AvatarFallback className="bg-accent text-lg font-semibold">
                    {getInitials()}
                </AvatarFallback>
              </Avatar>
              <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" className="hidden" />
              <span className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-[var(--shadow-soft)]">
                <Camera className="size-3.5" />
              </span>
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold tracking-[-0.03em] sm:text-2xl">
                {formData.first_name || 'Your'} {formData.last_name || 'Name'}
              </h2>
              <p className="mt-0.5 truncate text-[14px] text-muted-foreground">{formData.username}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start sm:self-auto"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <Camera />}
            Change photo
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-[16px]">Personal information</CardTitle>
          <CardDescription>Update the details shown across your workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  value={formData.first_name || ""}
                  onChange={(e) => handleInputChange("first_name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  value={formData.last_name || ""}
                  onChange={(e) => handleInputChange("last_name", e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  value={formData.company || ""}
                  onChange={(e) => handleInputChange("company", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job title</Label>
                <Input
                  id="jobTitle"
                  value={formData.job_title || ""}
                  onChange={(e) => handleInputChange("job_title", e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end border-t pt-5">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin" /> : <Save />}
                {isLoading ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Danger Zone Card */}
      <Card className="border-destructive/30 bg-destructive/[0.03]">
          <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[16px] text-destructive">
                  <AlertTriangle className="size-4" />
                  Delete account
              </CardTitle>
              <CardDescription>
                  This action is permanent and cannot be undone.
              </CardDescription>
          </CardHeader>
          <CardContent>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                      <h5 className="text-[14px] font-semibold">Permanently delete your account</h5>
                      <p className="mt-0.5 max-w-md text-[13px] leading-relaxed text-muted-foreground">
                          Your recordings, transcripts, and notes will be removed and cannot be recovered.
                      </p>
                  </div>
                  <AlertDialog>
                      <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" disabled={isLoading} className="shrink-0 self-start sm:self-auto">
                              <Trash2 className="size-4" />
                              Delete account
                          </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete your
                                  account and remove all your data from our servers.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                  onClick={handleDeleteAccount}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                  Yes, delete my account
                              </AlertDialogAction>
                          </AlertDialogFooter>
                      </AlertDialogContent>
                  </AlertDialog>
              </div>
          </CardContent>
      </Card>
    </div>
  )
}
