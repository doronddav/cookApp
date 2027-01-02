import { Show, SignInButton, useUser } from "@clerk/react";
import { Link } from "react-router-dom";
import PersonOutlineRounded from "@mui/icons-material/PersonOutlineRounded";
import classes from "./accountButton.module.scss";

// Top left of the header: sign in, or a round photo that opens the profile page.
function AccountButton() {
	const { user } = useUser();
	return (
		<>
			<Show when="signed-out">
				<SignInButton mode="modal">
					<button className={classes.account} aria-label="התחברות">
						<PersonOutlineRounded />
					</button>
				</SignInButton>
			</Show>
			<Show when="signed-in">
				<Link to="/profile" className={classes.account} aria-label="הפרופיל שלי">
					{user?.imageUrl ? (
						<img src={user.imageUrl} alt="" />
					) : (
						<PersonOutlineRounded />
					)}
				</Link>
			</Show>
		</>
	);
}

export default AccountButton;
