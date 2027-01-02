import { useAuth } from "@clerk/react";
import { useCallback, useEffect, useRef, useState } from "react";

export const SERVER_URL = (
	import.meta.env.VITE_API_URL || "https://cook-server-e5on.onrender.com/recipes"
).replace(/\/recipes\/?$/, "");

// Calls the server, with the Clerk session token when signed in. The
// function stays the same between renders, so effects can depend on it.
export const useApi = () => {
	const { getToken } = useAuth();
	const getTokenRef = useRef(getToken);
	getTokenRef.current = getToken;
	return useCallback(
		async (path, { method = "GET", body } = {}) => {
			const token = await getTokenRef.current().catch(() => null);
			const res = await fetch(`${SERVER_URL}${path}`, {
				method,
				headers: {
					"Content-Type": "application/json",
					...(token ? { Authorization: `Bearer ${token}` } : {}),
				},
				body: body ? JSON.stringify(body) : undefined,
			});
			const json = await res.json().catch(() => ({}));
			if (!res.ok) {
				const err = new Error(json.message || `Request failed (${res.status})`);
				err.status = res.status;
				throw err;
			}
			return json.data;
		},
		[],
	);
};

// The signed-in user's groups ([] when signed out). reload() after a change.
export const useMyGroups = () => {
	const api = useApi();
	const { isSignedIn } = useAuth();
	const [groups, setGroups] = useState([]);
	const [loaded, setLoaded] = useState(false);
	const reload = useCallback(() => {
		if (!isSignedIn) {
			setGroups([]);
			setLoaded(true);
			return Promise.resolve();
		}
		return api("/groups")
			.then((d) => setGroups(d.groups))
			.catch(() => setGroups([]))
			.finally(() => setLoaded(true));
	}, [api, isSignedIn]);
	useEffect(() => {
		reload();
	}, [reload]);
	return { groups, loaded, reload };
};

export const displayName = (u) =>
	(u && ([u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || u.email)) || "";
