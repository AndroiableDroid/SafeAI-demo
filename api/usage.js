
const { clean } = require("../server.js");
const rawData = require("../service-usage.json");

const rows = clean(rawData);

module.exports = (req, res) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600");
  return res.status(200).json(rows);
};
