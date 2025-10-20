let express = require('express');
let router = express.Router();

/* GET home page. */
router.get('/leaderboard', function(req, res, next) {
  res.render('leaderboard', { title: 'Graphuzzles', cssFile: 'leaderboard' });
});

module.exports = router;
