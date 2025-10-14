// src/components/dashboard/UserRankCard.tsx
import { Card, CardContent } from "@/components/ui/card";
import { Globe, University, Trophy } from "lucide-react";

type RankDetails = {
    global_rank: number;
    university_rank: number;
    xp: number;
};

export default function UserRankCard({ rankDetails }: { rankDetails: RankDetails }) {
    return (
        <Card className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground">
            <CardContent className="p-6 grid grid-cols-3 divide-x divide-primary-foreground/20">
                <div className="flex flex-col items-center gap-1 text-center">
                    <University className="h-6 w-6" />
                    <span className="text-2xl font-bold">#{rankDetails.university_rank || '--'}</span>
                    <span className="text-xs font-light">University Rank</span>
                </div>
                <div className="flex flex-col items-center gap-1 text-center">
                    <Globe className="h-6 w-6" />
                    <span className="text-2xl font-bold">#{rankDetails.global_rank || '--'}</span>
                    <span className="text-xs font-light">Global Rank</span>
                </div>
                <div className="flex flex-col items-center gap-1 text-center">
                    <Trophy className="h-6 w-6" />
                    <span className="text-2xl font-bold">{rankDetails.xp || 0}</span>
                    <span className="text-xs font-light">Total XP</span>
                </div>
            </CardContent>
        </Card>
    );
}