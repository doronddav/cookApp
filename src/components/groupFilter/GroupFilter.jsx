import classes from "./groupFilter.module.scss";

// Home page filter: all (mine + my groups), only mine, or one group.
function GroupFilter({ groups, value, onChange }) {
	const options = [
		{ id: "all", name: "הכל" },
		{ id: "mine", name: "שלי" },
		...groups.map((g) => ({ id: g._id, name: g.name })),
	];
	return (
		<div className={classes.row} role="radiogroup" aria-label="סינון לפי קבוצה">
			{options.map((o) => (
				<button
					key={o.id}
					type="button"
					role="radio"
					aria-checked={value === o.id}
					className={`${classes.chip} ${value === o.id ? classes.on : ""}`}
					onClick={() => onChange(o.id)}>
					{o.name}
				</button>
			))}
		</div>
	);
}

export default GroupFilter;
