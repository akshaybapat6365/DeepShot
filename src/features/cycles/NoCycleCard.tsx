import { Plus, Repeat } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function NoCycleCard({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <Card className="max-w-md w-full bg-white/5 border-white/10">
        <CardHeader className="text-center">
          <div className="size-16 rounded-2xl bg-white/5 mx-auto grid place-items-center mb-4 border border-white/10">
            <Repeat className="size-8 text-primary" />
          </div>
          <CardTitle className="text-white">No Active Cycle</CardTitle>
          <CardDescription className="text-white/70">
            Set your schedule to start tracking.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div>
            <Button
              className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={onCreate}
            >
              <Plus className="size-4" />
              Create Cycle
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
