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
NOTE: To utilize the calendar feature, you must use sign in with Engram through Google and authorize sharing information. Google will ask you to trust the developer - please select Continue - in order to proceed. Then provide your public calendar id to Engram, so it can display your events. 

4. **Start the application:**
```bash
npm start server.js
```

5. **Local browser view:**
6. * Go to http://localhost:9000 in your browser.
  
Note: 

Viola! You are running Engram on your local server!


