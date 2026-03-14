const express = require('express');
const router = express.Router();
const campaignController = require('../controllers/campaignController');
const upload = require('../middleware/upload');

router.post('/generate', upload.single('logo'), campaignController.generateCampaign);

router.get('/', campaignController.getAllCampaigns);

router.get('/:id', campaignController.getCampaign);

router.post('/:id/remix', campaignController.remixCampaign);

router.put('/:id/composite', campaignController.updateComposite);

router.delete('/:id', campaignController.deleteCampaign);

module.exports = router;
