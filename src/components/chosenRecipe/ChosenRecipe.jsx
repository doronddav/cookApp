import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import EditRounded from "@mui/icons-material/EditRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import ShareBtn from "../shareBtn/ShareBtn";
import PopUp from "../popUp/PopUp";
import IngredientRow from "../measure/IngredientRow";
import CategoryPicker from "../categoryPicker/CategoryPicker";
import VisibilityPicker from "../visibility/VisibilityPicker";
import { useAuth } from "@clerk/react";
import { displayName, useApi } from "../../utils/api";
import Categories from "../../static/categories.json";
import imgNotFound from "../../static/logos/Image_not_found.png";
import { formatIngredient, toAmount } from "../../utils/measure";
import classes from "./chosenRecipe.module.scss";

const ChosenRecipe = ({ recipes, reloadRecipes, openPopup, closePopup, isPopupVisible }) => {
	const { recipeId } = useParams();
	const api = useApi();
	const { isLoaded, isSignedIn } = useAuth();
	const [notFound, setNotFound] = useState(false);
	const [tempRecipe, setTempRecipe] = useState(null);
	const [isEditing, setIsEditing] = useState(false);
	const [draft, setDraft] = useState(null);
	const [saving, setSaving] = useState(false);
	const recipe = tempRecipe
		? tempRecipe[0]
		: recipes.find((r) => String(r.id) === String(recipeId));
	// Owners edit their recipes; old recipes without an owner stay open to
	// any signed-in user.
	const canEdit = isSignedIn && recipe && (recipe.isMine || !recipe.owner);

	useEffect(() => {
		if (isLoaded) getRecipeById(recipeId);
	}, [recipeId, isLoaded, isSignedIn]);

	useEffect(() => {
		if (isPopupVisible) {
			const timeoutId = setTimeout(closePopup, 1500);
			return () => clearTimeout(timeoutId);
		}
	}, [isPopupVisible, closePopup]);

	const getRecipeById = async (id) => {
		try {
			setNotFound(false);
			const data = await api(`/recipes/getRecipeById/${id}`);
			setTempRecipe(data.recipe);
		} catch (err) {
			console.error("Error:", err);
			if (err.status === 404) setNotFound(true);
		}
	};

	const startEditing = () => {
		setDraft({
			...recipe,
			ingredients: (recipe.ingredients || []).map((ing) => ({ unit: "", ...ing })),
			method: [...(recipe.method || [])],
			isGlobalRecipy: recipe.isGlobalRecipy === true,
			sharedGroups: (recipe.sharedGroups || []).map(String),
		});
		setIsEditing(true);
	};

	const handleUpdateRecipe = async (e) => {
		e.preventDefault();
		setSaving(true);
		const { owner, isMine, _id, ...rest } = draft;
		const body = {
			...rest,
			ingredients: draft.ingredients.map((ing) => ({
				...ing,
				amount: toAmount(ing.amount) || 0,
			})),
		};
		try {
			const data = await api(`/recipes/${recipeId}`, { method: "PUT", body });
			setTempRecipe([data.recipe]);
			reloadRecipes?.();
			setIsEditing(false);
		} catch (err) {
			console.error(err);
			alert(err.status === 403 ? "רק מי שהוסיף את המתכון יכול לערוך אותו" : "העדכון נכשל");
		} finally {
			setSaving(false);
		}
	};

	const heroImg =
		Categories.categories.find((c) => c.category === recipe?.category)?.image || imgNotFound;

	if (!recipe && notFound) {
		return <div className={classes.loading}>המתכון לא נמצא, או שאין לך הרשאה לראות אותו</div>;
	}

	if (!recipe) {
		return <div className={classes.loading}>טוען מתכון…</div>;
	}

	if (isEditing && draft) {
		const setIngredient = (idx, next) =>
			setDraft({
				...draft,
				ingredients: draft.ingredients.map((it, j) => (j === idx ? next : it)),
			});
		return (
			<form onSubmit={handleUpdateRecipe} className={classes.page}>
				<div className={classes.editHeader}>
					<h1>עריכת מתכון</h1>
					<button
						type="button"
						className={classes.roundBtn}
						onClick={() => setIsEditing(false)}
						aria-label="סגור">
						<CloseRounded />
					</button>
				</div>

				<section className={classes.card}>
					<label className={classes.field}>
						<span>שם המנה</span>
						<input
							value={draft.recipeName}
							onChange={(e) => setDraft({ ...draft, recipeName: e.target.value })}
						/>
					</label>
					<label className={classes.field}>
						<span>תיאור</span>
						<textarea
							rows="2"
							value={draft.description || ""}
							onChange={(e) => setDraft({ ...draft, description: e.target.value })}
						/>
					</label>
					<div className={classes.field}>
						<span>קטגוריה</span>
						<CategoryPicker
							value={draft.category || ""}
							onChange={(category) => setDraft({ ...draft, category })}
						/>
					</div>
				</section>

				<section className={classes.card}>
					<h2 className={classes.sectionTitle}>מצרכים</h2>
					{draft.ingredients.map((ing, idx) => (
						<IngredientRow
							key={idx}
							index={idx}
							value={ing}
							onChange={(next) => setIngredient(idx, next)}
							onRemove={() =>
								setDraft({
									...draft,
									ingredients: draft.ingredients.filter((_, j) => j !== idx),
								})
							}
						/>
					))}
					<button
						type="button"
						className={classes.addBtn}
						onClick={() =>
							setDraft({
								...draft,
								ingredients: [...draft.ingredients, { amount: "", unit: "", ing: "", optional: false }],
							})
						}>
						+ הוסף מצרך
					</button>
				</section>

				<section className={classes.card}>
					<h2 className={classes.sectionTitle}>אופן ההכנה</h2>
					{draft.method.map((step, idx) => (
						<textarea
							key={idx}
							rows="2"
							value={step}
							onChange={(e) =>
								setDraft({
									...draft,
									method: draft.method.map((s, j) => (j === idx ? e.target.value : s)),
								})
							}
						/>
					))}
				</section>

				<VisibilityPicker
					value={{ isGlobalRecipy: draft.isGlobalRecipy, sharedGroups: draft.sharedGroups }}
					onChange={(v) => setDraft({ ...draft, ...v })}
				/>

				<div className={classes.submitBar}>
					<button className={classes.submitBtn} disabled={saving}>
						<CheckRounded fontSize="small" />
						{saving ? "שומר…" : "שמור שינויים"}
					</button>
				</div>
			</form>
		);
	}

	const required = (recipe.ingredients || []).filter((ing) => !ing.optional);
	const optional = (recipe.ingredients || []).filter((ing) => ing.optional);
	const ingredientList = (items) => (
		<ul className={classes.ingList}>
			{items.map((ing, idx) => (
				<li key={idx}>
					<span className={classes.ingName}>{ing.ing}</span>
					<span className={classes.ingAmount}>{formatIngredient(ing)}</span>
				</li>
			))}
		</ul>
	);

	return (
		<article className={classes.page}>
			<div className={classes.hero}>
				<img src={heroImg} alt="" />
				<div className={classes.heroActions}>
					<ShareBtn openPopup={openPopup} className={classes.roundBtn} />
					{canEdit && (
						<button
							type="button"
							className={classes.roundBtn}
							onClick={startEditing}
							aria-label="ערוך מתכון">
							<EditRounded fontSize="small" />
						</button>
					)}
				</div>
				{isPopupVisible && <PopUp>הקישור הועתק, אפשר לשתף</PopUp>}
			</div>

			<div className={classes.titleCard}>
				<h1>{recipe.recipeName}</h1>
				{recipe.description && <p>{recipe.description}</p>}
				{recipe.owner && typeof recipe.owner === "object" && (
					<p className={classes.byline}>מאת {displayName(recipe.owner)}</p>
				)}
			</div>

			<section className={classes.card}>
				<h2 className={classes.sectionTitle}>
					מצרכים <small>{required.length}</small>
				</h2>
				{ingredientList(required)}
				{optional.length > 0 && (
					<div className={classes.optionalBox}>
						<h3>
							אופציונלי <small>לא חובה, אפשר להוסיף לפי הטעם</small>
						</h3>
						{ingredientList(optional)}
					</div>
				)}
			</section>

			<section className={classes.card}>
				<h2 className={classes.sectionTitle}>אופן ההכנה</h2>
				<ol className={classes.steps}>
					{recipe.method?.map((step, idx) => (
						<li key={idx}>
							<span>{idx + 1}</span>
							<p>{step}</p>
						</li>
					))}
				</ol>
			</section>
		</article>
	);
};

export default ChosenRecipe;
