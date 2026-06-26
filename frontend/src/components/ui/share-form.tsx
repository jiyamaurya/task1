"use client";

import { useState } from "react";
import { Copy, Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface ShareFormProps {
  formId: string;
}

export function ShareForm({ formId }: ShareFormProps) {
  const [copied, setCopied] = useState(false);
  
  const shareUrl = `${window.location.origin}/forms/${formId}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Copy failed");
    }
  };

  return (
    <Button variant="outline" size="sm" className="gap-2" onClick={copyToClipboard}>
      <Share2 className="h-4 w-4" />
      {copied ? "Copied!" : "Share"}
    </Button>
  );
}