# Teaching Tar Heels prototype

Teaching Tar Heels is a front-end LMS prototype for course staff. It runs locally with mock data for a fictional section of COMP 790, Topics in Computer Science. Setup requires Node.js 20 or newer and npm. The prototype runs without a backend, Canvas account, or API keys.

## Start the app

From the repository root, run these commands in a terminal:

```sh
cd prototype
npm ci
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) or use the **Local** URL printed by Vite if the port is already in use. Leave the terminal running while you use the app. Press **Ctrl+C** to stop it.

If PowerShell blocks the npm script, use `npm.cmd ci` and `npm.cmd run dev`.

## Try the demo

- **Grading policy** opens by default. With Maya Patel selected, enable **Replace lowest midterm** to see her projected total change. Open **Student preview** to compare currently visible grades with a proposed release.
- **Gradebook** shows score and feedback visibility. Open **Final exam** to enter rubric scores, save a draft, and review a release.
- **Schedule** lets you propose a deadline change manually or choose **Snow day** in the schedule assistant. Edit or skip proposed dates before publishing, then open **Audit log**.
- **Staff inbox** lets you claim a student request, review a demo reply, and switch staff views to see the same conversation.

Turn on **Design rationale** to see the interview evidence behind each feature. Use **Reset demo data** in the footer before a new walkthrough to restore the original course state.

## Test and build

Run these commands from `prototype/`:

```sh
npm test
npm run build
```

The build checks TypeScript and writes the production files to `dist/`.
