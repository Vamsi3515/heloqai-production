import { useEffect, useState } from "react";

export const useInterview = (conversationId: string, userId: string | undefined) => {
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!conversationId || !userId) return;

    const fetchInterview = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/interviews/${conversationId}?userId=${userId}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || 'Failed to fetch');

        setInterview(data);
        console.log("Received data from db : ", data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [conversationId, userId]);

  return { interview, loading, error };
};