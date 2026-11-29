import express from 'express';

const router = express.Router();

router.post('/', (req, res) => {
  const { listing } = req.body || {};

  // Simulated publish — never calls a real external marketplace API
  return res.json({
    ok: true,
    simulated: true,
    marketplace: listing?.marketplace || 'amazon',
    message: 'Demo: listing prepared and ready to publish',
  });
});

export default router;
