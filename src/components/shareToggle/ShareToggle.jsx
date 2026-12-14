import PublicRounded from "@mui/icons-material/PublicRounded";
import LockRounded from "@mui/icons-material/LockRounded";
import classes from "./shareToggle.module.scss";

// "Share recipe" checkbox, shown at the end of the add and edit forms.
function ShareToggle({ checked, onChange }) {
	return (
		<label className={`${classes.toggle} ${checked ? classes.on : ""}`}>
			<span className={classes.icon}>
				{checked ? <PublicRounded fontSize="small" /> : <LockRounded fontSize="small" />}
			</span>
			<span className={classes.text}>
				<strong>שתף מתכון עם אחרים</strong>
				<small>{checked ? "המתכון יהיה גלוי למשתמשים אחרים" : "המתכון פרטי, רק אתם רואים אותו"}</small>
			</span>
			<input
				type="checkbox"
				name="isGlobalRecipy"
				checked={checked}
				onChange={(e) => onChange(e.target.checked)}
			/>
		</label>
	);
}

export default ShareToggle;
