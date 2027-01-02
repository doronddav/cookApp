import { useCallback } from "react";
import { useApi } from "./api";

export { displayName } from "./api";

// Calls the server's /users routes with the signed-in user's Clerk token.
export const useUsersApi = () => {
	const api = useApi();
	return useCallback((path, options) => api(`/users${path}`, options), [api]);
};
