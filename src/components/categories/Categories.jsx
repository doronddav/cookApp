import { useMemo } from "react";
import classes from "./categories.module.scss";

// Always shown first, whether or not it has recipes yet.
const PINNED_CATEGORY = "baby";

const normalize = (value) => (typeof value === "string" ? value.toLowerCase() : "");

const Categories = ({ categoriesData, setFilterdRecipes, setDisplaySearchInput, recipes }) => {
	// Order: baby first, then categories that have recipes, then empty ones (disabled).
	const sortedCategories = useMemo(() => {
		const counts = {};
		recipes.forEach((recipe) => {
			const key = normalize(recipe.category);
			if (key) counts[key] = (counts[key] || 0) + 1;
		});
		// Until the recipes arrive from the server, don't mark anything as empty.
		const loaded = recipes.length > 0;
		const withCount = categoriesData.categories.map((c) => ({
			...c,
			count: counts[normalize(c.category)] || 0,
			disabled: loaded && !counts[normalize(c.category)],
		}));
		const pinned = withCount.filter((c) => c.category === PINNED_CATEGORY);
		const rest = withCount.filter((c) => c.category !== PINNED_CATEGORY);
		return [
			...pinned,
			...rest.filter((c) => !c.disabled),
			...rest.filter((c) => c.disabled),
		];
	}, [categoriesData, recipes]);

	const filterByCategoryFunc = (categoryName) => {
		setDisplaySearchInput(false);
		setFilterdRecipes(
			recipes.filter((recipe) => normalize(recipe.category) === normalize(categoryName)),
		);
	};

	return (
		<div className={classes.categoriesContainer}>
			<div className={classes.scrollableContent}>
				{sortedCategories.map((category) => (
					<button
						type="button"
						key={category.category}
						disabled={category.disabled}
						onClick={() => filterByCategoryFunc(category.category)}
						className={classes.categoryBox}
						title={category.disabled ? "אין עדיין מתכונים בקטגוריה הזו" : undefined}>
						<img src={category.image} alt={category.name} />
						<h2>{category.name}</h2>
					</button>
				))}
			</div>
		</div>
	);
};

export default Categories;
