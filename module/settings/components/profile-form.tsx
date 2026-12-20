"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { GitHubIcon } from "@/components/ui/github-icon";
import { ErrorState } from "@/module/dashboard/components/states";
import { useProfile, type Profile } from "../hooks/use-profile";

function ProfileFields({ profile }: { profile: Profile }) {
  const { updateProfile, isUpdating } = useProfile();
  const [name, setName] = useState(profile.name ?? "");
  const [email, setEmail] = useState(profile.email ?? "");
  const dirty = name !== (profile.name ?? "") || email !== (profile.email ?? "");

  return (
    <form
      className="divide-y rounded-lg border bg-card"
      onSubmit={(e) => {
        e.preventDefault();
        updateProfile({ name: name.trim(), email: email.trim() });
      }}
    >
      <div className="flex items-center gap-4 px-5 py-4">
        <Avatar className="size-12 rounded-md border">
          <AvatarImage src={profile.image ?? undefined} alt="" />
          <AvatarFallback className="rounded-md font-mono">{profile.name?.[0] ?? "?"}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 space-y-0.5">
          <p className="truncate font-medium">{profile.name}</p>
          <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <GitHubIcon className="size-3.5" /> Signed in with GitHub
          </p>
        </div>
      </div>
      <div className="grid gap-5 px-5 py-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="profile-name">Name</Label>
          <Input id="profile-name" autoComplete="name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-email">Email</Label>
          <Input id="profile-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-3">
        <p className="font-mono text-[11px] text-muted-foreground">
          member since {new Date(profile.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
        </p>
        <Button type="submit" size="sm" disabled={!dirty || isUpdating}>
          {isUpdating ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

export function ProfileForm() {
  const { profile, isLoading, error, refetch } = useProfile();
  if (isLoading) return <Skeleton className="h-64 w-full max-w-2xl" />;
  if (error || !profile) {
    return <ErrorState title="Couldn't load your profile" error={error} onRetry={() => refetch()} />;
  }
  return (
    <div className="max-w-2xl">
      <ProfileFields key={profile.id + profile.name + profile.email} profile={profile} />
    </div>
  );
}
