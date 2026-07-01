import { useSubmitResume } from "@workspace/api-client-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UploadCloud } from "lucide-react";
import { Helmet } from "react-helmet-async";

export default function Resume() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [qualification, setQualification] = useState("");
  const [skills, setSkills] = useState("");
  const [preferredCategory, setPreferredCategory] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const submitResume = useSubmitResume();
  const { toast } = useToast();

  const CATEGORIES = [
    { name: "Government Jobs", slug: "government-jobs" },
    { name: "PSU Jobs", slug: "psu-jobs" },
    { name: "Banking Jobs", slug: "banking-jobs" },
    { name: "Railway Jobs", slug: "railway-jobs" },
    { name: "Defence Jobs", slug: "defence-jobs" },
    { name: "SSC", slug: "ssc" },
    { name: "UPSC", slug: "upsc" },
    { name: "State Govt Jobs", slug: "state-government-jobs" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate file upload URL
    const fileUrl = file ? "https://example.com/resume.pdf" : undefined;
    
    submitResume.mutate({
      data: {
        name,
        email,
        phone,
        qualification,
        skills,
        preferredCategory,
        preferredLocation,
        resumeFileUrl: fileUrl,
        resumeFileName: file?.name
      }
    }, {
      onSuccess: () => {
        toast({ title: "Resume submitted successfully" });
        setName(""); setEmail(""); setPhone(""); setQualification("");
        setSkills(""); setPreferredCategory(""); setPreferredLocation(""); setFile(null);
      },
      onError: () => {
        toast({ title: "Failed to submit resume", variant: "destructive" });
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <Helmet>
        <title>Submit Resume — GovtJobs India</title>
        <meta name="description" content="Submit your resume to apply for government jobs across India." />
      </Helmet>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-4">Submit Your Resume</h1>
        <p className="text-muted-foreground">Let top government organizations and PSUs find you.</p>
      </div>

      <div className="bg-card border p-8 rounded-xl shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qualification">Highest Qualification</Label>
              <Input id="qualification" required value={qualification} onChange={(e) => setQualification(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="preferredCategory">Preferred Category</Label>
              <Select value={preferredCategory} onValueChange={setPreferredCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => (
                    <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="preferredLocation">Preferred Location</Label>
              <Input id="preferredLocation" value={preferredLocation} onChange={(e) => setPreferredLocation(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="skills">Skills (comma separated)</Label>
            <Textarea id="skills" rows={3} value={skills} onChange={(e) => setSkills(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Resume Document (PDF)</Label>
            <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => document.getElementById('file-upload')?.click()}>
              <input 
                id="file-upload" 
                type="file" 
                className="hidden" 
                accept=".pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <UploadCloud className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm font-medium">{file ? file.name : "Click to upload your resume"}</p>
              <p className="text-xs text-muted-foreground mt-1">PDF or Word format, max 5MB</p>
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={submitResume.isPending}>
            {submitResume.isPending ? "Submitting..." : "Submit Resume"}
          </Button>
        </form>
      </div>
    </div>
  );
}
