"use client";

import React, { useMemo, useState } from "react";
import { addToast, useToast } from "@heroui/toast";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Card, CardHeader, CardContent } from "./ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import {
  Plus,
  Upload,
  Search,
  MoreHorizontal,
  Copy,
  Link as LinkIcon,
  Loader2,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { format } from "date-fns";

interface User {
  id: string;
  name?: string;
  email: string;
  status?: string;
  interviewsTaken?: number;
  createdAt?: string;
}

interface UserManagementProps {
  users: User[];
  pendingAmount: number;
  joinLink?: string;
}

const UserManagement: React.FC<UserManagementProps> = (props) => {
  const { users, pendingAmount, joinLink } = props;
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [allowedDomains, setAllowedDomains] = useState("");
  const [generatedLink, setGeneratedLink] = useState(joinLink || "");
  const [isGenerating, setIsGenerating] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter(
      (user) =>
        (user.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const handleGenerateLink = async () => {
    setIsGenerating(true);
    try {
      const domains = allowedDomains
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);
      const response = await fetch("/api/org/generate-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowedDomains: domains }),
      });
      if (!response.ok) throw new Error("Failed to generate link.");
      const data = await response.json();
      setGeneratedLink(data.joinLink);
    } catch (error) {
      console.error(error);
      addToast({
        title: "Error",
        description: (error as Error).message,
        color: "danger",
        radius: "sm",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLink);
    addToast({
      title: "Copied!",
      description: "Invite link copied to clipboard.",
      color: "success",
      radius: "sm",
    });
  };

  const openDeleteConfirm = (user: User) => {
    setUserToDelete(user);
    setIsDeleteAlertOpen(true);
  };

  const handleDelete = async () => {
    if (!userToDelete) return;
    try {
      const response = await fetch(`/api/org-admin/users/${userToDelete.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete user.");
      addToast({ title: "Success", description: "User has been deleted." });
      // The real-time hook will automatically update the list, no manual refresh needed!
    } catch (err) {
      addToast({
        title: "Error",
        description: (err as Error).message,
        color: "danger",
        radius: "sm",
      });
    } finally {
      setIsDeleteAlertOpen(false);
      setUserToDelete(null);
    }
  };

  return (
    <>
      <div className="space-y-6 theme-text">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              User Management
            </h1>
            <p className="mt-1 text-slate-600 dark:text-gray-400">
              Add, manage, and monitor users in your organization.
            </p>
          </div>
          <div className="flex gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="inline-block">
                    {" "}
                    {/* Wrapper div for tooltip on disabled button */}
                    <Button
                      onClick={() => setIsInviteModalOpen(true)}
                      disabled={pendingAmount > 0}
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add User
                    </Button>
                  </div>
                </TooltipTrigger>
                {pendingAmount > 0 && (
                  <TooltipContent>
                    <p>Please clear the pending payment to add new users.</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <Card className="border-none">
          {/* ... Search input ... */}
          <CardHeader className="p-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0 mt-4">
            <div className="rounded-lg border">
              <Table>
                {/* ... TableHeader ... */}
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date Added</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="font-medium">
                          {user.name || user.email}
                        </div>
                        {user.name && (
                          <div className="text-xs text-muted-foreground">
                            {user.email}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            user.status === "Active" ? "default" : "secondary"
                          }
                        >
                          {user.status || "Active"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.createdAt
                          ? format(new Date(user.createdAt), "d MMM, yyyy")
                          : "N/A"}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem>View Activity</DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-500 focus:text-red-600"
                              onClick={() => openDeleteConfirm(user)}
                            >
                              Delete User
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invite Link Generation Modal */}
      <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Sharable Invite Link</DialogTitle>
            <DialogDescription>
              Create a link to allow users to join your organization. You can
              restrict access by email domain.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="domains" className="text-sm font-medium">
                Allowed Email Domains (optional)
              </label>
              <Input
                id="domains"
                placeholder="e.g., mycollege.edu, company.com"
                value={allowedDomains}
                onChange={(e) => setAllowedDomains(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Separate multiple domains with a comma.
              </p>
            </div>
            <Button
              onClick={handleGenerateLink}
              disabled={isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LinkIcon className="mr-2 h-4 w-4" />
              )}
              {generatedLink ? "Regenerate Link" : "Generate Link"}
            </Button>
            {generatedLink && (
              <div className="pt-4 space-y-2 animate-in fade-in-50">
                <label className="text-sm font-medium">Your Invite Link</label>
                <div className="flex gap-2">
                  <Input value={generatedLink} readOnly />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={copyToClipboard}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the user{" "}
              <strong className="break-all">{userToDelete?.email}</strong> and
              all of their associated data. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default UserManagement;
