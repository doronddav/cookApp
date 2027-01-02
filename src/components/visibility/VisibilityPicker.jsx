import { Link } from "react-router-dom";
import PublicRounded from "@mui/icons-material/PublicRounded";
import GroupsRounded from "@mui/icons-material/GroupsRounded";
import LockRounded from "@mui/icons-material/LockRounded";
import { useMyGroups } from "../../utils/api";
import classes from "./visibilityPicker.module.scss";

// Who sees the recipe: personal, some of my groups, or everyone.
// value = { isGlobalRecipy, sharedGroups }; sharedGroups null means
// "all my groups" (the default for a new recipe).
function VisibilityPicker({ value, onChange }) {
	const { groups } = useMyGroups();
	const allIds = groups.map((g) => g._id);
	const selected = value.sharedGroups === null ? allIds : value.sharedGroups;
	const isPersonal = !value.isGlobalRecipy && selected.length === 0;

	const set = (next) => onChange({ ...value, ...next });
	const toggleGroup = (id) =>
		set({
			sharedGroups: selected.includes(id)
				? selected.filter((g) => g !== id)
				: [...selected, id],
		});

	return (
		<section className={classes.card}>
			<h2>מי יראה את המתכון?</h2>

			<label className={`${classes.option} ${value.isGlobalRecipy ? classes.on : ""}`}>
				<span className={classes.icon}>
					<PublicRounded fontSize="small" />
				</span>
				<span className={classes.text}>
					<strong>פתוח לכולם</strong>
					<small>יופיע בעמוד אקספלורר, וגם בכל הקבוצות שלך</small>
				</span>
				<input
					type="checkbox"
					checked={value.isGlobalRecipy}
					onChange={(e) =>
						set(
							e.target.checked
								? { isGlobalRecipy: true, sharedGroups: allIds }
								: { isGlobalRecipy: false },
						)
					}
				/>
			</label>

			<div className={`${classes.option} ${classes.groupsOption} ${selected.length ? classes.on : ""}`}>
				<div className={classes.groupsHead}>
					<span className={classes.icon}>
						<GroupsRounded fontSize="small" />
					</span>
					<span className={classes.text}>
						<strong>הקבוצות שלי</strong>
						<small>
							{groups.length
								? "יופיע בעמוד הבית של חברי הקבוצות המסומנות"
								: "עדיין אין לך קבוצות"}
						</small>
					</span>
				</div>
				{groups.length > 0 ? (
					<div className={classes.chips}>
						{groups.map((g) => (
							<label
								key={g._id}
								className={`${classes.chip} ${selected.includes(g._id) ? classes.chipOn : ""}`}>
								<input
									type="checkbox"
									checked={selected.includes(g._id)}
									onChange={() => toggleGroup(g._id)}
								/>
								{g.name}
							</label>
						))}
					</div>
				) : (
					<Link to="/groups" className={classes.link}>
						יצירת קבוצה
					</Link>
				)}
			</div>

			<label className={`${classes.option} ${isPersonal ? classes.on : ""}`}>
				<span className={classes.icon}>
					<LockRounded fontSize="small" />
				</span>
				<span className={classes.text}>
					<strong>אישי</strong>
					<small>רק את/ה רואה את המתכון</small>
				</span>
				<input
					type="checkbox"
					checked={isPersonal}
					onChange={(e) =>
						e.target.checked
							? set({ isGlobalRecipy: false, sharedGroups: [] })
							: set({ isGlobalRecipy: true, sharedGroups: allIds })
					}
				/>
			</label>
		</section>
	);
}

export default VisibilityPicker;
