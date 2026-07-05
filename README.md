# Click Fit

A one page sport & fitness website with a Node.js image-upload backend and a
MySQL database script.

Built with the required stack only: **HTML, CSS, JavaScript, Bootstrap, jQuery
and jQuery plugins** on the frontend, and **Node.js** on the backend.

## Features

- Responsive one page fitness website ("Click Fit").
- Animations: navbar scroll effect, hero entrance, on-scroll reveals, animated
  number counters, hover effects, and an **Owl Carousel** (jQuery plugin).
- On page load, a **jQuery AJAX** call to `https://api.restful-api.dev/objects`
  fetches the content, writes the text to the page (as cards in the carousel)
  and writes the raw information into a dedicated area.
- A **drag & drop / click** upload zone that uploads images to the server.
- **Node.js** backend (Express + Multer) that stores uploads in the
  `upload_images` folder in the project root — no cloud service is used.
- MySQL script that creates the `users` table, an `addUser` stored procedure,
  and calls it to insert a user.

> Only the main page works. Any other link (Membership, Join, footer links,
> newsletter form) intentionally shows an error, as specified in the task.

## Requirements

- Node.js 16+ (tested on Node 24)
- MySQL (only for running the database script)

## Run the website + backend

```bash
npm install
npm start
```

Then open <http://localhost:3000> in your browser.

Uploaded images are saved to the `upload_images/` folder in the project root
and become viewable in the gallery grid.

## Run the MySQL script

```bash
mysql -u root -p < database/setup.sql
```

This creates the `clickfit` database, the `users` table
(`userId, email, password, type, active`), the `addUser` stored procedure, and
inserts one user by calling the procedure.

## Project structure

```
clickfit/
├── server.js              # Node.js (Express + Multer) upload backend
├── package.json
├── public/                # Frontend served as static files
│   ├── index.html
│   ├── css/style.css
│   └── js/main.js
├── database/
│   └── setup.sql          # MySQL table + stored procedure + call
└── upload_images/         # Uploaded images are stored here
```
