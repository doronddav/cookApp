import { useId } from "react";

const CUP_BODY = "M9 10 H33 L30.5 41 Q30.3 43 28.3 43 H13.7 Q11.7 43 11.5 41 Z";

/**
 * A measuring cup or spoon drawn in SVG, filled up to `fraction` (0–1).
 * kind: "cup" | "tbsp" | "tsp"
 */
const MeasureIcon = ({ kind = "cup", fraction = 1, size = 40, title }) => {
	const clipId = useId().replace(/:/g, "");
	const f = Math.max(0, Math.min(1, fraction));

	if (kind === "cup") {
		const top = 12;
		const bottom = 43;
		const h = (bottom - top) * f;
		return (
			<svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={title}>
				<defs>
					<clipPath id={clipId}>
						<path d={CUP_BODY} />
					</clipPath>
				</defs>
				<rect
					x="0"
					y={bottom - h}
					width="48"
					height={h}
					fill="var(--brand)"
					clipPath={`url(#${clipId})`}
				/>
				<path d={CUP_BODY} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
				<path
					d="M33 16 H38 Q42 16 42 20 V27 Q42 31 38 31 H31.8"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.2"
					strokeLinecap="round"
				/>
				{[0.25, 0.5, 0.75].map((t) => (
					<line
						key={t}
						x1="13"
						x2={t === 0.5 ? 19 : 16.5}
						y1={bottom - (bottom - top) * t}
						y2={bottom - (bottom - top) * t}
						stroke="currentColor"
						strokeWidth="1.6"
						strokeLinecap="round"
						opacity="0.55"
					/>
				))}
			</svg>
		);
	}

	// spoon: tablespoon has a bigger bowl than teaspoon
	const big = kind === "tbsp";
	const rx = big ? 11 : 8.5;
	const ry = big ? 8.5 : 6.5;
	const cx = 4 + rx;
	const cy = 24;
	const left = cx - rx;
	return (
		<svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={title}>
			<defs>
				<clipPath id={clipId}>
					<ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
				</clipPath>
			</defs>
			<rect
				x={left}
				y="0"
				width={rx * 2 * f}
				height="48"
				fill="var(--brand)"
				clipPath={`url(#${clipId})`}
			/>
			<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="currentColor" strokeWidth="2.2" />
			<path
				d={`M${cx + rx - 0.5} ${cy} H44`}
				stroke="currentColor"
				strokeWidth={big ? 3.4 : 2.8}
				strokeLinecap="round"
			/>
		</svg>
	);
};

export default MeasureIcon;
