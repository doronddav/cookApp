import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Show, SignInButton } from "@clerk/react";
import ChevronLeftRounded from "@mui/icons-material/ChevronLeftRounded";
import GroupsRounded from "@mui/icons-material/GroupsRounded";
import { useApi, useMyGroups } from "../../utils/api";
import classes from "./groups.module.scss";

function MyGroups() {
	const api = useApi();
	const navigate = useNavigate();
	const { groups, loaded } = useMyGroups();
	const [name, setName] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");

	const create = async (e) => {
		e.preventDefault();
		if (!name.trim()) return;
		setBusy(true);
		setError("");
		try {
			const d = await api("/groups", { method: "POST", body: { name: name.trim() } });
			navigate(`/groups/${d.group._id}`);
		} catch {
			setError("יצירת הקבוצה נכשלה, נסו שוב");
			setBusy(false);
		}
	};

	return (
		<>
			<section className={classes.card}>
				<h2>הקבוצות שלי</h2>
				{loaded && groups.length === 0 && (
					<p className={classes.muted}>עדיין אין לך קבוצות. צרו קבוצה ראשונה למטה.</p>
				)}
				<ul className={classes.list}>
					{groups.map((g) => (
						<li key={g._id}>
							<Link to={`/groups/${g._id}`} className={classes.groupRow}>
								<span className={classes.avatar}>
									<GroupsRounded fontSize="small" />
								</span>
								<div className={classes.who}>
									<strong>{g.name}</strong>
									<small>
										{g.memberCount} חברים{g.isAdmin ? " · את/ה מנהל/ת" : ""}
									</small>
								</div>
								<ChevronLeftRounded className={classes.chevron} />
							</Link>
						</li>
					))}
				</ul>
			</section>

			<form className={classes.card} onSubmit={create}>
				<h2>קבוצה חדשה</h2>
				<p className={classes.muted}>מי שיוצר את הקבוצה הוא המנהל שלה, ויכול להוסיף חברים ומנהלים.</p>
				<label className={classes.field}>
					<span>שם הקבוצה</span>
					<input
						value={name}
						maxLength={60}
						onChange={(e) => setName(e.target.value)}
						placeholder="למשל: המשפחה"
					/>
				</label>
				<button className={classes.primary} disabled={busy || !name.trim()}>
					{busy ? "יוצר…" : "יצירת קבוצה"}
				</button>
				{error && <p className={classes.error}>{error}</p>}
			</form>
		</>
	);
}

function Groups() {
	return (
		<div className={classes.page}>
			<h1>קבוצות</h1>
			<Show when="signed-in">
				<MyGroups />
			</Show>
			<Show when="signed-out">
				<div className={classes.card}>
					<p>צריך להתחבר כדי ליצור קבוצות ולהצטרף אליהן</p>
					<SignInButton mode="modal">
						<button className={classes.primary}>התחברות</button>
					</SignInButton>
				</div>
			</Show>
		</div>
	);
}

export default Groups;
