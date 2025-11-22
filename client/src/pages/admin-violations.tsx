import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { StatusBadge } from "@/components/status-badge";
import { FileUpload } from "@/components/file-upload";
import { AIAssistant } from "@/components/ai-assistant";
import { Plus, Loader2, Sparkles } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const violationFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  unitId: z.string().min(1, "Please select a unit"),
});

type ViolationFormData = z.infer<typeof violationFormSchema>;

type Violation = {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  unit: {
    address: string;
  };
  user: {
    firstName: string | null;
    lastName: string | null;
  };
};

type Unit = {
  id: string;
  address: string;
  unitNumber: string | null;
};

export default function AdminViolations() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [aiDraft, setAiDraft] = useState("");
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const form = useForm<ViolationFormData>({
    resolver: zodResolver(violationFormSchema),
    defaultValues: {
      title: "",
      description: "",
      unitId: "",
    },
  });

  const { data: violations = [], isLoading } = useQuery<Violation[]>({
    queryKey: ["/api/admin/violations"],
    enabled: !authLoading && isAuthenticated,
  });

  const { data: units = [] } = useQuery<Unit[]>({
    queryKey: ["/api/admin/units"],
    enabled: !authLoading && isAuthenticated,
  });

  const createViolationMutation = useMutation({
    mutationFn: async (data: ViolationFormData) => {
      await apiRequest("POST", "/api/admin/violations", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/violations"] });
      setIsDialogOpen(false);
      form.reset();
      setSelectedFiles([]);
      setAiDraft("");
      toast({
        title: "Violation created",
        description: "Violation notice has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create violation. Please try again.",
        variant: "destructive",
      });
    },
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

  const handleAIDraft = async (input: string) => {
    const response = await apiRequest("POST", "/api/ai/draft-violation", { prompt: input });
    return response.draft;
  };

  const onSubmit = (data: ViolationFormData) => {
    createViolationMutation.mutate(data);
  };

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
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Violations</h1>
          <p className="text-muted-foreground mt-2">
            Create and manage violation notices
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-violation">
              <Plus className="mr-2 h-4 w-4" />
              New Violation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Violation Notice</DialogTitle>
              <DialogDescription>
                Document and notify resident of a violation
              </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="manual" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                <TabsTrigger value="ai">
                  <Sparkles className="mr-2 h-4 w-4" />
                  AI Assist
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="manual" className="space-y-4 mt-4">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="unitId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unit</FormLabel>
                          <FormControl>
                            <select
                              {...field}
                              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                              data-testid="select-violation-unit"
                            >
                              <option value="">Select unit</option>
                              {units.map((unit) => (
                                <option key={unit.id} value={unit.id}>
                                  {unit.address} {unit.unitNumber ? `- ${unit.unitNumber}` : ""}
                                </option>
                              ))}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Brief summary of violation" data-testid="input-violation-title" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              placeholder="Detailed description of the violation..."
                              rows={6}
                              data-testid="input-violation-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div>
                      <FormLabel>Photos (Optional)</FormLabel>
                      <FileUpload
                        onFilesSelected={setSelectedFiles}
                        maxFiles={5}
                        accept="image/*"
                        className="mt-2"
                      />
                    </div>

                    <div className="flex justify-end gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsDialogOpen(false)}
                        data-testid="button-cancel-violation"
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createViolationMutation.isPending} data-testid="button-submit-violation">
                        {createViolationMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create Violation
                      </Button>
                    </div>
                  </form>
                </Form>
              </TabsContent>
              
              <TabsContent value="ai" className="mt-4">
                <AIAssistant
                  title="AI Violation Letter Drafting"
                  description="Provide a brief description and let AI generate a professional violation notice"
                  onGenerate={handleAIDraft}
                  placeholder="e.g., Trash cans left out for 3 days, Overgrown lawn exceeding 6 inches, Unauthorized fence installation..."
                  inputLabel="Violation Details"
                  buttonText="Generate Notice"
                />
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {violations.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No violations recorded</p>
            </CardContent>
          </Card>
        ) : (
          violations.map((violation) => (
            <Link key={violation.id} href={`/admin/violations/${violation.id}`}>
              <Card className="hover-elevate active-elevate-2 cursor-pointer" data-testid={`violation-card-${violation.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-lg">{violation.title}</h3>
                        <StatusBadge status={violation.status} />
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {violation.description}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                        <span>{violation.unit.address}</span>
                        <span>
                          {violation.user.firstName} {violation.user.lastName}
                        </span>
                        <span>
                          {formatDistanceToNow(new Date(violation.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
