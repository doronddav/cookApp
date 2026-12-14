import { useRef, useState } from "react";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";
import PhotoCameraRounded from "@mui/icons-material/PhotoCameraRounded";
import LinkRounded from "@mui/icons-material/LinkRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import classes from "./importRecipe.module.scss";

// Shrink the photo before upload: faster, and well within the free-tier limits.
const compressImage = (file, maxSide = 1600, quality = 0.85) =>
	new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
			const canvas = document.createElement("canvas");
			canvas.width = Math.round(img.width * scale);
			canvas.height = Math.round(img.height * scale);
			canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
			URL.revokeObjectURL(url);
			resolve(canvas.toDataURL("image/jpeg", quality));
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error("לא הצלחתי לקרוא את התמונה"));
		};
		img.src = url;
	});

function ImportRecipe({ apiUrl, onImported }) {
	const fileRef = useRef(null);
	const [open, setOpen] = useState(false);
	const [link, setLink] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const send = async (body) => {
		setLoading(true);
		setError("");
		try {
			const res = await fetch(`${apiUrl}/import`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body),
			});
			const json = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(json.message || `הייבוא נכשל (${res.status})`);
			onImported(json.data.recipe);
			setOpen(false);
			setLink("");
		} catch (err) {
			console.error(err);
			setError(err.message || "הייבוא נכשל, נסו שוב");
		} finally {
			setLoading(false);
		}
	};

	const onFile = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		try {
			const dataUrl = await compressImage(file);
			await send({ image: dataUrl, mimeType: "image/jpeg" });
		} catch (err) {
			setError(err.message);
		}
	};

	const onLink = (e) => {
		e.preventDefault();
		if (link.trim()) send({ url: link.trim() });
	};

	if (!open) {
		return (
			<button type="button" className={classes.trigger} onClick={() => setOpen(true)}>
				<AutoAwesomeRounded fontSize="small" />
				ייבוא מתכון מתמונה או קישור
			</button>
		);
	}

	return (
		<section className={classes.panel}>
			<div className={classes.head}>
				<h2>
					<AutoAwesomeRounded fontSize="small" />
					ייבוא אוטומטי
				</h2>
				<button
					type="button"
					className={classes.close}
					onClick={() => setOpen(false)}
					disabled={loading}
					aria-label="סגור">
					<CloseRounded fontSize="small" />
				</button>
			</div>

			{loading ? (
				<div className={classes.loading}>
					<span className={classes.spinner} />
					קורא את המתכון… זה לוקח כמה שניות
				</div>
			) : (
				<>
					<button
						type="button"
						className={classes.option}
						onClick={() => fileRef.current?.click()}>
						<PhotoCameraRounded />
						צלמו או בחרו תמונה של מתכון
					</button>
					<input
						ref={fileRef}
						type="file"
						accept="image/*"
						hidden
						onChange={onFile}
					/>

					<div className={classes.or}>או</div>

					{/* a div, not a nested <form>: this sits inside the add-recipe form */}
					<div className={classes.linkRow}>
						<LinkRounded className={classes.linkIcon} />
						<input
							type="url"
							dir="ltr"
							inputMode="url"
							placeholder="https://..."
							value={link}
							onChange={(e) => setLink(e.target.value)}
							onKeyDown={(e) => e.key === "Enter" && onLink(e)}
						/>
						<button type="button" onClick={onLink} disabled={!link.trim()}>
							ייבוא
						</button>
					</div>
				</>
			)}

			{error && <p className={classes.error}>{error}</p>}
			<p className={classes.note}>אחרי הייבוא אפשר לתקן הכל לפני השמירה</p>
		</section>
	);
}

export default ImportRecipe;
