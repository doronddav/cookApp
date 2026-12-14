import { Link, useLocation, useNavigate } from "react-router-dom";
import SearchRounded from "@mui/icons-material/SearchRounded";
import HomeRounded from "@mui/icons-material/HomeRounded";
import AddRounded from "@mui/icons-material/AddRounded";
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
		<nav className={classes.mainContainer}>
			<Link
				to="/"
				className={`${classes.item} ${pathname === "/" && !displaySearchInput ? classes.active : ""}`}>
				<HomeRounded />
				<span>בית</span>
			</Link>

			<Link to="/add" className={classes.fab} aria-label="הוסף מתכון">
				<AddRounded fontSize="large" />
			</Link>

			<button
				type="button"
				onClick={openSearchBox}
				className={`${classes.item} ${displaySearchInput ? classes.active : ""}`}>
				<SearchRounded />
				<span>חיפוש</span>
			</button>
		</nav>
	);
};
export default Navigation;
