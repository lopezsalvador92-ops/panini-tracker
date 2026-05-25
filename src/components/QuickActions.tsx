"use client";

import { BulkAddSheet } from "@/components/BulkAddSheet";
import { ShareDialog } from "@/components/ShareDialog";
import { Button } from "@/components/ui/button";

export function QuickActions() {
  return (
    <div className="flex flex-wrap gap-2">
      <ShareDialog trigger={<Button variant="primary">Share lists</Button>} />
      <BulkAddSheet trigger={<Button variant="gold">Add a pack</Button>} />
    </div>
  );
}
