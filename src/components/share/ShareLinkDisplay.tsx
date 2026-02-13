import { useState } from "react";
import Button from "../common/Button";

interface ShareLinkDisplayProps {
  shareId: string;
}

export default function ShareLinkDisplay({ shareId }: ShareLinkDisplayProps) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/share/${shareId}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        readOnly
        value={url}
        className="flex-1 rounded-lg border border-border bg-gray-50 px-3 py-2 text-sm text-gray-700"
      />
      <Button variant="outline" size="sm" onClick={handleCopy}>
        {copied ? "Copied!" : "Copy"}
      </Button>
    </div>
  );
}
