# Currency API

## Overview

A robust RESTful API built with Node.js, Express, and Mongoose for managing and retrieving global country data, currency exchange rates, and economic indicators. It integrates with external APIs to provide up-to-date information and includes features for data synchronization, filtering, and summary generation.

## Features

- **Node.js & Express**: Provides a scalable and efficient server-side environment for handling API requests.
- **MongoDB & Mongoose**: Utilizes a NoSQL database for flexible data storage and an ODM for elegant data modeling and interaction.
- **External API Integration (Axios)**: Fetches comprehensive country details from `restcountries.com` and real-time exchange rates from `open.er-api.com`.
- **Data Synchronization**: Enables on-demand refreshing and upserting of country data from external sources, ensuring data freshness.
- **Rate Limiting (express-rate-limit)**: Protects the API from abuse and ensures fair usage by limiting requests per IP address.
- **Joi Validation**: Implements robust schema validation for incoming requests, enhancing data integrity and API reliability.
- **Dynamic GDP Estimation**: Calculates an estimated GDP for countries based on population and exchange rates.
- **Visual Summary Generation (Canvas)**: Generates a dynamic image summary displaying total countries and top performers by estimated GDP.
- **Comprehensive Querying**: Supports filtering countries by region and currency, and sorting by population, estimated GDP, or name.
- **Centralized Error Handling**: Manages API errors consistently across all endpoints for a predictable user experience.

## Getting Started

### Installation

To get a local copy up and running, follow these simple steps.

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/currency-api.git
    cd currency-api
    ```
2.  Install NPM packages:
    ```bash
    npm install
    ```
3.  Create a `.env` file in the root directory and configure environment variables as described below.
4.  Start the development server:
    ```bash
    npm run dev
    ```
    Or start the production server:
    ```bash
    npm start
    ```

### Environment Variables

The following environment variables are required to run this project:

- `PORT`: The port number on which the server will listen.
  - Example: `PORT=3000`
- `MONGODB_URI`: The connection string for your MongoDB database.
  - Example: `MONGODB_URI=mongodb://localhost:27017/currency_api_db`
- `NODE_ENV`: The environment the application is running in (e.g., `development`, `production`).
  - Example: `NODE_ENV=development`

## API Documentation

### Base URL

All API requests should be prefixed with the base URL: `http://localhost:3000` (or your deployed server URL).

### Endpoints

#### GET /status

Retrieves the current status of the country data, including the total number of countries stored and the timestamp of the last data refresh.

**Request**:
No request body or parameters required.

**Response**:

```json
{
  "total_countries": 250,
  "last_refreshed_at": "2023-10-27T10:30:00.000Z"
}
```

**Errors**:

- `500 Internal Server Error`: An unexpected error occurred on the server.

#### GET /countries

Retrieves a list of countries, with optional filtering by region or currency, and sorting options.

**Request**:
Query Parameters:

- `region` (optional): Filter countries by their region (e.g., `europe`, `asia`). Case-insensitive.
- `currency` (optional): Filter countries by their currency code (e.g., `usd`, `eur`). Case-insensitive.
- `sort` (optional): Sort the results.
  - `gdp_desc`: Sort by estimated GDP in descending order.
  - `gdp_asc`: Sort by estimated GDP in ascending order.
  - `population_desc`: Sort by population in descending order.
  - `population_asc`: Sort by population in ascending order.
  - `name_asc`: Sort by country name in ascending order.
  - `name_desc`: Sort by country name in descending order.

**Response**:

```json
[
  {
    "id": "653b1b1b1b1b1b1b1b1b1b1b",
    "name": "united states",
    "capital": "washington d.c.",
    "region": "americas",
    "population": 331002651,
    "currency_code": "usd",
    "exchange_rate": 1,
    "estimated_gdp": 1000000000000,
    "flag_url": "https://flagcdn.com/us.svg",
    "last_refreshed_at": "2023-10-27T10:30:00.000Z"
  },
  {
    "id": "653b1b1b1b1b1b1b1b1b1b1c",
    "name": "canada",
    "capital": "ottawa",
    "region": "americas",
    "population": 38005238,
    "currency_code": "cad",
    "exchange_rate": 1.35,
    "estimated_gdp": 2000000000000,
    "flag_url": "https://flagcdn.com/ca.svg",
    "last_refreshed_at": "2023-10-27T10:30:00.000Z"
  }
]
```

