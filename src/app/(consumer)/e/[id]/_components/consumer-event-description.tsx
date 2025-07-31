import { SemiRtf } from "@/components/semi-rtf";
import { Card, CardContent } from "@/components/ui/card";

export function ConsumerEventDescription({ description }: { description: string }) {
    return (
        <Card className="bg-neutral-900 border-neutral-800 rounded-3xl p-0 pt-2">
          <CardContent className="p-6">
            <h2 className="text-2xl font-semibold text-white mb-6">Description</h2>
            
            <div className="prose prose-lg text-neutral-400 max-w-none">
              <SemiRtf value={description} />
            </div>
          </CardContent>
        </Card>
    )
}