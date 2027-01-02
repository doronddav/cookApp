import Header from "../header/Header"; // Use default import, not named import
import Menu from "../menu/Menu";
import Search from "../searchComp/Search";
import classes from "./main.module.scss";
import Categories from "../categories/Categories";
import categoriesData from "../../static/categories.json";
import RecipeBox from "../recipeBox/RecipeBox.jsx";
import { useMemo, useState } from "react";
import { useAuth } from "@clerk/react";
import GroupFilter from "../groupFilter/GroupFilter";
import { useMyGroups } from "../../utils/api";

const Main = ({
	recipes,
	displaySearchInput,
	filterdRecipes,
	setFilterdRecipes,
	searchFunc,
	setDisplaySearchInput,
	closePopup,
}) => {
	// const [sortByCategories, setSortByCategories] = useState;
	// const [searchInput,setSearchInput]=useState('')
	// const [filterdRecipes,setFilterdRecipes]= useState([])

	// const searchFunc=(e)=>{
	//   const inputValue = e.target.value
	//   // console.log(inputValue);

	//   const filtered=recipes.filter((recipe)=> recipe.Name.includes(inputValue))
	//   setFilterdRecipes(filtered)
	// }

	const { isSignedIn } = useAuth();
	const { groups } = useMyGroups();
	const [scope, setScope] = useState("all");
	// "all" = everything the server sent: mine, my groups', and old recipes.
	const shown = useMemo(() => {
		if (scope === "all") return recipes;
		if (scope === "mine") return recipes.filter((r) => r.isMine);
		return recipes.filter((r) => (r.sharedGroups || []).includes(scope));
	}, [recipes, scope]);
	const changeScope = (next) => {
		setScope(next);
		setFilterdRecipes([]);
	};

	return (
		<div className={classes.mainPage}>
			{isSignedIn && <GroupFilter groups={groups} value={scope} onChange={changeScope} />}
			{displaySearchInput && (
				<Search
					recipes={recipes}
					filterdRecipes={filterdRecipes}
					setFilterdRecipes={setFilterdRecipes}
					searchFunc={searchFunc}
				/>
			)}
			<Categories
				categoriesData={categoriesData}
				filterdRecipes={filterdRecipes}
				setFilterdRecipes={setFilterdRecipes}
				displaySearchInput={displaySearchInput}
				setDisplaySearchInput={setDisplaySearchInput}
				recipes={shown}
			/>
			<RecipeBox
				recipes={shown}
				filterdRecipes={filterdRecipes}
			/>
		</div>
	);
};

export default Main;
