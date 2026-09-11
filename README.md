# WWWordle (Wordle-Inspired Web Game)

A fully custom Wordle-inspired web application built from scratch with **Django, JavaScript, TypeScript, HTML, and CSS**.

The game combines the familiar word-guessing concept with a customizable difficulty system, user accounts, statistics, a live leaderboard, and a polished gold-themed interface.

> **This project was designed and implemented from scratch, including the frontend styling, game logic, animations, account system, leaderboard, and backend functionality.**

## ✨ Features

### 🎮 Customizable Gameplay

Players can customize the difficulty of each game by choosing:

* The number of guesses available
* The length of the hidden word

The selected difficulty directly affects the number of points that can be earned, making harder configurations more rewarding.

Unlike traditional Wordle, **guesses do not have to be real words**. Players can enter any combination of letters, making the game more flexible and placing the focus on discovering the hidden word rather than validating dictionary entries.

### ⌨️ Interactive Virtual Keyboard

The application includes a fully functional on-screen keyboard inspired by Wordle.

Keys dynamically change appearance depending on their state, allowing players to easily keep track of:

* Correct letters
* Letters present in the word but in the wrong position
* Letters that have already been ruled out

The keyboard is also fully integrated with the game's input system.

### 🏆 Live Leaderboard

A dynamic leaderboard tracks player performance and updates without requiring a full page refresh.

The scoring system is designed around the selected difficulty, rewarding players for successfully completing more challenging games.

### 👤 Accounts & Profiles

The application provides a complete user account system with:

* Standard username/password authentication
* **GitHub OAuth login**
* Individual user profiles
* Personal game statistics
* Performance tracking

Each player has a dedicated profile page where their progress and statistics can be viewed.

### 📊 Player Statistics

The profile system provides players with an overview of their performance, allowing them to track their results and progress over time.

### 🎨 Custom UI & Animations

The entire visual layer was designed and implemented specifically for this project.

The application features a distinctive **gold-themed visual design**, custom CSS styling, responsive game elements, interactive states, and animated transitions.

JavaScript and TypeScript are used extensively for client-side functionality and animations, creating a more dynamic experience than a traditional server-rendered application.

### 📚 Large Word Database

Games are generated from a large collection of possible words, providing a wide variety of possible puzzles and reducing repetition.

---

## 🛠️ Tech Stack

### Backend

* **Python**
* **Django**
* Django authentication
* GitHub OAuth
* SQLite / database-backed game data

### Frontend

* **HTML**
* **CSS**
* **JavaScript**
* **TypeScript**

TypeScript and JavaScript handle the interactive parts of the application, including game interactions, keyboard behavior, animations, and dynamic UI updates.

### 🖥️ Application Structure

The project is organized into several Django applications, each responsible for a specific part of the system:

project/
├── Wordle/              → main game application
├── Accounts/            → user accounts, authentication and profiles
├── Leaderboard/         → scoring and leaderboard functionality
├── Pages/               → main pages and general website views
├── config/              → project configuration
├── test/                → tests
├── static/              → CSS, JavaScript, TypeScript and other static files
├── manage.py             → Django management utility
├── package.json          → frontend dependencies and scripts
└── package-lock.json     → locked frontend dependency versions

#### Django Applications:
Awwordle — the core application containing the main game logic and gameplay functionality.
accounts — handles user registration, authentication, GitHub login, profiles and player statistics.
leaderboard — manages player scores, rankings and leaderboard functionality.
pages — contains the main website pages and general page-related views.
config — contains the main Django project configuration and settings.

The application is structured into separate Django apps to keep the different parts of the system modular and easier to maintain.

---

## 🎯 Game Flow

A typical game follows this flow:

1. The player selects the desired **word length**.
2. The player selects the **number of available guesses**.
3. A word is randomly selected from the word database.
4. The player enters a guess using the virtual keyboard or physical keyboard.
5. The application evaluates every letter and visually indicates its state.
6. The player continues until the word is discovered or all guesses are exhausted.
7. The result contributes to the player's statistics and score.
8. The leaderboard is updated accordingly.

---

## 💡 Project Highlights

This project combines several areas of web development into one application:

* Backend development with **Django**
* Database-backed user and game data
* Authentication and OAuth integration
* Modular Django application architecture
* Frontend development with custom HTML/CSS
* Interactive client-side functionality
* JavaScript and TypeScript
* Animations and dynamic UI updates
* Game-state management
* Scoring and ranking systems
* Persistent player statistics

The project was developed as a **full-stack application from scratch**, with both the backend functionality and the visual/frontend experience implemented specifically for the game.
