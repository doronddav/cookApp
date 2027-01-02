import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useUser } from "@clerk/react";
import AddRounded from "@mui/icons-material/AddRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import { displayName, useApi } from "../../utils/api";
import classes from "./groups.module.scss";

const Avatar = ({ user }) =>
	user.imageUrl ? (
		<img className={classes.avatar} src={user.imageUrl} alt="" />
	) : (
		<span className={classes.avatar}>{(displayName(user) || "?")[0]}</span>
	);

function GroupPage({ reloadRecipes }) {
	const { groupId } = useParams();
	const api = useApi();
	const navigate = useNavigate();
	const { isSignedIn, isLoaded } = useUser();
	const [group, setGroup] = useState(null);
	const [status, setStatus] = useState("");
	const [name, setName] = useState("");
	const [query, setQuery] = useState("");
	const [results, setResults] = useState([]);
	const [confirmDelete, setConfirmDelete] = useState(false);

	const show = (g) => {
		setGroup(g);
		setName(g.name);
	};

	// Runs a group action and shows the server's answer, or a short error.
	const run = async (fn) => {
		setStatus("");
		try {
			const d = await fn();
			if (d && d.group) show(d.group);
			return d;
		} catch (err) {
			const messages = {
				"Make another member an admin first": "קודם צריך למנות מנהל/ת נוסף/ת",
				"A group needs at least one admin": "לקבוצה חייב להיות לפחות מנהל/ת אחד/ת",
			};
			setStatus(messages[err.message] || "הפעולה נכשלה, נסו שוב");
		}
	};

	useEffect(() => {
		if (!isLoaded || !isSignedIn) return;
		api(`/groups/${groupId}`)
			.then((d) => show(d.group))
			.catch(() => setStatus("הקבוצה לא נמצאה"));
	}, [api, groupId, isLoaded, isSignedIn]);

	// Search a moment after the admin stops typing.
	useEffect(() => {
		const q = query.trim();
		if (q.length < 2) {
			setResults([]);
			return;
		}
		const t = setTimeout(() => {
			api(`/users/search?q=${encodeURIComponent(q)}`)
				.then((d) => setResults(d.users))
				.catch(() => setResults([]));
		}, 300);
		return () => clearTimeout(t);
	}, [query, api]);

	if (isLoaded && !isSignedIn) return <p className={classes.page}>צריך להתחבר כדי לראות קבוצות</p>;
	if (!group) return <p className={`${classes.page} ${classes.muted}`}>{status || "טוען…"}</p>;

	const memberIds = new Set(group.members.map((m) => m._id));
	const isAdminId = (id) => group.admins.includes(id);
	const leaveOrDelete = async (path) => {
		const d = await run(() => api(path, { method: "DELETE" }));
		if (d !== undefined) {
			reloadRecipes?.();
			navigate("/groups");
		}
	};

	return (
		<div className={classes.page}>
			<h1>{group.name}</h1>
			{status && <p className={classes.error}>{status}</p>}

			{group.isAdmin && (
				<form
					className={classes.card}
					onSubmit={(e) => {
						e.preventDefault();
						run(() => api(`/groups/${group._id}`, { method: "PUT", body: { name } }));
					}}>
					<label className={classes.field}>
						<span>שם הקבוצה</span>
						<input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
					</label>
					<button className={classes.secondary} disabled={!name.trim() || name === group.name}>
						שמירת שם
					</button>
				</form>
			)}

			<section className={classes.card}>
				<h2>חברים ({group.members.length})</h2>
				<ul className={classes.list}>
					{group.members.map((m) => (
						<li key={m._id}>
							<Avatar user={m} />
							<div className={classes.who}>
								<strong>
									{displayName(m)}
									{isAdminId(m._id) && <span className={classes.badge}>מנהל/ת</span>}
								</strong>
								<small>{m.email}</small>
							</div>
							{group.isAdmin && (
								<div className={classes.actions}>
									<button
										type="button"
										className={classes.smallBtn}
										onClick={() =>
											run(() =>
												api(`/groups/${group._id}/admins/${m._id}`, {
													method: isAdminId(m._id) ? "DELETE" : "POST",
												}),
											)
										}>
										{isAdminId(m._id) ? "הסר ניהול" : "הפוך למנהל/ת"}
									</button>
									<button
										type="button"
										className={classes.iconBtn}
										aria-label={`הסרת ${displayName(m)} מהקבוצה`}
										onClick={() =>
											run(() =>
												api(`/groups/${group._id}/members/${m._id}`, { method: "DELETE" }),
											)
										}>
										<CloseRounded fontSize="small" />
									</button>
								</div>
							)}
						</li>
					))}
				</ul>
			</section>

			{group.isAdmin && (
				<section className={classes.card}>
					<h2>הוספת חבר/ה</h2>
					<label className={classes.field}>
						<input
							type="search"
							placeholder="חיפוש לפי שם או אימייל"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
						/>
					</label>
					{query.trim().length >= 2 && results.length === 0 && (
						<p className={classes.muted}>
							לא נמצאו משתמשים. אפשר להוסיף רק מי שכבר התחבר לאפליקציה.
						</p>
					)}
					<ul className={classes.list}>
						{results.map((u) => (
							<li key={u._id}>
								<Avatar user={u} />
								<div className={classes.who}>
									<strong>{displayName(u)}</strong>
									<small>{u.email}</small>
								</div>
								{memberIds.has(u._id) ? (
									<small className={classes.muted}>בקבוצה</small>
								) : (
									<button
										type="button"
										className={classes.iconBtn}
										aria-label={`הוספת ${displayName(u)}`}
										onClick={() =>
											run(() =>
												api(`/groups/${group._id}/members`, {
													method: "POST",
													body: { userId: u._id },
												}),
											)
										}>
										<AddRounded fontSize="small" />
									</button>
								)}
							</li>
						))}
					</ul>
				</section>
			)}

			<section className={classes.card}>
				<button
					type="button"
					className={classes.secondary}
					onClick={() => leaveOrDelete(`/groups/${group._id}/members/${group.me}`)}>
					יציאה מהקבוצה
				</button>
				{group.isAdmin &&
					(confirmDelete ? (
						<div className={classes.row}>
							<button
								type="button"
								className={classes.danger}
								onClick={() => leaveOrDelete(`/groups/${group._id}`)}>
								כן, למחוק את הקבוצה
							</button>
							<button
								type="button"
								className={classes.secondary}
								onClick={() => setConfirmDelete(false)}>
								ביטול
							</button>
						</div>
					) : (
						<button
							type="button"
							className={classes.dangerOutline}
							onClick={() => setConfirmDelete(true)}>
							מחיקת הקבוצה
						</button>
					))}
				<p className={classes.muted}>
					מתכונים ששותפו עם הקבוצה נשארים אצל מי שהוסיף אותם.
				</p>
			</section>
		</div>
	);
}

export default GroupPage;
