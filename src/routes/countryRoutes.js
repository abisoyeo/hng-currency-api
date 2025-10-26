import express from "express";
import * as countryController from "../controllers/countryController.js";
const router = express.Router();

router.get("/status", countryController.getStatus);
router.get("/countries", countryController.getCountries);
router.get("/countries/:name", countryController.getCountryByName);
router.get("/countries/image", countryController.getSummaryImage);
router.post("/countries/refresh", countryController.syncCountries);
router.delete("/countries/:name", countryController.deleteCountry);

export default router;
