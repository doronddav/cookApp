import SearchRounded from "@mui/icons-material/SearchRounded";
import classes from "./search.module.scss";

const Search = ({ searchFunc }) => {
	return (
		<div className={classes.search}>
			<SearchRounded />
			<input
				type="search"
				className={classes.searchInput}
				name="searchInput"
				onChange={searchFunc}
				placeholder="חיפוש מתכון…"
				autoFocus
			/>
		</div>
	);
};
export default Search;
