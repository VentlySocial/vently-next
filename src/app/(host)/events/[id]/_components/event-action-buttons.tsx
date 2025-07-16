"use client"

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function EventActionButtons({isDraft, showSaveButton, showPublishButton, onSave, onPublish}: {isDraft: boolean, showSaveButton: boolean, showPublishButton: boolean, onSave?: () => void, onPublish?: () => void}) {
    return (
      <div className="h-9 relative shrink-0">
        <div className="box-border content-stretch flex flex-row gap-4 h-9 items-center justify-start p-0 relative">
          {isDraft && (
            <Badge
              variant="outline"
              className="bg-purple-800 text-white"
            >
              DRAFT
            </Badge>
          )}
          
          
          {showSaveButton && <Button
            variant="outline"
            size="sm"
            onClick={onSave}
            className="bg-neutral-800 border-neutral-600 text-neutral-50 hover:bg-neutral-700"
          >
            Save
          </Button>}
          {showPublishButton && <Button
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-neutral-50"
            onClick={onPublish}
          >
            Publish
          </Button>}
        </div>
      </div>
    );
  }