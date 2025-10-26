import mongoose from "mongoose";

const countrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, lowercase: true },
    capital: { type: String, lowercase: true },
    region: { type: String, lowercase: true },
    population: { type: Number, required: true },
    currency_code: {
      type: String,
      required: true,
      lowercase: true,
    },
    exchange_rate: { type: Number, required: true },
    estimated_gdp: { type: Number, required: true },
    flag_url: { type: String },
    last_refreshed_at: { type: Date, default: Date.now },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  }
);

const CountryModel = mongoose.model("Country", countrySchema);

export default CountryModel;
