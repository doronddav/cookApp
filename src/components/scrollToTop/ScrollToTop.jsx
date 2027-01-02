import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// The router keeps the previous page's scroll position, so every page opens at the top here.
// `key` also changes when tapping a link to the current page. The one exception is going
// back between other pages (e.g. recipe -> home), where the browser returns to the same spot.
const ScrollToTop = () => {
	const { key, pathname } = useLocation();
	const navigationType = useNavigationType();
	const previous = useRef(null);

	useLayoutEffect(() => {
		const from = previous.current;
		previous.current = { key, pathname };
		if (!from || from.key === key) return;
		const isBack = navigationType === "POP";
		if (isBack && from.pathname !== "/add" && pathname !== "/add") return;
		window.scrollTo(0, 0);
		if (!isBack) return;
		// the browser restores its saved position just after a back navigation: override it
		const reset = () => window.scrollTo(0, 0);
		const frame = requestAnimationFrame(() => requestAnimationFrame(reset));
		return () => cancelAnimationFrame(frame);
	}, [key, pathname, navigationType]);

	return null;
};

export default ScrollToTop;
