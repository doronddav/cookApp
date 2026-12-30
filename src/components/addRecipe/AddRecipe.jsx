import { useLayoutEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AddRounded from "@mui/icons-material/AddRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import CategoryPicker from "../categoryPicker/CategoryPicker";
import IngredientRow from "../measure/IngredientRow";
import { toAmount } from "../../utils/measure";
import ImportRecipe from "./ImportRecipe";
import ShareToggle from "../shareToggle/ShareToggle";
import classes from "./addrecipe.module.scss";

const API_URL = import.meta.env.VITE_API_URL || "https://cook-server-e5on.onrender.com/recipes";
const emptyIngredient = () => ({ amount: "", unit: "", ing: "", optional: false });

const autoGrow = (e) => {
	e.target.style.height = "auto";
	e.target.style.height = `${e.target.scrollHeight}px`;
};

function AddRecipe({ recipes }) {
	const navigate = useNavigate();
	const { key: visitKey } = useLocation();
	const [recipeName, setRecipeName] = useState("");
	const [description, setDescription] = useState("");
	const [category, setCategory] = useState("");
	const [ingredients, setIngredients] = useState([emptyIngredient(), emptyIngredient()]);
	const [method, setMethod] = useState(["", ""]);
	const [img, setImg] = useState("");
	const [isGlobalRecipy, setIsGlobalRecipy] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	// Always open at the top. The router keeps the previous page's scroll position, and
	// tapping "add recipe" while already here only changes the location key.
	useLayoutEffect(() => {
		window.scrollTo(0, 0);
	}, [visitKey]);

	const updateIngredient = (index, next) =>
		setIngredients((list) => list.map((item, i) => (i === index ? next : item)));
	const removeIngredient = (index) =>
		setIngredients((list) => list.filter((_, i) => i !== index));
	const updateStep = (index, text) =>
		setMethod((list) => list.map((s, i) => (i === index ? text : s)));
	const removeStep = (index) => setMethod((list) => list.filter((_, i) => i !== index));

	const applyImport = (r) => {
		setRecipeName(r.recipeName || "");
		setDescription(r.description || "");
		setCategory(r.category || "");
		setImg(r.img || "");
		setIngredients(
			r.ingredients?.length
				? r.ingredients.map((i) => ({
					amount: i.amount > 0 ? i.amount : "",
					unit: i.unit || "",
					ing: i.ing,
					optional: i.optional === true,
				}))
				: [emptyIngredient()]
		);
		setMethod(r.method?.length ? r.method : [""]);
		// let the auto-growing textareas size themselves to the imported text
		requestAnimationFrame(() =>
			document.querySelectorAll("form textarea").forEach((t) => autoGrow({ target: t }))
		);
	};

	const addRecipeToDB = async (e) => {
		e.preventDefault();
		if (!recipeName.trim()) return;
		setSaving(true);
		setError("");

		const payload = {
			id: recipes.length + 1,
			recipeName: recipeName.trim(),
			img,
			isGlobalRecipy,
			description: description.trim(),
			author: "",
			category,
			ingredients: ingredients
				.filter((i) => i.ing.trim())
				.map((i) => ({
					amount: toAmount(i.amount) || 0,
					unit: i.unit,
					ing: i.ing.trim(),
					optional: i.optional === true,
				})),
			method: method.map((s) => s.trim()).filter(Boolean),
		};

		try {
			const res = await fetch(API_URL, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});
			if (!res.ok) throw new Error(`השמירה נכשלה (${res.status})`);
			navigate("/");
		} catch (err) {
			console.error(err);
			setError(err.message || "השמירה נכשלה, נסו שוב");
		} finally {
			setSaving(false);
		}
	};

	return (
		<form className={classes.page} onSubmit={addRecipeToDB}>
			<header className={classes.pageHeader}>
				<h1>מתכון חדש</h1>
				<p>מלאו את הפרטים, ואנחנו נדאג לשאר</p>
			</header>

			<ImportRecipe apiUrl={API_URL} onImported={applyImport} />

			<section className={classes.card}>
				<h2 className={classes.cardTitle}>
					<span>1</span>פרטי המנה
				</h2>
				<label className={classes.field}>
					<span>שם המנה</span>
					<input
						type="text"
						id="name"
						name="name"
						value={recipeName}
						onChange={(e) => setRecipeName(e.target.value)}
						placeholder="למשל: פסטה ברוטב עגבניות"
						required
					/>
				</label>
				<label className={classes.field}>
					<span>תיאור קצר</span>
					<textarea
						rows="2"
						id="description"
						name="description"
						value={description}
						onInput={autoGrow}
						onChange={(e) => setDescription(e.target.value)}
						placeholder="מה מיוחד במנה הזאת?"
					/>
				</label>
				<div className={classes.field}>
					<span>קטגוריה</span>
					<CategoryPicker value={category} onChange={setCategory} />
				</div>
			</section>

			<section className={classes.card}>
				<h2 className={classes.cardTitle}>
					<span>2</span>מצרכים
				</h2>
				<p className={classes.hint}>
					בחרו כוס, כף או כפית כדי להוסיף כמויות כמו ½ או ¾
				</p>
				<div className={classes.list}>
					{ingredients.map((item, index) => (
						<IngredientRow
							key={index}
							index={index}
							value={item}
							onChange={(next) => updateIngredient(index, next)}
							onRemove={() => removeIngredient(index)}
							canRemove={ingredients.length > 1}
						/>
					))}
				</div>
				<button
					type="button"
					className={classes.addBtn}
					onClick={() => setIngredients((list) => [...list, emptyIngredient()])}>
					<AddRounded fontSize="small" />
					הוסף מצרך
				</button>
			</section>

			<section className={classes.card}>
				<h2 className={classes.cardTitle}>
					<span>3</span>אופן ההכנה
				</h2>
				<ol className={classes.steps}>
					{method.map((step, index) => (
						<li key={index} className={classes.step}>
							<span className={classes.stepNum}>{index + 1}</span>
							<textarea
								rows="1"
								value={step}
								onInput={autoGrow}
								onChange={(e) => updateStep(index, e.target.value)}
								placeholder={index === 0 ? "למשל: מחממים תנור ל-180°" : "השלב הבא…"}
							/>
							{method.length > 1 && (
								<button
									type="button"
									className={classes.iconBtn}
									onClick={() => removeStep(index)}
									aria-label="מחק שלב">
									<DeleteOutlineRounded fontSize="small" />
								</button>
							)}
						</li>
					))}
				</ol>
				<button
					type="button"
					className={classes.addBtn}
					onClick={() => setMethod((list) => [...list, ""])}>
					<AddRounded fontSize="small" />
					הוסף שלב
				</button>
			</section>

			<ShareToggle checked={isGlobalRecipy} onChange={setIsGlobalRecipy} />

			{error && <p className={classes.error}>{error}</p>}

			<div className={classes.submitBar}>
				<button
					type="submit"
					className={classes.submitBtn}
					disabled={saving || !recipeName.trim()}>
					<CheckRounded fontSize="small" />
					{saving ? "שומר…" : "שמור מתכון"}
				</button>
			</div>
		</form>
	);
}

export default AddRecipe;
