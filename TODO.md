# TODO: users, groups and recipe sharing

Goal: every recipe belongs to a user, users form groups, and each recipe
chooses who sees it (personal, some groups, everyone).

Sign-in is Clerk (already in this branch). Google sign-in is a Clerk
setting: Clerk Dashboard → Configure → SSO connections → Google.

## Decisions
- [x] Existing recipes stay without an owner for now. The model has an
      `owner` field that every new recipe fills; old ones show `owner: null`
      and stay visible on the home page so nothing disappears. They can be
      assigned later.
- [x] Visibility is stored as `isGlobalRecipy` (open to everyone, the field
      that already exists) plus `sharedGroups` (list of group ids).
      Personal = not public and no groups.
- [x] Defaults for a new recipe: open to everyone on, every one of my groups on.
      Turning "everyone" on also turns every group on; groups can then be
      removed one by one. Choosing "personal" clears both.
- [x] Home page shows my recipes + recipes shared with my groups (+ old
      recipes with no owner). A new filter row: all / mine / each group.
- [x] Explorer page (new, compass icon in the bottom bar) shows every recipe
      open to everyone.
- [x] Groups: any signed-in user can create one and becomes its admin.
      Admins add and remove members, make other members admins, rename and
      delete the group. A group always keeps at least one admin. Members can
      leave.
- [x] Only the owner can edit an owned recipe.

## Server (cook-server)
- [x] 1. Recipe model: `owner` (User ref, null for old recipes), `sharedGroups`
- [x] 2. Group model: name, admins, members
- [x] 3. Optional Clerk auth on /recipes (works signed out too)
- [x] 4. POST /recipes: needs sign-in, sets owner, visibility defaults, id given
      by the server (was `recipes.length + 1` in the app, which would clash
      once each user sees a different list)
- [x] 5. GET /recipes: mine + my groups + old recipes; each recipe says `isMine`
- [x] 6. GET /recipes/explore: everything open to everyone, with owner's name
- [x] 7. GET /recipes/getRecipeById/:id: only if I'm allowed to see it
- [x] 8. PUT /recipes/:id: owner only for owned recipes, visibility editable
- [x] 9. /groups routes: list mine, create, get, rename, delete, add/remove
      member, add/remove admin, leave

## App (cookApp)
- [x] 10. Send the Clerk token with recipe requests; reload the list on sign in/out
- [x] 11. Home: group filter row (all / mine / group…)
- [x] 12. Visibility picker in add and edit (replaces the share toggle)
- [x] 13. Adding a recipe requires sign-in
- [x] 14. Explorer page + compass button in the bottom bar
- [x] 15. Groups list page and group page (members, admins, add by search)
- [x] 16. Link to groups from the profile page

## Old recipes
- [x] 18. One-time script in cook-server, `scripts/assignOwner.js`: gives every
      recipe without an owner to one user (by email), open to everyone and
      to all that user's groups. Run it after that user signed in and made
      their groups:
      `MONGO_URI="..." node scripts/assignOwner.js you@example.com --dry-run`
      then again without `--dry-run`.

## Check
- [x] 17. `vite build` passes, server loads, push to both open PRs
