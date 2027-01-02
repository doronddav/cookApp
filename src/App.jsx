import { useEffect, useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import classes from "./App.module.scss";
import Main from "./components/main/MainPage.jsx";
import Header from "./components/header/Header.jsx";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import ChosenRecipe from "./components/chosenRecipe/ChosenRecipe";
import mockrecipes from "./static/recipes.json";
import Navigation from "./components/footerNavigation/Navigation";
import AddRecipe from "./components/addRecipe/AddRecipe";
import Profile from "./components/profile/Profile";
import ScrollToTop from "./components/scrollToTop/ScrollToTop";
import Explore from "./components/explore/Explore";
import Groups from "./components/groups/Groups";
import GroupPage from "./components/groups/GroupPage";
import { useAuth } from "@clerk/react";
import { useApi } from "./utils/api";
import phoneImg from "./assets/phone.jpg";
import { height } from "@mui/system";

function App() {
	const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
	const [chosenId, setChosenId] = useState();
	const [displaySearchInput, setDisplaySearchInput] = useState(false);
	const [filterdRecipes, setFilterdRecipes] = useState([]);
	const [recipes, setRecipes] = useState([]);
	const [isPopupVisible, setPopupVisible] = useState(false);
	const [recipeToEdit, setRecipeToEdit] = useState({});

	const { isLoaded, isSignedIn } = useAuth();
	const api = useApi();

	// The list depends on who is signed in, so load it again when that changes.
	useEffect(() => {
		if (isLoaded) getAllRecipes();
	}, [isLoaded, isSignedIn]);

	const openPopup = () => {
		setPopupVisible(true);
	};

	const closePopup = () => {
		if (isPopupVisible) setPopupVisible(false);
	};
	const getAllRecipes = async (e) => {
		try {
			const data = await api("/recipes");
			setRecipes(data.recipes);
		} catch (err) {
			console.log(err);
		}
	};

	const searchFunc = (e) => {
		const inputValue = e.target.value;
		if (inputValue.trim() === "") {
			setFilterdRecipes([]);
		} else {
			const filtered = recipes.filter((recipe) =>
				recipe.recipeName.includes(inputValue),
			);
			setFilterdRecipes(filtered);
		}
	};

	return (
		<>
			{isMobile ? (
				<BrowserRouter>
					<ScrollToTop />
					<Header />
					<Routes>
						<Route
							path="/"
							element={
								<Main
									recipes={recipes}
									setChosenId={setChosenId}
									chosenId={chosenId}
									displaySearchInput={displaySearchInput}
									setDisplaySearchInput={setDisplaySearchInput}
									filterdRecipes={filterdRecipes}
									setFilterdRecipes={setFilterdRecipes}
									searchFunc={searchFunc}
									openPopup={openPopup}
									closePopup={closePopup}
								/>
							}
						/>
						<Route
							path="/recipe/:recipeId"
							element={
								<ChosenRecipe
									closePopup={closePopup}
									openPopup={openPopup}
									recipes={recipes}
									reloadRecipes={getAllRecipes}
									isPopupVisible={isPopupVisible}
									recipeToEdit={recipeToEdit}
									setRecipeToEdit={setRecipeToEdit}
								/>
							}
						/>
						<Route
							path="/add"
							element={
								<AddRecipe
									openPopup={openPopup}
									closePopup={closePopup}
									recipes={recipes}
									reloadRecipes={getAllRecipes}
									recipeToEdit={recipeToEdit}
									setRecipeToEdit={setRecipeToEdit}
								/>
							}
						/>
						<Route path="/profile" element={<Profile />} />
						<Route path="/explore" element={<Explore />} />
						<Route path="/groups" element={<Groups />} />
						<Route
							path="/groups/:groupId"
							element={<GroupPage reloadRecipes={getAllRecipes} />}
						/>
					</Routes>
					<Navigation
						displaySearchInput={displaySearchInput}
						setDisplaySearchInput={setDisplaySearchInput}
						setFilterdRecipes={setFilterdRecipes}
					/>
				</BrowserRouter>
			) : (
				<div className={classes.NotForPhone}>
					<h1 className={classes.OnlyPhoneText}>
						This App Avilable Only On Phone
					</h1>

					<img
						className={classes.phonImg}
						src={phoneImg}
						alt="phone img"
					/>
				</div>
			)}
		</>
	);
}

export default App;
