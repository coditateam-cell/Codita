// src/components/dashboard/UserRankingList.tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy } from "lucide-react";

type UserRank = {
    rank: number;
    username: string;
    avatar_url: string;
    xp: number;
};

export default function UserRankingList({ users }: { users: UserRank[] }) {
    if (!users || users.length === 0) {
        return <p className="text-center text-muted-foreground p-12">No rankings available yet. Keep learning!</p>;
    }

    return (
        <div className="divide-y">
            {users.map((user, index) => (
                <div key={user.username || index} className="flex items-center p-4 gap-4">
                    <div className="font-bold text-lg w-8 text-center">{user.rank}</div>
                    <Avatar>
                        <AvatarImage src={user.avatar_url} />
                        <AvatarFallback>{user.username?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <p className="font-semibold">{user.username}</p>
                    </div>
                    <div className="flex items-center gap-2 font-semibold text-amber-500">
                        {user.xp} XP
                        {user.rank <= 3 && <Trophy className={`h-5 w-5 ${
                            user.rank === 1 ? 'text-yellow-400' : user.rank === 2 ? 'text-gray-400' : 'text-yellow-600'
                        }`} />}
                    </div>
                </div>
            ))}
        </div>
    );
}