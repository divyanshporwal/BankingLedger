const express = require('express');
const  authMiddleware  = require('../middlewares/auth.middleware');
const accountContoller = require('../controllers/account.controller')

const router = express.Router();

router.post("/",authMiddleware.authMiddleware, accountContoller.createAccountController);
/**
 * GET all loggerIn user account
 */
router.get("/",authMiddleware.authMiddleware,accountContoller.getUserAccountController);

/**
 * GET account balance /api/accounts/balance/:accountId
 */

router.get("/balance/:accountId",authMiddleware.authMiddleware,accountContoller.getAccountBalanceController)

module.exports = router;