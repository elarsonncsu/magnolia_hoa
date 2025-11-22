import { useState } from "react";
import { Sparkles, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type AIAssistantProps = {
  title: string;
  description: string;
  onGenerate: (input: string) => Promise<string>;
  placeholder?: string;
  inputLabel?: string;
  buttonText?: string;
  className?: string;
};

export function AIAssistant({
  title,
  description,
  onGenerate,
  placeholder = "Enter your input...",
  inputLabel = "Input",
  buttonText = "Generate with AI",
  className,
}: AIAssistantProps) {
  const [input, setInput] = useState("");
  const [generatedContent, setGeneratedContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    
    setIsGenerating(true);
    try {
      const result = await onGenerate(input);
      setGeneratedContent(result);
    } catch (error) {
      console.error("AI generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = async () => {
    handleGenerate();
  };

  const handleUse = () => {
    // This will be handled by parent component
    // For now, just copy to clipboard
    navigator.clipboard.writeText(generatedContent);
  };

  return (
    <Card className={cn("border-primary/20", className)}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">{title}</CardTitle>
          <Badge variant="secondary" className="ml-auto text-xs">AI-Powered</Badge>
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">{inputLabel}</label>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholder}
            rows={4}
            disabled={isGenerating}
            data-testid="input-ai-prompt"
          />
        </div>

        <Button
          onClick={handleGenerate}
          disabled={!input.trim() || isGenerating}
          className="w-full"
          data-testid="button-generate-ai"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              {buttonText}
            </>
          )}
        </Button>

        {generatedContent && (
          <div className="space-y-3 pt-2 border-t">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-xs">AI Generated</Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRegenerate}
                disabled={isGenerating}
                data-testid="button-regenerate-ai"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Regenerate
              </Button>
            </div>
            <div className="rounded-lg bg-accent/50 p-4">
              <p className="text-sm whitespace-pre-wrap" data-testid="text-ai-output">
                {generatedContent}
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={handleUse}
              data-testid="button-use-ai-content"
            >
              Copy to Clipboard
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
