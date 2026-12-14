import IosShareRounded from "@mui/icons-material/IosShareRounded";

const ShareBtn = ({ openPopup, className }) => {
	const handleShareClick = async () => {
		const url = window.location.href;
		if (navigator.share) {
			try {
				await navigator.share({ url });
				return;
			} catch {
				/* user cancelled – fall back to copying */
			}
		}
		await navigator.clipboard?.writeText(url);
		openPopup();
	};

	return (
		<button type="button" className={className} onClick={handleShareClick} aria-label="שתף מתכון">
			<IosShareRounded fontSize="small" />
		</button>
	);
};
export default ShareBtn;
