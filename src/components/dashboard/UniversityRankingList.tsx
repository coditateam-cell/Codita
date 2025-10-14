// src/components/dashboard/UniversityRankingList.tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Trophy } from "lucide-react";

type UniversityRank = {
    rank: number;
    university: string;
    user_count: number;
    total_xp: number; // This can be null from the DB
};

export default function UniversityRankingList({ universities }: { universities: UniversityRank[] }) {
    if (!universities || universities.length === 0) {
        return <p className="text-center text-muted-foreground p-12">No university rankings available yet.</p>;
    }
    
    return (
        <div className="divide-y">
            {universities.map((uni) => (
                <div key={uni.university} className="flex items-center p-4 gap-4">
                    <div className="font-bold text-lg w-8 text-center">{uni.rank}</div>
                    <div className="flex-1">
                        <p className="font-semibold">{uni.university}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>{uni.user_count} learners</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 font-semibold text-amber-500">
                        {/* FIX IS HERE: Default to 0 if total_xp is null or undefined */}
                        {(uni.total_xp || 0).toLocaleString()} XP
                        {uni.rank <= 3 && <Trophy className={`h-5 w-5 ${
                            uni.rank === 1 ? 'text-yellow-400' : uni.rank === 2 ? 'text-gray-400' : 'text-yellow-600'
                        }`} />}
                    </div>
                </div>
            ))}
        </div>
    );
}