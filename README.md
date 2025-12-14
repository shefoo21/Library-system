# Web Project

A professional web project built with HTML, CSS, JavaScript, and Node.js (Express).

## Project Structure

```
.
├── src/                          # Source code directory
│   ├── server.js                # Server entry point
│   ├── app.js                   # Express app configuration
│   ├── config/
│   │   └── constants.js         # Application constants
│   ├── routes/
│   │   └── index.js             # Route definitions
│   ├── controllers/
│   │   └── homeController.js    # Route handlers/business logic
│   ├── middleware/
│   │   └── errorHandler.js      # Error handling middleware
│   └── utils/
│       └── logger.js            # Logging utility
├── public/                       # Static files (frontend)
│   ├── index.html               # Main HTML file
│   ├── css/
│   │   └── style.css            # Stylesheet
│   └── js/
│       └── main.js              # Client-side JavaScript
├── tests/                        # Test files
├── .env.example                 # Environment variables template
├── .eslintrc.json              # ESLint configuration
├── .gitignore                  # Git ignore rules
├── package.json                # Project dependencies
└── README.md                   # This file
```

## Architecture

- **MVC Pattern**: Separated concerns with Controllers, Routes, and Views
- **Modular Structure**: Organized by functionality (routes, controllers, middleware)
- **Professional Standards**: Configuration management, error handling, logging utility

## Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## Installation

1. Navigate to the project directory
2. Install dependencies:
   ```bash
   npm install
   ```

## Installation

1. Navigate to the project directory
2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Project

Start the development server:

```bash
npm start
```

The application will be available at `http://localhost:3000`

## Development

### Frontend
- Edit HTML: `public/index.html`
- Edit Styles: `public/css/style.css`
- Edit Client Logic: `public/js/main.js`

### Backend
- Add routes: `src/routes/index.js`
- Add controllers: `src/controllers/*.js`
- Add middleware: `src/middleware/*.js`
- Add utilities: `src/utils/*.js`

### Environment Variables
- Copy `.env.example` to `.env`
- Update configuration values as needed

## Features

✅ **Express.js Server** - RESTful API with modular routing
✅ **MVC Architecture** - Separated Controllers and Routes
✅ **Error Handling** - Centralized error middleware
✅ **Logging Utility** - Built-in logging system
✅ **Static File Serving** - Optimized public file serving
✅ **Responsive Frontend** - Modern HTML5 with CSS styling
✅ **Client-Server Communication** - Fetch API integration
✅ **ESLint Configuration** - Code quality and consistency

## API Endpoints

- `GET /` - Home page
- `GET /api/hello` - Hello endpoint
- `GET /api/status` - Server status

## Best Practices Implemented

- **Separation of Concerns** - Routes, Controllers, Middleware
- **Configuration Management** - Constants and environment variables
- **Error Handling** - Centralized error middleware
- **Code Organization** - Modular and scalable structure
- **Logging** - Built-in logging utility
- **Code Quality** - ESLint configuration

## License

ISC
