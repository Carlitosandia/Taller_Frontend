import { ShoppingBag } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t mt-auto">
      <div className="container mx-auto px-4 py-6 flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4" />
          <span>Amazon Lite — Proyecto educativo</span>
        </div>
        <p>Taller Serverless · AWS Lambda + DynamoDB</p>
      </div>
    </footer>
  );
}
