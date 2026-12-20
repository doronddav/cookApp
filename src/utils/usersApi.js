import { useAuth } from "@clerk/react";
import { useCallback } from "react";

const SERVER_URL = (
	import.meta.env.VITE_API_URL || "https://cook-server-e5on.onrender.com/recipes"
).replace(/\/recipes\/?$/, "");

// Calls the server's /users routes with the signed-in user's Clerk token.
export const useUsersApi = () => {
	const { getToken } = useAuth();
	return useCallback(
		async (path, { method = "GET", body } = {}) => {
			const token = await getToken();
			const res = await fetch(`${SERVER_URL}/users${path}`, {
				method,
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: body ? JSON.stringify(body) : undefined,
			});
			const json = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(json.message || "Request failed");
			return json.data;
		},
		[getToken],
	);
};

export const displayName = (u) =>
	[u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || u.email;
