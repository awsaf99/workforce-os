import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export interface ChatUser {
  _id: string;
  username: string;
  role: string;
  firstName: string;
  lastName: string;
  designation: string;
  avatar?: string;
}

export function useChatUsers() {
  const { data: users, isLoading } = useQuery<ChatUser[]>({
    queryKey: ["/api/chat/users"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/chat/users");
      const json = await res.json();
      return json.data.users || [];
    },
  });

  return {
    users,
    isLoading,
  };
}
