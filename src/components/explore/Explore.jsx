import { useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import ExploreRounded from "@mui/icons-material/ExploreRounded";
import RecipeBox from "../recipeBox/RecipeBox";
import { useApi } from "../../utils/api";
import classes from "./explore.module.scss";

// Every recipe that its owner opened to everyone.
function Explore() {
	const api = useApi();
	const { isLoaded } = useAuth();
	const [recipes, setRecipes] = useState(null);
	const [error, setError] = useState(false);

	useEffect(() => {
		if (!isLoaded) return;
		api("/recipes/explore")
			.then((d) => setRecipes(d.recipes))
			.catch(() => setError(true));
	}, [api, isLoaded]);

	return (
		<div className={classes.page}>
			<header className={classes.header}>
				<span className={classes.icon}>
					<ExploreRounded />
				</span>
				<div>
					<h1>אקספלורר</h1>
					<p>מתכונים שפתוחים לכולם</p>
				</div>
			</header>
			{error && <p className={classes.muted}>לא הצלחנו לטעון, נסו שוב</p>}
			{!error && recipes === null && <p className={classes.muted}>טוען…</p>}
			{recipes?.length === 0 && <p className={classes.muted}>עדיין אין מתכונים פתוחים לכולם</p>}
			{recipes?.length > 0 && <RecipeBox recipes={recipes} filterdRecipes={[]} showOwner />}
		</div>
	);
}

export default Explore;
