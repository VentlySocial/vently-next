import { Input } from "@/components/ui/input";
import { UploadButton } from "@/components/upload-button";

export const UploadFlyer = () => (
    <div 
      className="flex h-full flex-col items-center justify-center space-y-4 text-center"
    >
      <div className="flex h-full w-full flex-col items-center justify-center space-y-4 p-6">
        <h2 className="text-3xl font-semibold text-white">Upload flyer</h2>
        <div className="flex flex-col items-center gap-2 lg:gap-4">
          <Input
            id="flyer-upload"
            type="file"
            className="block w-full text-sm text-slate-500
            file:mr-4 file:rounded-md file:border-0
            file:bg-transparent file:px-4 file:py-2
            file:text-sm file:font-semibold
            file:text-white file:border file:border-white/20
            hover:file:bg-white/10 lg:hidden"
          />
          <div className="hidden lg:block">
            <UploadButton className="text-lg">Choose file</UploadButton>
          </div>
          <p className="text-sm text-muted-foreground">
            Recommended aspect ratio: 2:3 for best results
          </p>
        </div>
      </div>
    </div>
  );