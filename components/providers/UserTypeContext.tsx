"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useUser } from '@clerk/nextjs';

// 1. Define the shape of the data our context will provide
interface UserTypeContextState {
  isOrgUser: boolean;
  organisationId: string | null;
  isUserLoading: boolean;
}

// 2. Create the context with a default value
const UserTypeContext = createContext<UserTypeContextState | undefined>(undefined);

// 3. Create the Provider component
export const UserTypeProvider = ({ children }: { children: ReactNode }) => {
  const { user, isLoaded } = useUser();
  const userId = user?.id;

  const [contextState, setContextState] = useState<UserTypeContextState>({
    isOrgUser: false,
    organisationId: null,
    isUserLoading: true,
  });

  useEffect(() => {
    const fetchMetadata = async () => {
      if (!userId) {
        setContextState({
          isOrgUser: false,
          organisationId: null,
          isUserLoading: !isLoaded,
        });
        return;
      }

      try {
        console.log("UserTypeContext - Fetching metadata for userId:", userId);
        
        const publicMetadataResponse = await fetch(
          "/api/clerk/metadata/public",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ userId }),
          }
        );

        if (!publicMetadataResponse.ok) {
          throw new Error(`HTTP error! status: ${publicMetadataResponse.status}`);
        }

        const publicMetadata = await publicMetadataResponse.json();

        console.log("UserTypeContext - fetched publicMetadata:", publicMetadata);
        
        if (!publicMetadata) {
          setContextState({
            isOrgUser: false,
            organisationId: null,
            isUserLoading: !isLoaded,
          });
          return;
        }

        const orgId = publicMetadata?.organisationId || null;
        console.log("UserTypeContext - organisationId:", orgId);
        setContextState({
          isOrgUser: !!orgId,
          organisationId: orgId || null,
          isUserLoading: !isLoaded,
        });
      } catch (error) {
        console.error("UserTypeContext - Error fetching metadata:", error);
        setContextState({
          isOrgUser: false,
          organisationId: null,
          isUserLoading: !isLoaded,
        });
      }
    };

    fetchMetadata();
  }, [userId, isLoaded]);

  return (
    <UserTypeContext.Provider value={contextState}>
      {children}
    </UserTypeContext.Provider>
  );
};

// 4. Create the custom hook for easy access
export const useUserType = () => {
  const context = useContext(UserTypeContext);
  if (context === undefined) {
    throw new Error('useUserType must be used within a UserTypeProvider');
  }
  return context;
};