import { Link } from "react-router-dom";
import ChevronLeftRounded from "@mui/icons-material/ChevronLeftRounded";
import Categories from "../../static/categories.json";
import imgNotFound from "../../static/logos/Image_not_found.png";
import { displayName } from "../../utils/api";
import classes from "./recipeBox.module.scss";

const getImageForCategory = (recipeCategory) =>
	Categories.categories.find((c) => c.category === recipeCategory)?.image || imgNotFound;

const RecipeBox = ({ recipes, filterdRecipes, showOwner = false }) => {
	const recipeToDisplay = filterdRecipes.length > 0 ? filterdRecipes : recipes;

	return (
		<div className={classes.allRecipesContainer}>
			{recipeToDisplay.map((recipe, index) => (
				<Link to={`/recipe/${recipe.id}`} className={classes.recipeBox} key={recipe._id || index}>
					<img
						className={classes.mainImg}
						src={getImageForCategory(recipe.category)}
						alt={recipe.recipeName}
					/>
					<div className={classes.boxContent}>
						<h3>{recipe.recipeName}</h3>
						<p>{recipe.description}</p>
						{showOwner && recipe.owner && (
							<small className={classes.owner}>מאת {displayName(recipe.owner)}</small>
						)}
					</div>
					<ChevronLeftRounded className={classes.chevron} />
				</Link>
			))}
		</div>
	);
};

export default RecipeBox;
