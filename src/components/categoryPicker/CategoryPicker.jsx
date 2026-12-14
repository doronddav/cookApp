import categoriesData from "../../static/categories.json";
import classes from "./categoryPicker.module.scss";

/** Wrapping grid of category chips (cartoon image + name). Tap again to clear. */
const CategoryPicker = ({ value, onChange }) => (
	<div className={classes.grid} role="radiogroup" aria-label="קטגוריה">
		{categoriesData.categories.map((c) => {
			const selected = value === c.category;
			return (
				<button
					key={c.category}
					type="button"
					role="radio"
					aria-checked={selected}
					className={`${classes.chip} ${selected ? classes.active : ""}`}
					onClick={() => onChange(selected ? "" : c.category)}>
					<img src={c.image} alt="" />
					<span>{c.name}</span>
				</button>
			);
		})}
	</div>
);

export default CategoryPicker;
