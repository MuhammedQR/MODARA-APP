const express = require("express");
const {
  getContracts,
  createContract,
  updateContract,
  deleteContract,
} = require("../controllers/contractController");

const router = express.Router();

router.get("/:databaseName/contracts", getContracts);
router.post("/:databaseName/contracts", createContract);
router.put("/:databaseName/contracts/:contractId", updateContract);
router.delete("/:databaseName/contracts/:contractId", deleteContract);

module.exports = router;
