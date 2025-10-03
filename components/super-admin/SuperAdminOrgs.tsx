"use client";

import React, { useMemo, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { Plus, Search, MoreHorizontal, Loader2 } from "lucide-react";
import { AddOrganisationModal } from "./AddOrganisationModal";
import { Badge } from "./ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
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
import { Button } from "./ui/button";
import OrgDetailModal from "./OrgDetailModal";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const SuperAdminOrgs = () => {
  const apiUrl = "/api/super-admin/organisations";
  const { data: organisations, isLoading, error } = useSWR(apiUrl, fetcher);
  const { mutate } = useSWRConfig();

  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredOrgs = useMemo(() => {
    if (!organisations) return [];

    return organisations.filter(
      (org: any) =>
        org.orgName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.admin.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [organisations, searchTerm]);

  if (isLoading)
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  if (error) return <div>Failed to load organisations.</div>;

  const handleViewDetails = (org: any) => {
    setSelectedOrg(org);
    setIsDetailModalOpen(true);
  };

  const openDeleteConfirm = (org: any) => {
    setSelectedOrg(org);
    setIsDeleteAlertOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedOrg) return;
    try {
      await fetch(`/api/super-admin/organisations/${selectedOrg.id}`, {
        method: "DELETE",
      });
      // Refresh the list automatically after deletion
      mutate(apiUrl);
    } catch (err) {
      console.error("Failed to delete organisation", err);
    } finally {
      setIsDeleteAlertOpen(false);
      setSelectedOrg(null);
    }
  };
  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Organisations
          </h1>
          <p className="mt-1 text-slate-600 dark:text-gray-400">
            Onboard, manage, and monitor all client organisations.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700"
        >
          <Plus size={16} /> Add Organisation
        </button>
      </div>

      <div className="mt-8 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-gray-800">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500"
            />
            <input
              type="text"
              placeholder="Search organisations by name or email..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-gray-400 uppercase bg-slate-50 dark:bg-gray-800/50">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Organisation Name
                </th>
                <th scope="col" className="px-6 py-3">
                  Plan
                </th>
                <th scope="col" className="px-6 py-3">
                  Status
                </th>
                <th scope="col" className="px-6 py-3">
                  Interview Quota
                </th>
                <th scope="col" className="px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredOrgs.map((org: any) => (
                <tr
                  key={org.id}
                  onClick={() => handleViewDetails(org)}
                  className="cursor-pointer ..."
                >
                  <th
                    scope="row"
                    className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap"
                  >
                    <div className="font-bold">{org.orgName}</div>
                    <div className="text-xs text-slate-500 dark:text-gray-400">
                      {org.admin.email}
                    </div>
                  </th>
                  <td className="px-6 py-4">{org.activePlan.planName}</td>
                  <td className="px-6 py-4">
                    <Badge
                      variant={
                        org.activePlan.planStatus === "active"
                          ? "default"
                          : "destructive"
                      }
                    >
                      {org.activePlan.planStatus}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-semibold">{org.interviewsUsed}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      / {org.activePlan.features.maxInterviews}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            handleViewDetails(org);
                          }}
                        >
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>Edit Organisation</DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-red-500 focus:bg-red-50 focus:text-red-600"
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            openDeleteConfirm(org);
                          }}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- MODALS & DIALOGS --- */}
      <AddOrganisationModal
        isOpen={isAddModalOpen}
        setIsOpen={setIsAddModalOpen}
        onOrganisationAdded={() => mutate(apiUrl)}
      />

      <OrgDetailModal
        org={selectedOrg}
        isOpen={isDetailModalOpen}
        setIsOpenAction={setIsDetailModalOpen}
      />

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the{" "}
              <strong>{selectedOrg?.orgName}</strong> organisation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SuperAdminOrgs;
