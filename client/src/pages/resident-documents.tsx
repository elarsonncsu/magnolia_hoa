import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, HelpCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AIAssistant } from "@/components/ai-assistant";
import { apiRequest } from "@/lib/queryClient";

type Document = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  fileName: string;
  fileUrl: string;
  createdAt: string;
};

export default function ResidentDocuments() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: documents = [], isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
    enabled: !authLoading && isAuthenticated,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const handleExplainRule = async (question: string) => {
    const response = await apiRequest("POST", "/api/ai/explain-rule", { question });
    return response.explanation;
  };

  const groupedDocuments = documents.reduce((acc, doc) => {
    if (!acc[doc.category]) {
      acc[doc.category] = [];
    }
    acc[doc.category].push(doc);
    return acc;
  }, {} as Record<string, Document[]>);

  if (authLoading || isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Documents</h1>
        <p className="text-muted-foreground mt-2">
          Access community documents and bylaws
        </p>
      </div>

      {/* AI Assistant for rule explanations */}
      <AIAssistant
        title="Ask About HOA Rules"
        description="Need clarification on a rule or bylaw? Ask AI for a simple explanation"
        onGenerate={handleExplainRule}
        placeholder="e.g., Can I paint my front door? Are there guest parking restrictions? What are the noise rules?"
        inputLabel="Your Question"
        buttonText="Get Explanation"
      />

      {/* Documents */}
      <div className="space-y-6">
        {documents.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-muted p-4">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <p className="text-muted-foreground">No documents available yet</p>
            </CardContent>
          </Card>
        ) : (
          Object.entries(groupedDocuments).map(([category, docs]) => (
            <div key={category} className="space-y-3">
              <h2 className="text-lg font-semibold capitalize">
                {category.replace("_", " ")}
              </h2>
              <div className="grid gap-3">
                {docs.map((doc) => (
                  <Card key={doc.id} className="hover-elevate" data-testid={`document-card-${doc.id}`}>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{doc.title}</h3>
                        {doc.description && (
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {doc.description}
                          </p>
                        )}
                      </div>
                      <Button variant="ghost" size="sm" data-testid={`button-download-${doc.id}`}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
