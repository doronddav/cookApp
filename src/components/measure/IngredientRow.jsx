import AddRounded from "@mui/icons-material/AddRounded";
import RemoveRounded from "@mui/icons-material/RemoveRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import MeasureIcon from "./MeasureIcon";
import {
	FRACTIONS,
	PLAIN_UNITS,
	UNITS,
	formatIngredient,
	isPlainUnit,
	splitAmount,
	toAmount,
} from "../../utils/measure";
import classes from "./ingredientRow.module.scss";

const IngredientRow = ({ index, value, onChange, onRemove, canRemove = true }) => {
	const { amount = "", unit = "", ing = "", optional = false } = value;
	const { whole, fraction } = splitAmount(amount);
	const plain = isPlainUnit(unit);
	const unitDef = UNITS.find((u) => u.id === unit) || UNITS[0];

	const update = (patch) => onChange({ ...value, ...patch });
	const setAmount = (w, fr) => {
		const total = Math.max(0, w) + fr;
		update({ amount: total > 0 ? total : "" });
	};

	return (
		<div className={classes.row}>
			<div className={classes.mainLine}>
				<span className={classes.index}>{index + 1}</span>
				<input
					className={classes.ingInput}
					type="text"
					id={`ing-${index}`}
					name={`ing-${index}`}
					placeholder="מצרך"
					value={ing}
					onChange={(e) => update({ ing: e.target.value })}
				/>
				{!plain ? (
					<span className={classes.preview} aria-live="polite">
						{formatIngredient({ amount, unit }) || unitDef.label}
					</span>
				) : (
					<input
						className={classes.amountInput}
						type="number"
						inputMode="decimal"
						step="any"
						min="0"
						id={`amount-${index}`}
						name={`amount-${index}`}
						placeholder={unit ? PLAIN_UNITS.find((u) => u.id === unit).label : "כמות"}
						value={amount}
						onChange={(e) => update({ amount: toAmount(e.target.value) })}
					/>
				)}
				{canRemove && (
					<button
						type="button"
						className={classes.iconBtn}
						onClick={onRemove}
						aria-label="מחק מצרך">
						<DeleteOutlineRounded fontSize="small" />
					</button>
				)}
			</div>

			<div className={classes.units} role="radiogroup" aria-label="יחידת מידה">
				{UNITS.map((u) => (
					<button
						key={u.id || "none"}
						type="button"
						role="radio"
						aria-checked={u.id ? unit === u.id : plain}
						className={`${classes.unitChip} ${
							(u.id ? unit === u.id : plain) ? classes.active : ""
						}`}
						onClick={() => (u.id || !plain) && update({ unit: u.id })}>
						{u.id && <MeasureIcon kind={u.id} fraction={1} size={20} />}
						{u.label}
					</button>
				))}
			</div>

			{plain && (
				<div className={classes.subUnits} role="radiogroup" aria-label="סוג יחידה">
					{PLAIN_UNITS.map((u) => (
						<button
							key={u.id || "count"}
							type="button"
							role="radio"
							aria-checked={unit === u.id}
							className={`${classes.subChip} ${unit === u.id ? classes.active : ""}`}
							onClick={() => update({ unit: u.id })}>
							{u.label}
						</button>
					))}
				</div>
			)}

			{!plain && (
				<div className={classes.measure}>
					<div className={classes.stepper}>
						<button
							type="button"
							aria-label="הוסף שלם"
							onClick={() => setAmount(whole + 1, fraction)}>
							<AddRounded fontSize="small" />
						</button>
						<span>
							{whole}
							<small>{whole === 1 ? unitDef.label : unitDef.plural}</small>
						</span>
						<button
							type="button"
							aria-label="הורד שלם"
							disabled={whole === 0}
							onClick={() => setAmount(whole - 1, fraction)}>
							<RemoveRounded fontSize="small" />
						</button>
					</div>

					<div className={classes.fractions}>
						{FRACTIONS.map((f) => {
							const selected = Math.abs(fraction - f.value) < 0.02;
							return (
								<button
									key={f.label}
									type="button"
									aria-pressed={selected}
									className={`${classes.fractionChip} ${selected ? classes.active : ""}`}
									onClick={() => setAmount(whole, selected ? 0 : f.value)}>
									<MeasureIcon
										kind={unit}
										fraction={f.value}
										size={34}
										title={`${f.label} ${unitDef.label}`}
									/>
									<span>{f.label}</span>
								</button>
							);
						})}
					</div>
				</div>
			)}

			<label className={`${classes.optional} ${optional ? classes.optionalOn : ""}`}>
				<input
					type="checkbox"
					name={`optional-${index}`}
					checked={optional}
					onChange={(e) => update({ optional: e.target.checked })}
				/>
				אופציונלי (לא חובה)
			</label>
		</div>
	);
};

export default IngredientRow;