**Errors**:

- `400 Bad Request`: Invalid query parameters.
- `500 Internal Server Error`: An unexpected error occurred on the server.

#### GET /countries/:name

Retrieves detailed information for a single country by its name.

**Request**:
Path Parameters:

- `name` (string, required): The full or partial name of the country. Case-insensitive.

**Response**:

```json
{
  "id": "653b1b1b1b1b1b1b1b1b1b1b",
  "name": "united states",
  "capital": "washington d.c.",
  "region": "americas",
  "population": 331002651,
  "currency_code": "usd",
  "exchange_rate": 1,
  "estimated_gdp": 1000000000000,
  "flag_url": "https://flagcdn.com/us.svg",
  "last_refreshed_at": "2023-10-27T10:30:00.000Z"
}
```

**Errors**:

- `404 Not Found`: Country with the specified name does not exist.
- `500 Internal Server Error`: An unexpected error occurred on the server.

#### GET /countries/image

Retrieves a dynamically generated image summarizing key country data, such as total countries and top countries by GDP.

**Request**:
No request body or parameters required.

**Response**:
A PNG image file.

**Errors**:

- `404 Not Found`: Summary image could not be generated or found.
- `500 Internal Server Error`: An unexpected error occurred on the server.

#### POST /countries/refresh

Triggers a full synchronization of country data and exchange rates from external APIs. This operation fetches new data and updates existing entries in the database.

**Request**:
No request body or parameters required.

**Response**:

```json
{
  "success": true,
  "message": "Countries refreshed successfully",
  "total": 250,
  "last_refreshed_at": "2023-10-27T10:30:00.000Z"
}
```

**Errors**:

- `500 Internal Server Error`: An unexpected error occurred on the server (e.g., database error, external API failure).
- `504 Gateway Timeout`: One of the external APIs timed out or was unavailable.

#### DELETE /countries/:name

Deletes a specific country from the database by its name.

**Request**:
Path Parameters:

- `name` (string, required): The name of the country to delete. Case-insensitive.

**Response**:
HTTP Status `204 No Content` on successful deletion.

**Errors**:

- `404 Not Found`: Country with the specified name does not exist.
- `500 Internal Server Error`: An unexpected error occurred on the server.

**Technologies Used**
| Technology | Description |
| :----------------- | :--------------------------------------------------------------------------- |
| Node.js | JavaScript runtime environment for server-side development. |
| Express.js | Fast, unopinionated, minimalist web framework for Node.js. |
| MongoDB | NoSQL document database for flexible data storage. |
| Mongoose | Elegant MongoDB object modeling for Node.js. |
| Joi | Powerful schema description language and data validator. |
| Axios | Promise-based HTTP client for making API requests. |
| express-rate-limit | Middleware to limit repeated requests to public APIs. |
| Canvas | Node.js Canvas implementation for generating static images. |
| Dotenv | Loads environment variables from a `.env` file. |
| http-errors | Creates HTTP errors for Express, simplifying error responses. |

**License**
This project is licensed under the ISC License. See the [LICENSE](LICENSE) file for details.

**Author Info**
**Abisoye Ogunmona**

- LinkedIn: [https://linkedin.com/in/yourusername](https://linkedin.com/in/yourusername)
- Twitter: [https://twitter.com/yourusername](https://twitter.com/yourusername)
- Portfolio: [https://yourportfolio.com](https://yourportfolio.com)

**Badges**
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Mongoose](https://img.shields.io/badge/Mongoose-800000?style=for-the-badge&logo=mongoose&logoColor=white)](https://mongoosejs.com/)
[![Joi](https://img.shields.io/badge/Joi-95C421?style=for-the-badge&logo=joi&logoColor=white)](https://joi.dev/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)

[![Readme was generated by Dokugen](https://img.shields.io/badge/Readme%20was%20generated%20by-Dokugen-brightgreen)](https://www.npmjs.com/package/dokugen)
