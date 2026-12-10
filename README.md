# Engram 

Engram is a student-focused academic planning application that helps users organize assignments, deadlines, course materials and study sessions using the Leitner system with flashcards. 

## Tech Stack
* **JavaScript**
* **MongoDB**
* **Express**
* **Node.js**
* **Cloudinary**

<img width="1460" height="957" alt="Screenshot 2026-12-10 at 3 40 29 PM" src="https://github.com/user-attachments/assets/cc40a282-9aa0-43c8-982f-c2a2c6967976" />

## View on website 
https://engrambydesiree.onrender.com

##Try it with a demo account: 
* **Email:** xqdrcxtngqkuefeohw@gonrr.net

* **Password:** password123

* ## How to Run Locally:

1. **Clone the repository:**
 ```bash
     git clone https://github.com/desithomas/project-engram.git
     cd project-engram
 ```

2. **Install the dependencies:**
```bash
   npm install
```

3. **Create your .env file:**
   * Create a .env file inside of the config folder with the following keys. Please note that you will have to supply your own credentials when running locally.
```bash
PORT = 9000 
DB_STRING = 
SESSION_SECRET = 
CLOUD_NAME = 
API_KEY = 
API_SECRET = 
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET= 
GOOGLE_CALENDAR_REDIRECT_URI=
GOOGLE_TOKEN_ENCRYPTION_KEY = 
GOOGLE_CALENDAR_API_KEY=
```

For Google Calendar, enable the Google Calendar API and configure an OAuth web client. Add the exact callback URL (for example, `https://your-service.onrender.com/auth/google/callback`) to its authorized redirect URIs, and set the same URL as `GOOGLE_CALENDAR_REDIRECT_URI` in Render. The app requests the read-only `calendar.events.owned.readonly` scope; users connect or reconnect Google Calendar from Engram’s Calendar page.

4. **Start the application:**
```bash
npm start server.js
```

5. **Local browser view:**
6. * Go to http://localhost:9000 in your browser.
  
Viola! You are running Engram on your local server!


