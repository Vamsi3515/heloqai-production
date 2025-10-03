"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Edit, Megaphone, Mail, Loader2, Search } from "lucide-react";
import { useState } from "react";

export const SupportSection = () => {
  // State for the email campaign form
  const [subject, setSubject] = useState<string>("");
  const [body, setBody] = useState<string>("");
  const [filterField, setFilterField] = useState<string>("activePlan.planName");
  const [filterValue, setFilterValue] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);

  // State for Announcements
  const [announcement, setAnnouncement] = useState({
    title: "",
    description: "",
    link: "",
    imageUrl: "",
    status: "active",
    expiry: "",
  });
  const [isPublishing, setIsPublishing] = useState(false);

  // State for Data Editor
  const [docId, setDocId] = useState("");
  const [docContent, setDocContent] = useState("");
  const [isFetchingDoc, setIsFetchingDoc] = useState(false);
  const [isSavingDoc, setIsSavingDoc] = useState(false);

  const handleSendCampaign = async () => {
    if (!subject || !body || !filterValue) {
      alert("Please fill in the subject, body, and filter value.");
      return;
    }
    setIsSending(true);
    try {
      const payload = {
        subject,
        body,
        rules: [
          {
            field: filterField,
            operator: "==",
            value: filterValue,
          },
        ],
      };

      const response = await fetch("/api/super-admin/email/send-targeted", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to send campaign.");
      }
      alert(result.message);
    } catch (error) {
      console.error(error);
      alert((error as Error).message);
    } finally {
      setIsSending(false);
    }
  };

  const handlePublishAnnouncement = async () => {
    setIsPublishing(true);
    try {
      const response = await fetch("/api/super-admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(announcement),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      alert("Announcement published!");
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleFetchDocument = async () => {
    if (!docId) return;
    setIsFetchingDoc(true);
    try {
      const response = await fetch(`/api/super-admin/document?id=${docId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setDocContent(JSON.stringify(data, null, 2)); // Pretty print the JSON
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setIsFetchingDoc(false);
    }
  };

  const handleSaveDocument = async () => {
    setIsSavingDoc(true);
    try {
      const parsedData = JSON.parse(docContent);
      const response = await fetch("/api/super-admin/document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docId, data: parsedData }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      alert("Document saved!");
    } catch (error) {
      alert("Invalid JSON format or save failed.");
    } finally {
      setIsSavingDoc(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Support Tools
        </h1>
        <p className="mt-1 text-slate-600 dark:text-gray-400">
          Platform management and user assistance tools.
        </p>
      </div>

      <Tabs defaultValue="email_campaign" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="announcements">
            Platform Announcements
          </TabsTrigger>
          <TabsTrigger value="data_editor">Manual Data Editor</TabsTrigger>
          <TabsTrigger value="email_campaign">Targeted Email</TabsTrigger>
        </TabsList>

        {/* Platform Announcements Tab */}
        <TabsContent value="announcements" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Platform Announcement</CardTitle>
              <CardDescription>
                Create a banner to be displayed to all users.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Announcement Title"
                value={announcement.title}
                onChange={(e) =>
                  setAnnouncement((p) => ({ ...p, title: e.target.value }))
                }
              />
              <Textarea
                placeholder="Description..."
                value={announcement.description}
                onChange={(e) =>
                  setAnnouncement((p) => ({
                    ...p,
                    description: e.target.value,
                  }))
                }
              />
              <div className="flex gap-4">
                <Select
                  value={announcement.status}
                  onValueChange={(v: string) =>
                    setAnnouncement((p) => ({ ...p, status: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="datetime-local"
                  value={announcement.expiry}
                  onChange={(e) =>
                    setAnnouncement((p) => ({ ...p, expiry: e.target.value }))
                  }
                />
              </div>
              <Button
                onClick={handlePublishAnnouncement}
                disabled={isPublishing}
              >
                {isPublishing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Megaphone className="mr-2 h-4 w-4" />
                )}
                Publish
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Editor Tab */}
        <TabsContent value="data_editor" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Firestore Document Editor</CardTitle>
              <CardDescription>
                Directly edit an organisation document. Use with caution.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter Organisation ID to fetch..."
                  value={docId}
                  onChange={(e) => setDocId(e.target.value)}
                />
                <Button
                  onClick={handleFetchDocument}
                  disabled={isFetchingDoc}
                  variant="outline"
                >
                  {isFetchingDoc ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <Textarea
                rows={15}
                placeholder="{ ... Document JSON will appear here ... }"
                value={docContent}
                onChange={(e) => setDocContent(e.target.value)}
              />
              <Button onClick={handleSaveDocument} disabled={isSavingDoc}>
                {isSavingDoc ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Edit className="mr-2 h-4 w-4" />
                )}
                Save Document
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Targeted Email Tab */}
        <TabsContent value="email_campaign" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Targeted Email Campaign</CardTitle>
              <CardDescription>
                Send a one-time email to a specific group of organisations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Email Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
              <Textarea
                rows={10}
                placeholder="Email body... (You can use HTML here)"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
              <div className="p-4 border rounded-md space-y-4">
                <h4 className="font-semibold">Targeting Rules</h4>
                <p className="text-sm text-muted-foreground">
                  Send to organisations where...
                </p>
                <div className="flex items-center gap-2">
                  <Select value={filterField} onValueChange={setFilterField}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="activePlan.planName">
                        Plan Name
                      </SelectItem>
                      <SelectItem value="role">Role</SelectItem>
                      {/* Add more filterable fields here */}
                    </SelectContent>
                  </Select>
                  <Select defaultValue="==" disabled>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="==">is equal to</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="e.g., Growth Team"
                    value={filterValue}
                    onChange={(e) => setFilterValue(e.target.value)}
                  />
                </div>
              </div>
              <Button onClick={handleSendCampaign} disabled={isSending}>
                {isSending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="mr-2 h-4 w-4" />
                )}
                Send Email Campaign
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
