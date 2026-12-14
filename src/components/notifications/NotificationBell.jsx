import { useEffect, useRef, useState } from "react";
import NotificationsNoneRounded from "@mui/icons-material/NotificationsNoneRounded";
import NotificationsActiveRounded from "@mui/icons-material/NotificationsActiveRounded";
import NotificationsOffRounded from "@mui/icons-material/NotificationsOffRounded";
import classes from "./notificationBell.module.scss";

const SERVER_URL = (
	import.meta.env.VITE_API_URL || "https://cook-server-e5on.onrender.com/recipes"
).replace(/\/recipes\/?$/, "");

const isIOS = () =>
	/iphone|ipad|ipod/i.test(navigator.userAgent) ||
	(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () =>
	window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const pushSupported = () =>
	"serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const urlBase64ToUint8Array = (base64) => {
	const padding = "=".repeat((4 - (base64.length % 4)) % 4);
	const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
	return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
};

const getRegistration = async () => {
	const reg = await navigator.serviceWorker.getRegistration();
	if (!reg) throw new Error("האפליקציה עדיין נטענת, נסו שוב בעוד רגע");
	return navigator.serviceWorker.ready;
};

const post = (path, body) =>
	fetch(`${SERVER_URL}${path}`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});

function NotificationBell() {
	// "off" | "on" | "blocked" | "busy"
	const [state, setState] = useState("off");
	const [message, setMessage] = useState("");
	const timer = useRef();

	const say = (text, ms = 4500) => {
		clearTimeout(timer.current);
		setMessage(text);
		if (ms) timer.current = setTimeout(() => setMessage(""), ms);
	};

	useEffect(() => {
		if (!pushSupported()) return;
		if (Notification.permission === "denied") setState("blocked");
		navigator.serviceWorker
			.getRegistration()
			.then((reg) => reg?.pushManager.getSubscription())
			.then((sub) => sub && setState("on"))
			.catch(() => {});
		return () => clearTimeout(timer.current);
	}, []);

	const subscribe = async () => {
		const permission = await Notification.requestPermission();
		if (permission !== "granted") {
			setState(permission === "denied" ? "blocked" : "off");
			say(
				permission === "denied"
					? "ההתראות חסומות. אפשר להפעיל אותן בהגדרות הטלפון"
					: "לא אישרתם התראות",
			);
			return;
		}
		const reg = await getRegistration();
		const keyRes = await fetch(`${SERVER_URL}/push/public-key`);
		const keyJson = await keyRes.json().catch(() => ({}));
		if (!keyRes.ok) throw new Error(keyJson.message || "השרת לא זמין כרגע");
		const sub =
			(await reg.pushManager.getSubscription()) ||
			(await reg.pushManager.subscribe({
				userVisibleOnly: true,
				applicationServerKey: urlBase64ToUint8Array(keyJson.data.publicKey),
			}));
		const res = await post("/push/subscribe", sub.toJSON());
		if (!res.ok) throw new Error("ההרשמה להתראות נכשלה");
		setState("on");
		say("מעולה! תקבלו הצעה למתכון בכל יום חמישי ב-16:00");
	};

	const unsubscribe = async () => {
		const reg = await navigator.serviceWorker.getRegistration();
		const sub = await reg?.pushManager.getSubscription();
		if (sub) {
			await post("/push/unsubscribe", { endpoint: sub.endpoint }).catch(() => {});
			await sub.unsubscribe();
		}
		setState("off");
		say("ההתראות כובו");
	};

	const onClick = async () => {
		if (state === "busy") return;
		if (isIOS() && !isStandalone()) {
			say("באייפון: לחצו על כפתור השיתוף ⬆️ ואז \"הוסף למסך הבית\", ופתחו את האפליקציה משם", 9000);
			return;
		}
		if (!pushSupported()) {
			say("הדפדפן הזה לא תומך בהתראות");
			return;
		}
		if (state === "blocked" && Notification.permission === "denied") {
			say("ההתראות חסומות. אפשר להפעיל אותן בהגדרות הטלפון עבור האפליקציה");
			return;
		}
		const prev = state;
		setState("busy");
		try {
			if (prev === "on") await unsubscribe();
			else await subscribe();
		} catch (err) {
			console.error(err);
			setState(prev);
			say(err.message || "משהו השתבש, נסו שוב");
		}
	};

	const Icon =
		state === "on"
			? NotificationsActiveRounded
			: state === "blocked"
			? NotificationsOffRounded
			: NotificationsNoneRounded;

	return (
		<>
			<button
				type="button"
				className={`${classes.bell} ${state === "on" ? classes.on : ""} ${
					state === "busy" ? classes.busy : ""
				}`}
				onClick={onClick}
				aria-label={state === "on" ? "כבה התראות" : "הפעל התראות"}
				title={state === "on" ? "התראות פעילות" : "הפעל התראות"}>
				<Icon fontSize="small" />
			</button>
			{message && (
				<div className={classes.toast} role="status" onClick={() => setMessage("")}>
					{message}
				</div>
			)}
		</>
	);
}

export default NotificationBell;
