import { useEffect, useState } from "react";
import { Show, SignInButton, useClerk } from "@clerk/react";
import { Link } from "react-router-dom";
import CloseRounded from "@mui/icons-material/CloseRounded";
import AddRounded from "@mui/icons-material/AddRounded";
import { displayName, useUsersApi } from "../../utils/usersApi";
import classes from "./profile.module.scss";

const Avatar = ({ user }) =>
	user.imageUrl ? (
		<img className={classes.avatar} src={user.imageUrl} alt="" />
	) : (
		<span className={classes.avatar}>{(displayName(user) || "?")[0]}</span>
	);

function ProfileForm() {
	const api = useUsersApi();
	const { openUserProfile, signOut } = useClerk();
	const [me, setMe] = useState(null);
	const [form, setForm] = useState({ firstName: "", lastName: "" });
	const [status, setStatus] = useState("");
	const [query, setQuery] = useState("");
	const [results, setResults] = useState([]);
	const [searching, setSearching] = useState(false);

	const load = (user) => {
		setMe(user);
		setForm({ firstName: user.firstName || "", lastName: user.lastName || "" });
	};

	useEffect(() => {
		api("/me")
			.then((d) => load(d.user))
			.catch(() => setStatus("לא הצלחנו לטעון את הפרטים"));
	}, [api]);

	// Search a moment after the user stops typing.
	useEffect(() => {
		const q = query.trim();
		if (q.length < 2) {
			setResults([]);
			return;
		}
		setSearching(true);
		const t = setTimeout(() => {
			api(`/search?q=${encodeURIComponent(q)}`)
				.then((d) => setResults(d.users))
				.catch(() => setResults([]))
				.finally(() => setSearching(false));
		}, 300);
		return () => clearTimeout(t);
	}, [query, api]);

	const save = async (e) => {
		e.preventDefault();
		setStatus("שומר...");
		try {
			const d = await api("/me", { method: "PUT", body: form });
			setMe(d.user);
			setStatus("הפרטים נשמרו");
		} catch {
			setStatus("השמירה נכשלה, נסו שוב");
		}
	};

	const link = async (userId) => {
		const d = await api("/me/linked", { method: "POST", body: { userId } });
		setMe(d.user);
	};

	const unlink = async (userId) => {
		const d = await api(`/me/linked/${userId}`, { method: "DELETE" });
		setMe(d.user);
	};

	if (!me) return <p className={classes.muted}>{status || "טוען..."}</p>;

	const linkedIds = new Set(me.linkedUsers.map((u) => u._id));

	return (
		<>
			<form className={classes.card} onSubmit={save}>
				<h2>הפרטים שלי</h2>
				<p className={classes.muted}>{me.email}</p>
				<label className={classes.field}>
					<span>שם פרטי</span>
					<input
						value={form.firstName}
						onChange={(e) => setForm({ ...form, firstName: e.target.value })}
					/>
				</label>
				<label className={classes.field}>
					<span>שם משפחה</span>
					<input
						value={form.lastName}
						onChange={(e) => setForm({ ...form, lastName: e.target.value })}
					/>
				</label>
				<button className={classes.primary} type="submit">
					שמירה
				</button>
				{status && <p className={classes.muted}>{status}</p>}
				<div className={classes.row}>
					<button type="button" className={classes.secondary} onClick={() => openUserProfile()}>
						אימייל, סיסמה ותמונה
					</button>
					<button type="button" className={classes.secondary} onClick={() => signOut()}>
						התנתקות
					</button>
				</div>
			</form>

			<Link to="/groups" className={classes.secondary + " " + classes.linkBtn}>
				הקבוצות שלי
			</Link>

			<section className={classes.card}>
				<h2>משתמשים מקושרים</h2>
				{me.linkedUsers.length === 0 && (
					<p className={classes.muted}>עדיין לא קישרת משתמשים</p>
				)}
				<ul className={classes.list}>
					{me.linkedUsers.map((u) => (
						<li key={u._id}>
							<Avatar user={u} />
							<div className={classes.who}>
								<strong>{displayName(u)}</strong>
								<small>{u.email}</small>
							</div>
							<button
								className={classes.iconBtn}
								onClick={() => unlink(u._id)}
								aria-label={`הסרת ${displayName(u)}`}
							>
								<CloseRounded fontSize="small" />
							</button>
						</li>
					))}
				</ul>

				<label className={classes.field}>
					<span>הוספת משתמש</span>
					<input
						type="search"
						placeholder="חיפוש לפי שם או אימייל"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
					/>
				</label>
				{query.trim().length >= 2 && !searching && results.length === 0 && (
					<p className={classes.muted}>לא נמצאו משתמשים</p>
				)}
				<ul className={classes.list}>
					{results.map((u) => (
						<li key={u._id}>
							<Avatar user={u} />
							<div className={classes.who}>
								<strong>{displayName(u)}</strong>
								<small>{u.email}</small>
							</div>
							{linkedIds.has(u._id) ? (
								<small className={classes.muted}>מקושר</small>
							) : (
								<button
									className={classes.iconBtn}
									onClick={() => link(u._id)}
									aria-label={`קישור ${displayName(u)}`}
								>
									<AddRounded fontSize="small" />
								</button>
							)}
						</li>
					))}
				</ul>
			</section>
		</>
	);
}

function Profile() {
	return (
		<div className={classes.page}>
			<h1>הפרופיל שלי</h1>
			<Show when="signed-in">
				<ProfileForm />
			</Show>
			<Show when="signed-out">
				<div className={classes.card}>
					<p>צריך להתחבר כדי לעדכן פרטים</p>
					<SignInButton mode="modal">
						<button className={classes.primary}>התחברות</button>
					</SignInButton>
				</div>
			</Show>
		</div>
	);
}

export default Profile;
