// src/app/(app)/admin/users/page.tsx
import { createServer } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tables } from "@/types/supabase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default async function AdminUsersPage() {
  const supabase = await createServer();
  
  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("id, username, full_name, email, avatar_url, role, xp")
    .order("username");

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Management</CardTitle>
        <CardDescription>
          A list of all users who have signed up.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {profiles && profiles.map((profile: Tables<'profiles'>) => (
            <li
              key={profile.id}
              className="flex items-center justify-between py-3"
            >
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarImage src={profile.avatar_url} />
                  <AvatarFallback>
                    {profile.username?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">
                    {profile.username}{" "}
                    {profile.role === "admin" && (
                      <span className="text-xs text-primary font-bold ml-2">
                        (Admin)
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {profile.email}
                  </p>
                </div>
              </div>
              <span className="font-bold text-lg">{profile.xp || 0} XP</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}