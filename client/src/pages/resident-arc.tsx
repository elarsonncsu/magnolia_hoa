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
import { Plus, Loader2, Hammer } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";

const arcFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

type ArcFormData = z.infer<typeof arcFormSchema>;

type ArcRequest = {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
};

export default function ResidentArc() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const form = useForm<ArcFormData>({
    resolver: zodResolver(arcFormSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  const { data: arcRequests = [], isLoading } = useQuery<ArcRequest[]>({
    queryKey: ["/api/arc"],
    enabled: !authLoading && isAuthenticated,
  });

  const createArcMutation = useMutation({
    mutationFn: async (data: ArcFormData) => {
      await apiRequest("POST", "/api/arc", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/arc"] });
      setIsDialogOpen(false);
      form.reset();
      setSelectedFiles([]);
      toast({
        title: "ARC request submitted",
        description: "Your request has been submitted for review.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit ARC request. Please try again.",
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

  const onSubmit = (data: ArcFormData) => {
    createArcMutation.mutate(data);
  };

  if (authLoading || isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          {[1, 2].map((i) => (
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
          <h1 className="text-3xl font-semibold">ARC Requests</h1>
          <p className="text-muted-foreground mt-2">
            Submit and track architectural review requests
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-arc">
              <Plus className="mr-2 h-4 w-4" />
              New ARC Request
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Submit ARC Request</DialogTitle>
              <DialogDescription>
                Request approval for home modifications or improvements
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Title</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Brief description of your project" data-testid="input-arc-title" />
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
                      <FormLabel>Project Description</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Provide detailed information about your planned modifications..."
                          rows={6}
                          data-testid="input-arc-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div>
                  <FormLabel>Supporting Documents (Optional)</FormLabel>
                  <FileUpload
                    onFilesSelected={setSelectedFiles}
                    maxFiles={5}
                    accept="image/*,.pdf"
                    className="mt-2"
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    data-testid="button-cancel-arc"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createArcMutation.isPending} data-testid="button-submit-arc">
                    {createArcMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Request
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {arcRequests.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-primary/10 p-4">
                  <Hammer className="h-8 w-8 text-primary" />
                </div>
              </div>
              <div>
                <p className="text-muted-foreground">No ARC requests submitted yet</p>
                <p className="text-sm text-muted-foreground mt-1">Planning home improvements? Submit your first request!</p>
              </div>
              <Button onClick={() => setIsDialogOpen(true)} data-testid="button-first-arc">
                <Plus className="mr-2 h-4 w-4" />
                Submit Your First Request
              </Button>
            </CardContent>
          </Card>
        ) : (
          arcRequests.map((request) => (
            <Link key={request.id} href={`/arc/${request.id}`}>
              <Card className="hover-elevate active-elevate-2 cursor-pointer" data-testid={`arc-card-${request.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-lg">{request.title}</h3>
                        <StatusBadge status={request.status} />
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {request.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}
                      </p>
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
