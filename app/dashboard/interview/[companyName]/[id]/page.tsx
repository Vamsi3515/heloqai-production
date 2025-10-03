"use client"

import Agent from '@/components/Agent'
import AgentInterview from '@/components/AgentInterview'
import { useUserType } from '@/components/providers/UserTypeContext'
import UserAvatar from '@/components/UserAvatar'
import VoiceAssistantInterface from '@/components/VoiceAssistantInterface'
import React, { useState } from 'react'

interface InterviewPageProps {
  orgId?: string;
  mode?: string;
}

const InterviewPage: React.FC<InterviewPageProps> = ({ orgId, mode }) => {
  const [isActive, setIsActive] = useState(true);
  const { isOrgUser, organisationId, isUserLoading } = useUserType(); 

  return (
    <div>
        <AgentInterview orgId={orgId} mode={mode} isOrgUser={isOrgUser} organisationId={organisationId} isUserLoading={isUserLoading} />
    </div>
  )
}

export default InterviewPage