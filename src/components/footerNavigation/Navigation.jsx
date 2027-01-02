import { Link, useLocation, useNavigate } from "react-router-dom";
import SearchRounded from "@mui/icons-material/SearchRounded";
import HomeRounded from "@mui/icons-material/HomeRounded";
import AddRounded from "@mui/icons-material/AddRounded";
import ExploreRounded from "@mui/icons-material/ExploreRounded";
import GroupsRounded from "@mui/icons-material/GroupsRounded";
import classes from "./navigation.module.scss";

const Navigation = ({ displaySearchInput, setDisplaySearchInput, setFilterdRecipes }) => {
	const { pathname } = useLocation();
	const navigate = useNavigate();

	const openSearchBox = () => {
		if (displaySearchInput) {
			setDisplaySearchInput(false);
			setFilterdRecipes([]);
		} else {
			if (pathname !== "/") navigate("/");
			setDisplaySearchInput(true);
		}
	};

	return (
		<nav className={classes.mainContainer} aria-label="ניווט ראשי">
			<Link
				to="/"
				aria-current={pathname === "/" && !displaySearchInput ? "page" : undefined}
				className={`${classes.item} ${pathname === "/" && !displaySearchInput ? classes.active : ""}`}>
				<HomeRounded aria-hidden="true" />
				<span>בית</span>
			</Link>

			<Link
				to="/explore"
				aria-current={pathname === "/explore" ? "page" : undefined}
				className={`${classes.item} ${pathname === "/explore" ? classes.active : ""}`}>
				<ExploreRounded aria-hidden="true" />
				<span>אקספלורר</span>
			</Link>

			<Link to="/add" className={classes.fab} aria-label="הוסף מתכון">
				<AddRounded fontSize="large" aria-hidden="true" />
			</Link>

			<button
				type="button"
				onClick={openSearchBox}
				aria-pressed={!!displaySearchInput}
				className={`${classes.item} ${displaySearchInput ? classes.active : ""}`}>
				<SearchRounded aria-hidden="true" />
				<span>חיפוש</span>
			</button>

			<Link
				to="/groups"
				aria-current={pathname.startsWith("/groups") ? "page" : undefined}
				className={`${classes.item} ${pathname.startsWith("/groups") ? classes.active : ""}`}>
				<GroupsRounded aria-hidden="true" />
				<span>קבוצות</span>
			</Link>
		</nav>
	);
};
export default Navigation;
